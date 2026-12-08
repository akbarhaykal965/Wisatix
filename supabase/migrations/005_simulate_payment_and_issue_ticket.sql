-- =============================================================================
-- Migration: 005_simulate_payment_and_issue_ticket.sql
-- Description: Atomic simulated payment and ticket issuance for WisaTix.
-- Features:
--   1. SECURITY DEFINER dengan search_path aman (pg_catalog, public, pg_temp).
--   2. Verifikasi kepemilikan pesanan dan status awal (UNPAID).
--   3. Idempotensi dua arah penuh untuk pesanan yang sudah berstatus PAID.
--   4. Validasi harga resmi katalog (destinations.price), status aktif ('active'),
--      dan subtotal pesanan.
--   5. Pengisian lengkap seluruh kolom wajib tabel tickets termasuk order_item_id.
--   6. Penanganan tabrakan constraint unik (ticket_code retry vs uq_tickets_order_item_id).
--   7. Rollback atomik penuh jika terjadi kegagalan di tengah jalan.
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.simulate_payment_and_issue_ticket(
    p_order_number TEXT,
    p_payment_method TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $function$
DECLARE
    v_user_id UUID;
    v_order public.orders%ROWTYPE;
    v_item RECORD;
    v_calc_total NUMERIC(12,2) := 0;
    v_item_count INTEGER := 0;
    v_ticket_count INTEGER := 0;
    v_unmatched_items INTEGER := 0;
    v_invalid_tickets INTEGER := 0;
    v_ticket_code TEXT;
    v_ticket_codes JSONB := '[]'::JSONB;
    v_primary_ticket_code TEXT := NULL;
    v_attempt INTEGER;
    v_constraint_name TEXT;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'AUTH_REQUIRED');
    END IF;

    IF p_order_number IS NULL OR btrim(p_order_number) = '' THEN
        RETURN jsonb_build_object('success', false, 'error', 'ORDER_NUMBER_REQUIRED');
    END IF;

    IF p_payment_method IS NULL OR btrim(p_payment_method) = '' THEN
        RETURN jsonb_build_object('success', false, 'error', 'PAYMENT_METHOD_REQUIRED');
    END IF;

    -- 1. Kunci baris pesanan milik user secara eksklusif (Row Lock)
    SELECT o.*
      INTO v_order
      FROM public.orders AS o
     WHERE o.order_number = btrim(p_order_number)
       AND o.user_id = v_user_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'ORDER_NOT_FOUND_OR_NOT_OWNED');
    END IF;

    -- Hitung total item pesanan
    SELECT COUNT(*) INTO v_item_count
      FROM public.order_items AS oi
     WHERE oi.order_id = v_order.id;

    IF v_item_count = 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'ORDER_HAS_NO_ITEMS');
    END IF;

    -- 2. Idempotensi Dua Arah Penuh (Jika pesanan sudah berstatus PAID)
    IF v_order.payment_status = 'PAID' THEN
        -- Arah 1: Setiap order_item wajib memiliki tepat 1 tiket aktif yang cocok
        SELECT COUNT(*) INTO v_unmatched_items
          FROM public.order_items oi
         WHERE oi.order_id = v_order.id
           AND NOT EXISTS (
               SELECT 1 FROM public.tickets t
                WHERE t.order_item_id = oi.id
                  AND t.order_id = v_order.id
                  AND t.destination_id = oi.destination_id
                  AND t.ticket_quantity = oi.ticket_quantity
                  AND t.total_price = oi.subtotal
                  AND t.status IN ('VALID', 'SUDAH DIGUNAKAN')
           );

        -- Arah 2: Setiap tiket pada pesanan wajib merujuk ke item yang sah dalam pesanan ini
        SELECT COUNT(*) INTO v_invalid_tickets
          FROM public.tickets t
         WHERE t.order_id = v_order.id
           AND (
               t.order_item_id IS NULL 
               OR t.status NOT IN ('VALID', 'SUDAH DIGUNAKAN')
               OR NOT EXISTS (
                   SELECT 1 FROM public.order_items oi
                    WHERE oi.id = t.order_item_id 
                      AND oi.order_id = v_order.id
                      AND oi.destination_id = t.destination_id
                      AND oi.ticket_quantity = t.ticket_quantity
                      AND oi.subtotal = t.total_price
               )
           );

        SELECT COUNT(*) INTO v_ticket_count
          FROM public.tickets t
         WHERE t.order_id = v_order.id;

        IF v_unmatched_items > 0 OR v_invalid_tickets > 0 OR v_ticket_count <> v_item_count THEN
            RETURN jsonb_build_object('success', false, 'error', 'PAID_ORDER_TICKET_COUNT_MISMATCH');
        END IF;

        SELECT COALESCE(jsonb_agg(t.ticket_code ORDER BY t.created_at, t.id), '[]'::JSONB)
          INTO v_ticket_codes
          FROM public.tickets AS t
         WHERE t.order_id = v_order.id;

        v_primary_ticket_code := v_ticket_codes ->> 0;

        RETURN jsonb_build_object(
            'success', true,
            'already_paid', true,
            'primary_ticket_code', v_primary_ticket_code,
            'ticket_codes', v_ticket_codes
        );
    END IF;

    IF v_order.payment_status <> 'UNPAID' THEN
        RETURN jsonb_build_object('success', false, 'error', 'ORDER_NOT_PAYABLE');
    END IF;

    -- 3. Validasi Integritas Finansial terhadap Katalog Resmi Destinations
    FOR v_item IN
        SELECT oi.*, d.name AS dest_name, d.price AS official_price, d.status AS dest_status
          FROM public.order_items AS oi
          JOIN public.destinations AS d ON d.id = oi.destination_id
         WHERE oi.order_id = v_order.id
         ORDER BY oi.created_at, oi.id
    LOOP
        IF v_item.dest_status <> 'active' THEN
            RETURN jsonb_build_object('success', false, 'error', 'DESTINATION_INACTIVE');
        END IF;

        IF v_item.unit_price <> v_item.official_price THEN
            RETURN jsonb_build_object('success', false, 'error', 'PRICE_TAMPERING_DETECTED');
        END IF;

        IF v_item.subtotal <> (v_item.unit_price * v_item.ticket_quantity) THEN
            RETURN jsonb_build_object('success', false, 'error', 'SUBTOTAL_MISMATCH');
        END IF;

        IF v_item.ticket_quantity <= 0 THEN
            RETURN jsonb_build_object('success', false, 'error', 'INVALID_QUANTITY');
        END IF;

        v_calc_total := v_calc_total + v_item.subtotal;
    END LOOP;

    IF v_order.total_amount <> v_calc_total THEN
        RETURN jsonb_build_object('success', false, 'error', 'ORDER_TOTAL_MISMATCH');
    END IF;

    -- 4. Mutasi Status Pesanan Menjadi PAID
    UPDATE public.orders
       SET payment_status = 'PAID',
           payment_method = btrim(p_payment_method),
           paid_at = pg_catalog.now()
     WHERE id = v_order.id;

    -- 5. Penerbitan Tiket dengan Pengisian Lengkap Seluruh Kolom Wajib Termasuk order_item_id
    FOR v_item IN
        SELECT oi.*
          FROM public.order_items AS oi
         WHERE oi.order_id = v_order.id
         ORDER BY oi.created_at, oi.id
    LOOP
        v_ticket_code := NULL;

        FOR v_attempt IN 1..10 LOOP
            v_ticket_code :=
                'WTX-' ||
                pg_catalog.to_char(pg_catalog.now(), 'YYMM') ||
                '-' ||
                pg_catalog.upper(pg_catalog.substr(
                    pg_catalog.md5(
                        v_order.id::TEXT ||
                        pg_catalog.clock_timestamp()::TEXT ||
                        pg_catalog.random()::TEXT ||
                        v_attempt::TEXT
                    ), 1, 8
                ));

            BEGIN
                INSERT INTO public.tickets (
                    ticket_code,
                    order_id,
                    order_item_id,       -- Relasi 1-ke-1 (Migration 006)
                    user_id,             -- NOT NULL (Migration 003)
                    destination_id,
                    visit_date,
                    ticket_quantity,
                    total_price,
                    payment_method,      -- NOT NULL (Migration 003)
                    customer_name,       -- NOT NULL (Migration 003)
                    customer_email,      -- NOT NULL (Migration 003)
                    customer_phone,      -- NOT NULL (Migration 003)
                    visitors,            -- NOT NULL (Migration 003)
                    status,
                    used_at,
                    validated_by
                )
                VALUES (
                    v_ticket_code,
                    v_order.id,
                    v_item.id,
                    v_order.user_id,
                    v_item.destination_id,
                    v_item.visit_date,
                    v_item.ticket_quantity,
                    v_item.subtotal,
                    btrim(p_payment_method),
                    v_order.customer_name,
                    v_order.customer_email,
                    v_order.customer_phone,
                    v_order.visitors,
                    'VALID',             -- Sesuai tickets_status_check (Migration 003)
                    NULL,
                    NULL
                );

                EXIT;
            EXCEPTION WHEN unique_violation THEN
                GET STACKED DIAGNOSTICS v_constraint_name = CONSTRAINT_NAME;
                IF v_constraint_name = 'tickets_ticket_code_key' THEN
                    v_ticket_code := NULL; -- Retry jika tabrakan kode acak
                ELSIF v_constraint_name = 'uq_tickets_order_item_id' THEN
                    RAISE EXCEPTION 'ORDER_ITEM_ALREADY_TICKETED: Item % sudah memiliki tiket.', v_item.id;
                ELSE
                    RAISE;
                END IF;
            END;
        END LOOP;

        IF v_ticket_code IS NULL THEN
            RAISE EXCEPTION 'Could not generate a unique ticket code';
        END IF;

        v_ticket_codes := v_ticket_codes || to_jsonb(v_ticket_code);
        IF v_primary_ticket_code IS NULL THEN
            v_primary_ticket_code := v_ticket_code;
        END IF;
    END LOOP;

    RETURN jsonb_build_object(
        'success', true,
        'already_paid', false,
        'primary_ticket_code', v_primary_ticket_code,
        'ticket_codes', v_ticket_codes
    );

EXCEPTION WHEN OTHERS THEN
    -- Rollback atomik penuh pada saat exception terjadi
    RETURN jsonb_build_object('success', false, 'error', 'PAYMENT_TRANSACTION_FAILED');
END;
$function$;

REVOKE ALL ON FUNCTION public.simulate_payment_and_issue_ticket(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.simulate_payment_and_issue_ticket(TEXT, TEXT) TO authenticated;

COMMIT;

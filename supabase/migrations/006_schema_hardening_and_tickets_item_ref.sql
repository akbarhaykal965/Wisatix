-- ==============================================================================
-- Migration: 006_schema_hardening_and_tickets_item_ref.sql
-- Description: Menambahkan relasi order_item_id pada tabel tickets, constraint unik
--              1-ke-1 per item, trigger pencegahan modifikasi item saat order terkunci/paid,
--              serta blok validasi pra-commit yang aman untuk database baru maupun
--              database dengan data historis.
-- ==============================================================================

BEGIN;

-- 1. Tambah kolom foreign key ke tabel tickets (ON DELETE RESTRICT melindungi integritas finansial)
ALTER TABLE public.tickets 
ADD COLUMN IF NOT EXISTS order_item_id UUID REFERENCES public.order_items(id) ON DELETE RESTRICT;

-- Index performa untuk lookup join dan verifikasi idempotensi
CREATE INDEX IF NOT EXISTS idx_tickets_order_item_id ON public.tickets(order_item_id);

-- 2. Trigger Function: Cegah INSERT, UPDATE, dan DELETE pada order_items saat pesanan terkunci atau sudah dibayar
CREATE OR REPLACE FUNCTION public.check_order_item_lock()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
    v_target_order_id UUID;
    v_order_status TEXT;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_target_order_id := OLD.order_id;
    ELSE
        v_target_order_id := NEW.order_id;
    END IF;

    -- Cegah pemindahan item antar pesanan pada operasi UPDATE
    IF TG_OP = 'UPDATE' AND NEW.order_id <> OLD.order_id THEN
        RAISE EXCEPTION 'ORDER_TRANSFER_FORBIDDEN: Pemindahan item ke pesanan lain dilarang.'
            USING ERRCODE = '428C9';
    END IF;

    -- Kunci baris orders dengan SHARE lock (menunggu row lock RPC pembayaran jika aktif)
    SELECT payment_status INTO v_order_status
    FROM public.orders
    WHERE id = v_target_order_id
    FOR SHARE;

    IF v_order_status IS NULL THEN
        RAISE EXCEPTION 'ORDER_NOT_FOUND: Pesanan % tidak ditemukan.', v_target_order_id
            USING ERRCODE = 'P0002';
    END IF;

    IF v_order_status <> 'UNPAID' THEN
        RAISE EXCEPTION 'ORDER_LOCKED: Pesanan berstatus %; item tidak dapat ditambah, diubah, atau dihapus.', v_order_status
            USING ERRCODE = '55P03';
    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_order_item_lock() FROM PUBLIC, anon;

DROP TRIGGER IF EXISTS trg_prevent_order_items_tampering ON public.order_items;

CREATE TRIGGER trg_prevent_order_items_tampering
BEFORE INSERT OR UPDATE OR DELETE ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.check_order_item_lock();

-- 3. Blok Backfill & Validasi Ketat Pra-COMMIT
-- Blok ini aman dieksekusi baik pada database bersih (0 baris) maupun database dengan data historis.
DO $$
DECLARE
    v_updated_rows INTEGER := 0;
    v_unmapped_paid INTEGER := 0;
    v_unmapped_items INTEGER := 0;
    v_non_paid_tickets INTEGER := 0;
    v_duplicate_links INTEGER := 0;
    v_attribute_mismatch INTEGER := 0;
    v_existing_tickets_count INTEGER := 0;
BEGIN
    SELECT COUNT(*) INTO v_existing_tickets_count FROM public.tickets;

    -- Hanya jalankan evaluasi data jika tabel tickets memiliki baris (mendukung DB bersih dan DB historis)
    IF v_existing_tickets_count > 0 THEN
        -- Validasi A: Periksa apakah ada tiket pada pesanan non-PAID
        SELECT COUNT(*) INTO v_non_paid_tickets
        FROM public.tickets t
        JOIN public.orders o ON o.id = t.order_id
        WHERE o.payment_status <> 'PAID';

        IF v_non_paid_tickets > 0 THEN
            RAISE EXCEPTION 'PRE_COMMIT_VALIDATION_FAILED: Ditemukan % tiket pada pesanan non-PAID. Investigasi data manual diperlukan.', v_non_paid_tickets;
        END IF;

        -- Pemetaan deterministik 1-ke-1 eksklusif (Hanya jika terbukti unik tanpa ambiguitas)
        UPDATE public.tickets t
        SET order_item_id = oi.id
        FROM public.order_items oi
        JOIN public.orders o ON o.id = oi.order_id
        WHERE t.order_item_id IS NULL
          AND o.payment_status = 'PAID'
          AND t.order_id = oi.order_id
          AND t.destination_id = oi.destination_id
          AND t.visit_date = oi.visit_date
          AND t.ticket_quantity = oi.ticket_quantity
          AND t.total_price = oi.subtotal
          -- Pastikan relasi 1-ke-1 tanpa duplikasi item
          AND NOT EXISTS (
              SELECT 1 FROM public.order_items oi_other
              WHERE oi_other.order_id = oi.order_id 
                AND oi_other.destination_id = oi.destination_id 
                AND oi_other.id <> oi.id
          )
          -- Pastikan tidak ada tiket lain yang menunjuk kombinasi yang sama
          AND NOT EXISTS (
              SELECT 1 FROM public.tickets t_other
              WHERE t_other.order_id = t.order_id 
                AND t_other.destination_id = t.destination_id 
                AND t_other.id <> t.id
          );

        GET DIAGNOSTICS v_updated_rows = ROW_COUNT;

        -- Validasi B: Pastikan TIDAK ADA tiket pesanan PAID yang tertinggal dengan order_item_id NULL
        SELECT COUNT(*) INTO v_unmapped_paid
        FROM public.tickets t
        JOIN public.orders o ON o.id = t.order_id
        WHERE o.payment_status = 'PAID' AND t.order_item_id IS NULL;

        IF v_unmapped_paid > 0 THEN
            RAISE EXCEPTION 'PRE_COMMIT_VALIDATION_FAILED: Terdapat % tiket pesanan PAID yang tidak dapat dipetakan secara unik.', v_unmapped_paid;
        END IF;

        -- Validasi C: Pastikan TIDAK ADA item pesanan PAID yang tidak memiliki tiket berpasangan
        SELECT COUNT(*) INTO v_unmapped_items
        FROM public.order_items oi
        JOIN public.orders o ON o.id = oi.order_id
        WHERE o.payment_status = 'PAID'
          AND NOT EXISTS (SELECT 1 FROM public.tickets t WHERE t.order_item_id = oi.id);

        IF v_unmapped_items > 0 THEN
            RAISE EXCEPTION 'PRE_COMMIT_VALIDATION_FAILED: Terdapat % item pesanan PAID yang tidak memiliki tiket berelasi.', v_unmapped_items;
        END IF;

        -- Validasi D: Pastikan TIDAK ADA duplikasi pemetaan
        SELECT COUNT(*) INTO v_duplicate_links
        FROM (
            SELECT order_item_id
            FROM public.tickets
            WHERE order_item_id IS NOT NULL
            GROUP BY order_item_id
            HAVING COUNT(*) > 1
        ) sub;

        IF v_duplicate_links > 0 THEN
            RAISE EXCEPTION 'PRE_COMMIT_VALIDATION_FAILED: Ditemukan % item yang dirujuk oleh lebih dari satu tiket.', v_duplicate_links;
        END IF;

        -- Validasi E: Pastikan TIDAK ADA ketidakcocokan atribut antara tiket dan item yang terhubung
        SELECT COUNT(*) INTO v_attribute_mismatch
        FROM public.tickets t
        JOIN public.order_items oi ON oi.id = t.order_item_id
        WHERE t.order_id <> oi.order_id
           OR t.destination_id <> oi.destination_id
           OR t.visit_date <> oi.visit_date
           OR t.ticket_quantity <> oi.ticket_quantity
           OR t.total_price <> oi.subtotal;

        IF v_attribute_mismatch > 0 THEN
            RAISE EXCEPTION 'PRE_COMMIT_VALIDATION_FAILED: Ditemukan % tiket dengan atribut tidak cocok terhadap item pasangannya.', v_attribute_mismatch;
        END IF;

        RAISE NOTICE 'Backfill berhasil memetakan % tiket secara aman.', v_updated_rows;
    ELSE
        RAISE NOTICE 'Tabel tickets kosong (clean slate). Melewati proses backfill data historis.';
    END IF;
END $$;

-- 4. Pasang Partial Unique Index: Menjamin 1 order_item_id hanya dapat dirujuk oleh maksimal 1 tiket
CREATE UNIQUE INDEX IF NOT EXISTS uq_tickets_order_item_id 
ON public.tickets(order_item_id) 
WHERE order_item_id IS NOT NULL;

COMMIT;

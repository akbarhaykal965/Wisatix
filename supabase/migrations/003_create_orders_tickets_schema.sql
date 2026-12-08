-- ==============================================================================
-- Migration: 003_create_orders_tickets_schema.sql
-- Description: Skema lengkap backend transaksi WisaTix: orders, order_items,
--              tickets, validation_logs, helper functions, index, dan RLS policies.
-- Security: Zero-Trust Client Architecture (User biasa tidak dapat memanipulasi
--           payment_status, total_amount, maupun menerbitkan/mengubah tiket langsung).
-- ==============================================================================

-- ==============================================================================
-- 1. HELPER FUNCTION: is_staff() (SECURITY DEFINER)
-- Memeriksa apakah user memiliki role 'petugas' atau 'admin' secara aman
-- tanpa memicu rekursi RLS pada tabel public.profiles.
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role IN ('petugas', 'admin')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE
SET search_path = public, pg_temp;

-- ==============================================================================
-- 2. TABLE: orders (Data Transaksi Pemesanan)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    identity_number TEXT,
    visitors JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    payment_method TEXT,
    payment_status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('UNPAID', 'PAID', 'EXPIRED', 'CANCELLED')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes untuk orders
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- Trigger auto-update updated_at pada orders (memanfaatkan function set_updated_at dari migration 001)
DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
    BEFORE UPDATE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ==============================================================================
-- 3. TABLE: order_items (Rincian Item / Destinasi yang Dipesan)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE RESTRICT,
    visit_date DATE NOT NULL,
    ticket_quantity INTEGER NOT NULL CHECK (ticket_quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
    subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes untuk order_items
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_destination_id ON public.order_items(destination_id);

-- ==============================================================================
-- 4. TABLE: tickets (E-Ticket Resmi yang Diterbitkan)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_code TEXT UNIQUE NOT NULL,
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    destination_id UUID NOT NULL REFERENCES public.destinations(id) ON DELETE RESTRICT,
    visit_date DATE NOT NULL,
    ticket_quantity INTEGER NOT NULL CHECK (ticket_quantity > 0),
    total_price NUMERIC(12,2) NOT NULL CHECK (total_price >= 0),
    payment_method TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    visitors JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'VALID' CHECK (status IN ('VALID', 'SUDAH DIGUNAKAN', 'TIDAK VALID', 'KEDALUWARSA')),
    used_at TIMESTAMPTZ,
    validated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes untuk tickets
CREATE INDEX IF NOT EXISTS idx_tickets_user_id ON public.tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_ticket_code ON public.tickets(ticket_code);
CREATE INDEX IF NOT EXISTS idx_tickets_order_id ON public.tickets(order_id);
CREATE INDEX IF NOT EXISTS idx_tickets_destination_id ON public.tickets(destination_id);
CREATE INDEX IF NOT EXISTS idx_tickets_visit_date ON public.tickets(visit_date);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON public.tickets(status);

-- Trigger auto-update updated_at pada tickets
DROP TRIGGER IF EXISTS trg_tickets_updated_at ON public.tickets;
CREATE TRIGGER trg_tickets_updated_at
    BEFORE UPDATE ON public.tickets
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ==============================================================================
-- 5. TABLE: validation_logs (Audit Trail Pemeriksaan Tiket oleh Petugas)
-- Bersifat APPEND-ONLY untuk menjamin integritas audit dan keamanan loket.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.validation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
    ticket_code TEXT NOT NULL,
    staff_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    staff_name TEXT NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('INSPECT', 'CHECK_IN', 'REJECTED')),
    result_status TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes untuk validation_logs
CREATE INDEX IF NOT EXISTS idx_validation_logs_ticket_id ON public.validation_logs(ticket_id);
CREATE INDEX IF NOT EXISTS idx_validation_logs_staff_id ON public.validation_logs(staff_id);
CREATE INDEX IF NOT EXISTS idx_validation_logs_created_at ON public.validation_logs(created_at DESC);

-- ==============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES (ZERO TRUST)
-- ==============================================================================

-- Enable RLS pada seluruh tabel transaksi
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.validation_logs ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- Policies: orders
-- ------------------------------------------------------------------------------

-- User hanya boleh membaca order miliknya sendiri; Petugas/Admin boleh membaca semua
CREATE POLICY "Users can view own orders or staff view all"
    ON public.orders
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id OR public.is_staff());

-- User terautentikasi dapat membuat pesanan baru atas ID mereka sendiri
CREATE POLICY "Users can insert own orders"
    ON public.orders
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- ZERO TRUST POLICY: User biasa TIDAK memiliki izin UPDATE langsung dari client.
-- Mencegah manipulasi payment_status, total_amount, paid_at, user_id, maupun order_number.
-- Hanya role petugas atau admin yang berhak melakukan update manual sesuai operasional.
CREATE POLICY "Only staff can update orders"
    ON public.orders
    FOR UPDATE
    TO authenticated
    USING (public.is_staff())
    WITH CHECK (public.is_staff());

-- ------------------------------------------------------------------------------
-- Policies: order_items
-- ------------------------------------------------------------------------------

-- User dapat membaca item dari order miliknya; Staff dapat membaca semua item
CREATE POLICY "Users can view own order items or staff view all"
    ON public.order_items
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.orders
            WHERE orders.id = order_items.order_id
              AND (orders.user_id = auth.uid() OR public.is_staff())
        )
    );

-- User hanya dapat menambahkan item pada order miliknya sendiri
CREATE POLICY "Users can insert own order items"
    ON public.order_items
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orders
            WHERE orders.id = order_items.order_id
              AND orders.user_id = auth.uid()
        )
    );

-- ------------------------------------------------------------------------------
-- Policies: tickets
-- ------------------------------------------------------------------------------

-- User dapat membaca tiket miliknya sendiri; Petugas/Admin dapat membaca seluruh tiket
CREATE POLICY "Users can view own tickets or staff view all"
    ON public.tickets
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id OR public.is_staff());

-- ZERO TRUST POLICY: User biasa TIDAK diberikan izin INSERT tiket langsung dari browser.
-- Tiket hanya dapat diterbitkan melalui fungsi backend/RPC terpercaya (trusted context) atau oleh staff.
CREATE POLICY "Only staff can insert tickets"
    ON public.tickets
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_staff());

-- HANYA role petugas atau admin yang berhak mengupdate status tiket (check-in / pembatalan)
CREATE POLICY "Only staff can update tickets"
    ON public.tickets
    FOR UPDATE
    TO authenticated
    USING (public.is_staff())
    WITH CHECK (public.is_staff());

-- ------------------------------------------------------------------------------
-- Policies: validation_logs (Strictly Append-Only)
-- ------------------------------------------------------------------------------

-- Hanya role petugas atau admin yang boleh membaca catatan audit log
CREATE POLICY "Only staff can view validation logs"
    ON public.validation_logs
    FOR SELECT
    TO authenticated
    USING (public.is_staff());

-- Hanya role petugas atau admin yang boleh menambahkan catatan log pemeriksaan.
-- Kolom staff_id WAJIB sama dengan akun yang sedang login (auth.uid()).
CREATE POLICY "Only staff can insert validation logs"
    ON public.validation_logs
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_staff() AND auth.uid() = staff_id);

-- Catatan Keamanan: Kebijakan UPDATE dan DELETE sengaja TIDAK dibuat untuk validation_logs
-- agar riwayat pemeriksaan bersifat immutable (tidak dapat diubah atau dihapus oleh siapa pun).

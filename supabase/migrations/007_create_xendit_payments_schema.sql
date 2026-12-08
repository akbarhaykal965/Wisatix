-- ==============================================================================
-- Migration: 007_create_xendit_payments_schema.sql
-- Description: Skema database integrasi pembayaran Xendit Payment Gateway
--              untuk WisaTix: tabel xendit_payments, relasi orders, index,
--              dan RLS policies aman.
-- ==============================================================================

BEGIN;

-- 1. Tambah kolom xendit_external_id dan xendit_invoice_id pada public.orders jika belum ada
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS xendit_external_id TEXT,
ADD COLUMN IF NOT EXISTS xendit_invoice_id TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_xendit_external_id ON public.orders(xendit_external_id);

-- 2. TABEL: xendit_payments (Data transaksi pembayaran gateway Xendit)
CREATE TABLE IF NOT EXISTS public.xendit_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,
    external_id TEXT UNIQUE NOT NULL,
    xendit_invoice_id TEXT,
    payment_method_type TEXT NOT NULL CHECK (payment_method_type IN ('QRIS', 'QR_CODE', 'VIRTUAL_ACCOUNT', 'EWALLET', 'INVOICE', 'RETAIL_OUTLET', 'CARD')),
    payment_channel TEXT NOT NULL,
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'EXPIRED', 'FAILED')),
    payer_email TEXT,
    payment_details JSONB NOT NULL DEFAULT '{}'::jsonb,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index performa pencarian transaksi Xendit
CREATE INDEX IF NOT EXISTS idx_xendit_payments_order_id ON public.xendit_payments(order_id);
CREATE INDEX IF NOT EXISTS idx_xendit_payments_external_id ON public.xendit_payments(external_id);
CREATE INDEX IF NOT EXISTS idx_xendit_payments_status ON public.xendit_payments(status);
CREATE INDEX IF NOT EXISTS idx_xendit_payments_created_at ON public.xendit_payments(created_at DESC);

-- Trigger auto-update updated_at pada xendit_payments
DROP TRIGGER IF EXISTS trg_xendit_payments_updated_at ON public.xendit_payments;
CREATE TRIGGER trg_xendit_payments_updated_at
    BEFORE UPDATE ON public.xendit_payments
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.xendit_payments ENABLE ROW LEVEL SECURITY;

-- Pengguna dapat melihat transaksi pembayarannya sendiri; Staff/Admin dapat melihat semua
CREATE POLICY "Users can view own xendit payments or staff view all"
    ON public.xendit_payments
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.orders
            WHERE orders.id = xendit_payments.order_id
              AND (orders.user_id = auth.uid() OR public.is_staff())
        )
    );

-- Pengguna terautentikasi dapat membuat entri pembayaran untuk pesanan miliknya
CREATE POLICY "Users can insert own xendit payments"
    ON public.xendit_payments
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orders
            WHERE orders.id = xendit_payments.order_id
              AND orders.user_id = auth.uid()
        )
    );

-- Update status pembayaran diizinkan untuk staff/admin (atau service role)
CREATE POLICY "Staff can update xendit payments"
    ON public.xendit_payments
    FOR UPDATE
    TO authenticated
    USING (public.is_staff())
    WITH CHECK (public.is_staff());

COMMIT;

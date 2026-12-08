-- ==============================================================================
-- Migration: 004_grant_table_privileges.sql
-- Description: Izin tabel minimal (Least Privilege) untuk role 'authenticated'.
-- Security:
--   1. RLS (Row Level Security) tetap AKTIF 100% pada semua tabel.
--   2. User biasa HANYA dapat SELECT & INSERT pada orders dan order_items miliknya.
--   3. Hak UPDATE pada orders dicabut dari client (status bayar dikelola via RPC 005).
--   4. Hak INSERT tickets client dicabut (tiket diterbitkan via RPC 005 SECURITY DEFINER).
--   5. Hak UPDATE tickets & INSERT validation_logs diberikan untuk fitur loket staf,
--      dibatasi secara ketat oleh RLS (hanya public.is_staff() yang diizinkan).
--   6. Izin TRUNCATE, REFERENCES, TRIGGER, dan DELETE dicabut secara eksplisit.
--   7. Izin sequence tidak diberikan karena semua tabel menggunakan gen_random_uuid().
-- ==============================================================================

BEGIN;

-- 1. Izin Skema: Hanya izinkan USAGE pada skema public untuk authenticated
GRANT USAGE ON SCHEMA public TO authenticated;

-- ------------------------------------------------------------------------------
-- 2. TABLE: public.orders
-- Checkout memerlukan INSERT dan SELECT.
-- UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER dicabut dari authenticated.
-- Status pembayaran PAID diubah secara aman di backend via RPC simulate_payment_and_issue_ticket.
-- ------------------------------------------------------------------------------
REVOKE ALL ON TABLE public.orders FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.orders TO authenticated;

-- ------------------------------------------------------------------------------
-- 3. TABLE: public.order_items
-- Rincian checkout memerlukan INSERT dan SELECT.
-- UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER dicabut dari authenticated.
-- ------------------------------------------------------------------------------
REVOKE ALL ON TABLE public.order_items FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.order_items TO authenticated;

-- ------------------------------------------------------------------------------
-- 4. TABLE: public.tickets
-- User biasa memerlukan SELECT untuk membaca E-Ticket miliknya.
-- Staf loket memerlukan UPDATE untuk check-in (dibatasi oleh RLS policy "Only staff can update tickets").
-- Hak INSERT client DICABUT TOTAL: Tiket hanya dapat diterbitkan via RPC 005 (SECURITY DEFINER).
-- DELETE, TRUNCATE, REFERENCES, TRIGGER dicabut dari authenticated.
-- ------------------------------------------------------------------------------
REVOKE ALL ON TABLE public.tickets FROM authenticated;
GRANT SELECT, UPDATE ON TABLE public.tickets TO authenticated;

-- ------------------------------------------------------------------------------
-- 5. TABLE: public.validation_logs
-- Staf loket memerlukan SELECT untuk riwayat validasi dan INSERT untuk audit trail loket.
-- Dibatasi oleh RLS policies ("Only staff can view..." & "Only staff can insert...").
-- UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER dicabut dari authenticated.
-- ------------------------------------------------------------------------------
REVOKE ALL ON TABLE public.validation_logs FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.validation_logs TO authenticated;

COMMIT;

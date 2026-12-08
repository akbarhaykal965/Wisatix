-- ==============================================================================
-- Migration: 002_enhance_destinations_table.sql
-- Description: Menambahkan kolom-kolom pendukung pada tabel public.destinations
--              agar mencakup seluruh atribut data destinasi WisaTix (kategori,
--              ulasan, lokasi spesifik, galeri foto, fasilitas, dsb).
-- ==============================================================================

ALTER TABLE public.destinations
    ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Semua' CHECK (category IN ('Semua', 'Alam', 'Budaya', 'Bahari', 'Rekreasi', 'Petualangan')),
    ADD COLUMN IF NOT EXISTS city TEXT,
    ADD COLUMN IF NOT EXISTS province TEXT,
    ADD COLUMN IF NOT EXISTS rating NUMERIC(3,2) DEFAULT 0.0 CHECK (rating >= 0.0 AND rating <= 5.0),
    ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0 CHECK (review_count >= 0),
    ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS highlights JSONB DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS facilities JSONB DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS operating_hours TEXT,
    ADD COLUMN IF NOT EXISTS terms JSONB DEFAULT '[]'::jsonb;

-- Index untuk mempercepat query filter kategori dan pencarian kota
CREATE INDEX IF NOT EXISTS idx_destinations_category ON public.destinations(category);
CREATE INDEX IF NOT EXISTS idx_destinations_city ON public.destinations(city);

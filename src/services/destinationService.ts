import { supabase } from '../lib/supabaseClient';
import { Destination } from '../types';
import { DUMMY_DESTINATIONS } from '../data/dummyDestinations';

/**
 * Memetakan baris database tabel public.destinations ke interface Destination frontend
 */
export function mapRowToDestination(row: Record<string, unknown>): Destination {
  return {
    id: String(row.id || ''),
    name: String(row.name || ''),
    slug: String(row.slug || ''),
    category: (row.category as Destination['category']) || 'Alam',
    location: String(row.location || ''),
    city: String(row.city || ''),
    province: String(row.province || ''),
    price: Number(row.price) || 0,
    rating: Number(row.rating) || 0,
    reviewCount: Number(row.review_count) || 0,
    thumbnail: String(row.image_url || row.thumbnail || ''),
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    description: String(row.description || ''),
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
    facilities: Array.isArray(row.facilities) ? (row.facilities as string[]) : [],
    operatingHours: String(row.operating_hours || ''),
    terms: Array.isArray(row.terms) ? (row.terms as string[]) : []
  };
}

export interface FetchDestinationsResult {
  destinations: Destination[];
  isLive: boolean;
  error?: string;
}

/**
 * Mengambil daftar destinasi aktif dari Supabase.
 * Jika koneksi gagal atau offline, otomatis fallback ke DUMMY_DESTINATIONS.
 */
export async function getDestinations(): Promise<FetchDestinationsResult> {
  try {
    const { data, error } = await supabase
      .from('destinations')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('[destinationService] Gagal memuat dari Supabase, menggunakan data fallback:', error.message);
    }

    const mapped = data && Array.isArray(data) ? data.map((d) => mapRowToDestination(d as Record<string, unknown>)) : [];
    const map = new Map<string, Destination>();

    // Masukkan data dari Supabase jika ada
    mapped.forEach((d) => {
      const key = (d.slug || d.id || d.name).toLowerCase();
      map.set(key, d);
    });

    // Tambahkan seluruh 20 destinasi terdaftar dari DUMMY_DESTINATIONS jika belum ada di database
    DUMMY_DESTINATIONS.forEach((d) => {
      const key = (d.slug || d.id || d.name).toLowerCase();
      if (!map.has(key)) {
        map.set(key, d);
      }
    });

    return {
      destinations: Array.from(map.values()),
      isLive: mapped.length > 0,
      error: error?.message
    };
  } catch (err: unknown) {
    console.warn('[destinationService] Exception saat mengambil data destinasi, menggunakan fallback:', err);
    return {
      destinations: DUMMY_DESTINATIONS,
      isLive: false,
    };
  }
}

/**
 * Mencari destinasi berdasarkan UUID, slug, atau identifier dummy.
 * Mendukung pencarian database dan fallback lokal.
 */
export async function getDestinationByIdOrSlug(identifier: string): Promise<Destination | undefined> {
  if (!identifier) return undefined;
  const cleanId = identifier.trim();

  // Cari di dummy terlebih dahulu untuk mengetahui mapping slug jika menggunakan ID dummy lama
  const dummyMatch = DUMMY_DESTINATIONS.find(
    (d) => d.id === cleanId || d.slug === cleanId
  );

  try {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);
    const targetSlug = dummyMatch ? dummyMatch.slug : cleanId;

    let query = supabase.from('destinations').select('*').eq('status', 'active');
    if (isUUID) {
      query = query.or(`id.eq.${cleanId},slug.eq.${cleanId}`);
    } else {
      query = query.eq('slug', targetSlug);
    }

    const { data, error } = await query.maybeSingle();

    if (!error && data) {
      return mapRowToDestination(data);
    }
  } catch (err: unknown) {
    console.warn('[destinationService] Gagal query detail destinasi ke Supabase, menggunakan fallback:', err);
  }
  // Fallback ke data dummy jika query Supabase tidak menemukan atau error
  return dummyMatch;
}

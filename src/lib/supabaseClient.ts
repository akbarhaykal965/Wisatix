import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  '';

const isConfigured = Boolean(
  supabaseUrl &&
  supabasePublishableKey &&
  !supabaseUrl.includes('your-project-id') &&
  !supabasePublishableKey.includes('your-anon-publishable-key')
);

if (!isConfigured) {
  console.warn(
    '[WisaTix Supabase] Peringatan: VITE_SUPABASE_URL atau VITE_SUPABASE_PUBLISHABLE_KEY belum diisi dengan nilai riil di file .env.local'
  );
}

/**
 * Supabase Client Instance untuk WisaTix
 * Menggunakan Anon / Publishable Key yang aman untuk frontend.
 */
export const supabase = createClient(
  isConfigured ? supabaseUrl : 'https://placeholder-wisatix.supabase.co',
  isConfigured ? supabasePublishableKey : 'placeholder-anon-key'
);

/**
 * Helper untuk menguji koneksi dasar ke Supabase (misal memeriksa auth session / endpoint).
 */
export async function testSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
  isConfigured: boolean;
}> {
  if (!isConfigured) {
    return {
      success: false,
      isConfigured: false,
      message:
        'Kredensial Supabase masih menggunakan placeholder di .env.local. Silakan masukkan URL & Publishable Key asli dari Dashboard Supabase Anda.',
    };
  }

  try {
    const { error } = await supabase.auth.getSession();
    if (error) {
      return {
        success: false,
        isConfigured: true,
        message: `Koneksi gagal: ${error.message}`,
      };
    }
    return {
      success: true,
      isConfigured: true,
      message: 'Koneksi ke Supabase berhasil terhubung!',
    };
  } catch (err: any) {
    return {
      success: false,
      isConfigured: true,
      message: `Error koneksi: ${err?.message || 'Tidak dapat terhubung ke Supabase.'}`,
    };
  }
}

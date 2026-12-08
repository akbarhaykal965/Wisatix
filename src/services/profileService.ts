import { supabase } from '../lib/supabaseClient';

export type UserRole = 'user' | 'petugas' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
}

export interface ProfileResult {
  profile: UserProfile | null;
  error?: string;
}

/**
 * Mengambil data profil user yang sedang login langsung dari tabel public.profiles di Supabase.
 * Menjalankan query: SELECT * FROM public.profiles WHERE id = authenticatedUser.id
 *
 * @param authenticatedUserId ID pengguna terautentikasi (auth.uid()). Jika tidak dioper,
 *                              fungsi akan mengambilnya dari session aktif Supabase.
 */
export async function getCurrentProfile(authenticatedUserId?: string): Promise<ProfileResult> {
  try {
    let targetUserId = authenticatedUserId;

    // 1. Dapatkan target user ID jika tidak disediakan
    if (!targetUserId) {
      const { data: { session } } = await supabase.auth.getSession();
      targetUserId = session?.user?.id;
    }

    if (!targetUserId) {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!userError && user) {
        targetUserId = user.id;
      }
    }

    if (!targetUserId) {
      return { profile: null, error: 'Tidak ada sesi user aktif.' };
    }

    // 2. Query data langsung dari public.profiles:
    // SELECT * FROM public.profiles WHERE id = authenticatedUser.id
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetUserId)
      .maybeSingle();

    if (error) {
      console.warn('[ProfileService] Gagal membaca data profil dari Supabase:', error.message);
      return { profile: null, error: error.message };
    }

    if (!data) {
      console.warn('[ProfileService] Baris profil belum ditemukan di public.profiles untuk user ID:', targetUserId);
      return { profile: null, error: 'Profil belum ditemukan di database.' };
    }

    // 3. Mapping data dari database ke UserProfile tanpa memaksakan default 'user'
    const userProfile: UserProfile = {
      id: data.id,
      full_name: data.full_name ?? null,
      phone: data.phone ?? null,
      role: (data.role as UserRole) || 'user',
      created_at: data.created_at,
      updated_at: data.updated_at,
    };

    // Logging profil untuk verifikasi debugging
    console.log('[PROFILE]', userProfile);

    return { profile: userProfile };
  } catch (err: unknown) {
    console.error('[ProfileService] Error tidak terduga saat mengambil profil:', err);
    return { profile: null, error: err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat memuat profil.' };
  }
}

/**
 * Memperbarui informasi profil user saat ini (hanya kolom nama dan telepon).
 * Keamanan: Kolom 'role' sengaja DITOLAK dari pembaruan client untuk mencegah eskalasi hak akses.
 */
export async function updateCurrentProfile(updates: {
  full_name?: string;
  phone?: string;
}): Promise<{ success: boolean; profile?: UserProfile; error?: string }> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id || (await supabase.auth.getUser()).data.user?.id;

    if (!userId) {
      return { success: false, error: 'Tidak ada sesi user aktif.' };
    }

    const payload: { full_name?: string; phone?: string; updated_at: string } = {
      updated_at: new Date().toISOString(),
    };

    if (updates.full_name !== undefined) {
      payload.full_name = updates.full_name.trim();
    }
    if (updates.phone !== undefined) {
      payload.phone = updates.phone.trim();
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', userId)
      .select('*')
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    const updatedProfile: UserProfile = {
      id: data.id,
      full_name: data.full_name ?? null,
      phone: data.phone ?? null,
      role: data.role as UserRole,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };

    console.log('[PROFILE]', updatedProfile);

    return { success: true, profile: updatedProfile };
  } catch (err: unknown) {
    console.error('[ProfileService] Error saat update profil:', err);
    return { success: false, error: err instanceof Error ? err.message : 'Gagal memperbarui profil pengguna.' };
  }
}

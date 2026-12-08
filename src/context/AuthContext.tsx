import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';
import { UserProfile, getCurrentProfile } from '../services/profileService';

export type { UserProfile, UserRole } from '../services/profileService';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  role: 'user' | 'petugas' | 'admin' | null;
  isStaff: boolean;
  isAdmin: boolean;
  loading: boolean;
  refreshProfile: () => Promise<UserProfile | null>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, fullName?: string, phone?: string) => Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  getSession: () => Promise<Session | null>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  session: null,
  profile: null,
  role: null,
  isStaff: false,
  isAdmin: false,
  loading: true,
  refreshProfile: async () => null,
  signIn: async () => ({ success: false }),
  signUp: async () => ({ success: false, requiresEmailConfirmation: false }),
  signOut: async () => {},
  getSession: async () => null,
  logout: async () => {}
});

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Helper untuk memuat data profile dari Supabase Database
  const fetchAndSyncProfile = async (targetUser: User | null): Promise<UserProfile | null> => {
    if (!targetUser) {
      setProfile(null);
      return null;
    }

    try {
      // Mengirimkan targetUser.id (auth.uid()) langsung ke getCurrentProfile untuk menghindari race condition
      const { profile: liveProfile, error } = await getCurrentProfile(targetUser.id);

      if (liveProfile) {
        console.log('[PROFILE]', liveProfile);
        setProfile(liveProfile);
        return liveProfile;
      }

      // Record profil belum ada di public.profiles
      console.warn('[AuthContext] Profile belum ditemukan di public.profiles untuk user ID:', targetUser.id, error);

      // Safe Fallback: Hanya gunakan fallback role 'user' jika sebelumnya belum pernah ada profil yang valid
      setProfile((prev) => {
        if (prev && prev.id === targetUser.id && prev.role !== 'user') {
          return prev;
        }
        const fallbackProfile: UserProfile = {
          id: targetUser.id,
          full_name: (targetUser.user_metadata?.full_name as string) || null,
          phone: (targetUser.user_metadata?.phone as string) || null,
          role: 'user',
        };
        console.log('[PROFILE]', fallbackProfile);
        return fallbackProfile;
      });

      return null;
    } catch (err) {
      console.error('[AuthContext] Gagal menyinkronkan profil:', err);
      return null;
    }
  };

  useEffect(() => {
    let isMounted = true;

    // 1. Ambil sesi Supabase awal & profil saat aplikasi pertama kali dimuat/refresh
    const initializeAuth = async () => {
      try {
        setLoading(true);
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        if (!isMounted) return;

        setSession(initialSession);
        const currentUser = initialSession?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          await fetchAndSyncProfile(currentUser);
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.warn('[Supabase Auth] Sesi awal tidak dapat dimuat:', err);
        if (isMounted) {
          setProfile(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // 2. Pasang listener real-time untuk memantau perubahan status autentikasi
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, currentSession) => {
      if (!isMounted) return;

      setSession(currentSession);
      const currentUser = currentSession?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        // Ambil data profile terbaru saat user login / token refreshed
        await fetchAndSyncProfile(currentUser);
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fungsi untuk memuat ulang profile secara manual jika ada pembaruan data diri
  const refreshProfile = async (): Promise<UserProfile | null> => {
    return await fetchAndSyncProfile(user);
  };

  // Login 100% menggunakan Supabase Auth
  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      setSession(data.session);
      setUser(data.user);
      if (data.user) {
        await fetchAndSyncProfile(data.user);
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Gagal masuk ke akun.' };
    }
  };

  // Registrasi Akun Supabase Auth (Profile otomatis dibuat oleh DB Trigger handle_new_user)
  const signUp = async (
    email: string,
    password: string,
    fullName?: string,
    phone?: string
  ): Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || '',
            phone: phone || '',
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          success: false,
          error: 'Alamat email ini sudah terdaftar. Silakan gunakan email lain atau langsung masuk ke akun Anda.',
        };
      }

      if (data.session) {
        setSession(data.session);
        setUser(data.user);
        if (data.user) {
          await fetchAndSyncProfile(data.user);
        }
        return { success: true, requiresEmailConfirmation: false };
      }

      return { success: true, requiresEmailConfirmation: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Gagal mendaftar akun.' };
    }
  };

  // Logout 100% menggunakan Supabase Auth
  const signOut = async (): Promise<void> => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('[Supabase Auth] Sign out error:', err);
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  // Ambil sesi aktif
  const getSession = async (): Promise<Session | null> => {
    const { data } = await supabase.auth.getSession();
    return data.session;
  };

  const logout = async (): Promise<void> => {
    await signOut();
  };

  // Status autentikasi 100% bersumber dari keberadaan session Supabase
  const isAuthenticated = Boolean(session);
  const currentRole = profile?.role ?? null;
  const isStaff = currentRole === 'petugas' || currentRole === 'admin';
  const isAdmin = currentRole === 'admin';

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        session,
        profile,
        role: currentRole,
        isStaff,
        isAdmin,
        loading,
        refreshProfile,
        signIn,
        signUp,
        signOut,
        getSession,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

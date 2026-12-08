import React, { useState, useEffect, useContext, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { BrandLogo } from "../components/common/BrandLogo";

const SCENIC_BACKGROUNDS = [
  {
    name: 'Gunung Bromo & Lautan Pasir',
    location: 'Taman Nasional Bromo Tengger Semeru, Jawa Timur',
    category: 'Wisata Alam',
    url: 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=2000&q=85',
  },
  {
    name: 'Candi Prambanan',
    location: 'Sleman, D.I. Yogyakarta',
    category: 'Cagar Budaya',
    url: 'https://images.unsplash.com/photo-1597133541155-8f2f9da143a6?auto=format&fit=crop&w=2000&q=85',
  },
  {
    name: 'Taman Nasional Tanjung Puting',
    location: 'Kotawaringin Barat, Kalimantan Tengah',
    category: 'Konservasi Alam',
    url: 'https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=2000&q=85',
  },
  {
    name: 'Nusa Penida (Pantai Kelingking)',
    location: 'Klungkung, Bali',
    category: 'Wisata Bahari',
    url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=2000&q=85',
  },
  {
    name: 'Candi Borobudur',
    location: 'Magelang, Jawa Tengah',
    category: 'Warisan Dunia',
    url: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=2000&q=85',
  },
];

export const RegisterPage: React.FC = () => {
  const { signUp } = useContext(AuthContext);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [bgIndex, setBgIndex] = useState<number>(0);

  // Otomatis ganti background pemandangan wisata setiap 8 detik
  useEffect(() => {
    // Preload 5 gambar destinasi agar pergantian latar belakang instan tanpa kedip
    SCENIC_BACKGROUNDS.forEach((item) => {
      const img = new Image();
      img.src = item.url;
    });

    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % SCENIC_BACKGROUNDS.length);
    }, 8000);

    return () => clearInterval(interval);
  }, []);
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const cleanFullName = fullName.trim();
    const cleanEmail = email.trim();

    // 1. Validasi kelengkapan form
    if (!cleanFullName) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    if (!cleanEmail) {
      setError("Alamat email wajib diisi.");
      return;
    }

    // 2. Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError("Format alamat email tidak valid.");
      return;
    }

    // 3. Validasi panjang password
    if (password.length < 6) {
      setError("Password minimal terdiri dari 6 karakter.");
      return;
    }

    // 4. Validasi kesesuaian konfirmasi password
    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok dengan password.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await signUp(cleanEmail, password, cleanFullName);
      setIsLoading(false);

      if (result.success) {
        if (result.requiresEmailConfirmation) {
          setSuccessMsg(
            "Pendaftaran berhasil! Tautan konfirmasi telah dikirim ke email Anda. Silakan periksa inbox/spam email Anda sebelum masuk."
          );
        } else {
          setSuccessMsg("Pendaftaran berhasil! Akun Anda telah aktif.");
          setTimeout(() => {
            navigate("/login", { replace: true });
          }, 2000);
        }
      } else {
        // Pemetaan pesan error Supabase agar ramah pengguna
        const rawError = result.error || "";
        if (rawError.toLowerCase().includes("already registered") || rawError.toLowerCase().includes("user already exists")) {
          setError("Alamat email ini sudah terdaftar. Silakan gunakan email lain atau langsung masuk ke akun Anda.");
        } else if (rawError.toLowerCase().includes("password")) {
          setError("Password terlalu lemah atau tidak memenuhi syarat.");
        } else {
          setError(rawError || "Terjadi kesalahan saat pendaftaran. Silakan coba lagi.");
        }
      }
    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || "Terjadi kendala jaringan. Silakan coba lagi.");
    }
  };

  return (
    <div className="relative min-h-[92vh] flex items-center justify-center px-4 py-12 overflow-hidden bg-slate-950">
      {/* 1. LAYER FOTO TEMPAT WISATA INDONESIA (TRANSISI HALUS) */}
      {SCENIC_BACKGROUNDS.map((item, idx) => (
        <div
          key={item.name}
          className={`absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out ${
            idx === bgIndex
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-105 pointer-events-none'
          }`}
          style={{ backgroundImage: `url('${item.url}')` }}
        />
      ))}

      {/* 2. EMERALD GREEN CINEMATIC COLOR OVERLAY (SEPERTI CONTOH SCREENSHOT PERTAMA) */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#02130c]/90 via-[#06241a]/70 to-[#0e3b2e]/65 backdrop-blur-[1px]" />
      <div className="absolute inset-0 bg-radial from-amber-500/10 via-transparent to-transparent pointer-events-none" />

      {/* 3. WIDGET INDIKATOR TEMPAT WISATA AKTIF DI POJOK BAWAH */}
      <div className="hidden sm:flex absolute bottom-5 left-5 z-20 items-center gap-3 bg-[#031710]/85 backdrop-blur-md border border-amber-400/40 rounded-full px-4 py-2 text-white shadow-xl animate-fade-in">
        <span className="text-amber-400 text-sm">📍</span>
        <div className="text-left text-xs leading-tight">
          <div className="font-extrabold text-amber-200">
            {SCENIC_BACKGROUNDS[bgIndex].name}
          </div>
          <div className="text-[10px] text-slate-300">
            {SCENIC_BACKGROUNDS[bgIndex].location}
          </div>
        </div>

        {/* Dots Navigator untuk Mengganti Tempat Wisata */}
        <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-white/20">
          {SCENIC_BACKGROUNDS.map((_, dotIdx) => (
            <button
              key={dotIdx}
              type="button"
              onClick={() => setBgIndex(dotIdx)}
              className={`transition-all rounded-full cursor-pointer ${
                dotIdx === bgIndex
                  ? 'w-4 h-1.5 bg-amber-400'
                  : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/80'
              }`}
              title={`Pindah latar belakang ke ${SCENIC_BACKGROUNDS[dotIdx].name}`}
            />
          ))}
        </div>
      </div>

      {/* 4. KARTU DAFTAR AKUN MEWAH DENGAN TEKS PUTIH KONTRAS TINGGI */}
      <div className="relative z-20 w-full max-w-md space-y-6 rounded-3xl bg-[#061e16]/85 backdrop-blur-xl p-7 sm:p-9 shadow-2xl border-2 border-emerald-500/35 text-white">
        <div className="flex flex-col items-center text-center space-y-2">
          <Link to="/" className="mb-1 transition-transform hover:scale-105">
            <BrandLogo size="lg" variant="dark" showTagline={false} />
          </Link>
          <h1 className="text-xl font-display font-extrabold text-white tracking-tight">
            Daftar Akun WisaTix
          </h1>
          <p className="text-xs text-slate-300 font-medium font-display">
            Buat akun untuk memesan tiket wisata nusantara
          </p>
        </div>
        {successMsg && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 text-xs space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <p className="font-semibold text-emerald-900">Pendaftaran Berhasil</p>
            </div>
            <p className="text-emerald-700 leading-relaxed">{successMsg}</p>
            <div className="pt-2">
              <Link
                to="/login"
                className="inline-block px-3.5 py-1.5 rounded-lg bg-brand-800 text-white font-semibold text-xs hover:bg-brand-900 transition-colors shadow-subtle"
              >
                Masuk Sekarang
              </Link>
            </div>
          </div>
        )}

        {/* Notifikasi Pesan Error */}
        {error && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-rose-700 text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {!successMsg && (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="fullName" className="block text-xs font-bold text-white mb-1.5">
                Nama Lengkap
              </label>
              <input
                id="fullName"
                type="text"
                required
                placeholder="Nama lengkap sesuai KTP"
                className="block w-full rounded-xl border border-white/20 bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors font-medium shadow-xs"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-bold text-white mb-1.5">
                Alamat Email
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="nama@email.com"
                className="block w-full rounded-xl border border-white/20 bg-white px-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors font-medium shadow-xs"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-white mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Minimal 6 karakter"
                  className="block w-full rounded-xl border border-white/20 bg-white pl-4 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors font-medium shadow-xs"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  title={showPassword ? "Sembunyikan password" : "Lihat password"}
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-slate-500" />
                  ) : (
                    <Eye className="w-4 h-4 text-slate-500" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-bold text-white mb-1.5">
                Konfirmasi Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Ulangi password di atas"
                  className="block w-full rounded-xl border border-white/20 bg-white pl-4 pr-11 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-colors font-medium shadow-xs"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  title={showConfirmPassword ? "Sembunyikan password" : "Lihat password"}
                  aria-label={showConfirmPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4 text-slate-500" />
                  ) : (
                    <Eye className="w-4 h-4 text-slate-500" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 hover:from-emerald-500 hover:to-emerald-400 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-950/40 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <span>{isLoading ? "Mendaftarkan akun..." : "Daftar Akun Sekarang >"}</span>
              </button>
            </div>
          </form>
        )}

        <div className="text-center pt-3 text-xs text-slate-300 border-t border-white/15">
          Sudah punya akun?{" "}
          <Link to="/login" className="font-bold text-amber-300 hover:text-amber-200 hover:underline">
            Masuk
          </Link>
        </div>
      </div>
    </div>
  );
};

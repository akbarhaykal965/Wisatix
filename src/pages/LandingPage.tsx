import React, { useState, useContext, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDestinations } from '../hooks/useDestinations';
import { useTickets } from '../hooks/useTickets';
import { DestinationCard } from '../components/destination/DestinationCard';
import { AuthContext } from '../context/AuthContext';
import {
  Search,
  ShieldCheck,
  QrCode,
  ArrowRight,
  CheckCircle2,
  TreePine,
  Landmark,
  Waves,
  Compass,
  FerrisWheel,
  Flame,
  Ticket as TicketIcon,
  Star,
  MapPin,
  Calendar,
  CreditCard,
  Smartphone,
  X,
  Sparkles,
  Zap
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isStaff, profile, user } = useContext(AuthContext);
  const { destinations } = useDestinations();
  const { tickets } = useTickets();

  // Cari tiket aktif HANYA milik akun pengguna yang sedang login saat ini (status VALID)
  const activeTicket = useMemo(() => {
    if (!user || isStaff) return undefined;
    const cleanUserId = user.id;
    const cleanEmail = (user.email || '').trim().toLowerCase();

    return tickets.find((t) => {
      if (t.status !== 'VALID') return false;
      const matchesUserId = Boolean(t.userId && t.userId === cleanUserId);
      const matchesEmail = Boolean(t.customerEmail && t.customerEmail.trim().toLowerCase() === cleanEmail);
      return matchesUserId || matchesEmail;
    });
  }, [tickets, user, isStaff]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const popularDestinations = destinations.slice(0, 4);

  const categories = [
    { label: 'Semua', icon: Compass },
    { label: 'Alam', icon: TreePine },
    { label: 'Budaya', icon: Landmark },
    { label: 'Bahari', icon: Waves },
    { label: 'Rekreasi', icon: FerrisWheel },
    { label: 'Petualangan', icon: Flame },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    }
    if (selectedCategory && selectedCategory !== 'Semua') {
      params.set('kategori', selectedCategory);
    }
    const qs = params.toString();
    navigate(qs ? `/destinasi?${qs}` : '/destinasi');
  };

  return (
    <div className="min-h-screen bg-[#eef2f6] flex flex-col justify-between overflow-x-hidden">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION - ROYAL EMERALD & GOLD CANOPY                            */}
      {/* ========================================================================= */}
      <section className="relative bg-gradient-to-br from-[#03150f] via-[#06241a] to-[#0e3b2e] text-white pt-10 pb-20 lg:pt-14 lg:pb-28 overflow-hidden border-b-[3px] border-amber-400 shadow-[0_10px_35px_rgba(4,24,18,0.5),0_0_20px_rgba(245,158,11,0.25)]">
        {/* Ambient Glow Orbs */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        
        {/* Subtle Scenic Texture Overlay */}
        <div
          className="absolute inset-0 opacity-10 bg-cover bg-center mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1600&q=80')`,
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* Left Column: Hero Text & Search Box */}
            <div className="lg:col-span-7 space-y-6">
              {/* Official Badge Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/90 border border-amber-400/40 text-amber-200 text-xs font-semibold shadow-xs backdrop-blur-md">
                <TicketIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {isStaff
                    ? 'Panel Operasional Petugas & Administrasi Loket'
                    : 'Sistem Reservasi Resmi Wisata Alam & Budaya Indonesia'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              {/* Title in Outfit 900 */}
              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black font-display text-white tracking-tight leading-[1.14]">
                {isStaff ? (
                  'Pusat Operasional Validasi Tiket Pengunjung'
                ) : (
                  <>
                    Akses Reservasi Tiket{' '}
                    <span className="block mt-1 bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent font-black drop-shadow-sm">
                      Wisata Nusantara
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl font-normal leading-relaxed">
                {isStaff
                  ? `Selamat bertugas, ${profile?.full_name || 'Petugas Loket'}. Pantau antrean kode tiket pengunjung yang telah dipesan dan verifikasi tiket masuk resmi secara real-time di gerbang masuk wisata.`
                  : 'Pesan e-ticket terverifikasi untuk taman nasional, cagar budaya, dan wisata bahari se-Indonesia. QR Code langsung terbit untuk pemindaian instan di pintu masuk loket.'}
              </p>

              {/* JIKA PETUGAS: TAMPILKAN TOMBOL PORTAL VALIDASI TANPA FITUR CARI */}
              {isStaff ? (
                <div className="pt-2 space-y-4">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <Link
                      to="/petugas/validasi"
                      className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-amber-950/30 cursor-pointer"
                    >
                      <ShieldCheck className="w-5 h-5 text-slate-950" />
                      <span>Buka Antrean &amp; Scanner Petugas</span>
                      <ArrowRight className="w-4 h-4 text-slate-950" />
                    </Link>

                    <Link
                      to="/destinasi"
                      className="px-5 py-3.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-amber-200 font-bold text-xs sm:text-sm border border-amber-400/30 transition-colors flex items-center justify-center gap-2"
                    >
                      <Compass className="w-4 h-4 text-amber-300" />
                      <span>Lihat Katalog Destinasi</span>
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300 pt-2 border-t border-emerald-900/50">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      Antrean Tiket Terpadu
                    </span>
                    <span className="flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      Validasi QR &lt; 2 Detik
                    </span>
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      Deteksi Tiket Duplikat
                    </span>
                  </div>
                </div>
              ) : (
                /* GUEST SEARCH BOX WITH GOLD ACCENTS */
                <div className="space-y-3.5 pt-1">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="bg-white/95 backdrop-blur-xl rounded-2xl p-3 sm:p-3.5 shadow-2xl border-2 border-amber-400/40 text-slate-900 space-y-3 max-w-xl"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      {/* Field 1: Destinasi / Kata Kunci (7 Cols) */}
                      <div className="sm:col-span-7 p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-amber-500 focus-within:ring-1 focus-within:ring-amber-500 transition-all">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Tujuan Wisata
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                          <input
                            type="text"
                            placeholder="Borobudur, Bromo, Nusa Penida..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 placeholder:font-normal focus:outline-hidden"
                          />
                          {searchQuery && (
                            <button
                              type="button"
                              onClick={() => setSearchQuery('')}
                              className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                              title="Hapus pencarian"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Field 2: Kategori Wisata (5 Cols) */}
                      <div className="sm:col-span-5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-amber-500 focus-within:ring-1 focus-within:ring-amber-500 transition-all">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Kategori
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Compass className="w-4 h-4 text-emerald-700 shrink-0" />
                          <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
                          >
                            <option value="Semua">Semua Kategori</option>
                            <option value="Alam">Wisata Alam</option>
                            <option value="Budaya">Cagar Budaya</option>
                            <option value="Bahari">Wisata Bahari</option>
                            <option value="Rekreasi">Rekreasi</option>
                            <option value="Petualangan">Petualangan</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Tombol Aksi Cari Tiket */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-0.5 px-0.5">
                      <div className="text-[11px] text-slate-500 hidden sm:flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Validasi resmi langsung di gerbang masuk</span>
                      </div>

                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-950/25 shrink-0 hover:scale-[1.02] active:scale-[0.98]"
                      >
                        <Search className="w-4 h-4 text-slate-950" />
                        <span>Cari Tiket</span>
                        <ArrowRight className="w-4 h-4 text-slate-950" />
                      </button>
                    </div>
                  </form>

                  {/* Quick Search Chips */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 pt-0.5">
                    <span className="text-slate-400 text-[11px] font-medium mr-0.5">Populer:</span>
                    {[
                      { name: 'Candi Borobudur', slug: 'candi-borobudur' },
                      { name: 'Gunung Bromo', slug: 'gunung-bromo' },
                      { name: 'Nusa Penida', slug: 'pantai-kelingking' },
                      { name: 'Labuan Bajo', slug: 'taman-nasional-komodo' },
                    ].map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => navigate(`/destinasi/${item.slug}`)}
                        className="px-3 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 border border-amber-400/25 hover:border-amber-400/50 text-[11px] text-amber-200 transition-all cursor-pointer font-medium"
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>

                  {/* 3 Key Trust Features Bar */}
                  <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300 pt-3 border-t border-emerald-900/50">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      E-Ticket Terverifikasi
                    </span>
                    <span className="flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      Scan Langsung di Gerbang
                    </span>
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      Simulasi Bayar Instan
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Visual Travel Showcase (5 Cols) */}
            <div className="lg:col-span-5 relative mt-4 lg:mt-0">
              {/* Main Showcase Card */}
              <div className="relative rounded-2xl overflow-hidden border-2 border-amber-400/30 shadow-2xl bg-slate-900 group">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=1000&q=80"
                    alt="Taman Nasional Tanjung Puting"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                </div>

                {/* Top Overlay Badge */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white/95 text-slate-900 shadow-sm backdrop-blur-xs flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Cagar Biosfer UNESCO</span>
                  </span>
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-950/85 text-white text-[11px] font-bold backdrop-blur-xs border border-amber-400/30 shadow-xs">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>5.0</span>
                    <span className="text-slate-400 font-normal">(5.2k)</span>
                  </span>
                </div>

                {/* Bottom Overlay Info */}
                <div className="absolute bottom-3 left-3 right-3 p-3.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-amber-400/30 text-white flex items-center justify-between gap-3 shadow-lg">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-amber-300 font-medium">
                      <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                      <span>Kotawaringin Barat, Kalteng</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-white mt-0.5">TN Tanjung Puting</h3>
                    <p className="text-[11px] text-slate-300 mt-0.5">Mulai dari Rp 120.000 / orang</p>
                  </div>

                  <Link
                    to={isStaff ? "/petugas/validasi" : "/destinasi/tanjung-puting"}
                    className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-black transition-all shrink-0 flex items-center gap-1 shadow-md hover:scale-105"
                  >
                    <span>{isStaff ? 'Portal Validasi' : 'Pesan'}</span>
                    <ArrowRight className="w-3 h-3 text-slate-950" />
                  </Link>
                </div>
              </div>

              {/* Floating Digital Admission Pass Stub */}
              <div className="hidden sm:flex absolute -bottom-7 -left-5 z-20 flex-col gap-2 max-w-[280px] animate-fade-in">
                {/* E-Pass Card */}
                <div className="bg-white text-slate-800 rounded-2xl p-3.5 shadow-2xl border-2 border-amber-400/40 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-950 to-brand-850 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0 shadow-xs">
                    <QrCode className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="text-[11px] leading-tight min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-900 truncate">
                        {!isStaff && activeTicket ? activeTicket.destinationName : 'E-Pass Resmi'}
                      </span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-extrabold px-1.5 py-0.2 rounded border border-emerald-300 shrink-0">
                        VALID
                      </span>
                    </div>
                    <p className="text-slate-500 text-[10px] mt-0.5 truncate font-medium">
                      {!isStaff && activeTicket ? `${activeTicket.ticketQuantity} Orang • Siap Scan` : 'Siap scan langsung di gerbang'}
                    </p>
                    <span className="font-mono text-[9px] text-brand-900 font-extrabold block mt-0.5 truncate">
                      {!isStaff && activeTicket ? activeTicket.ticketCode : 'WTX-PUTING-PASS'}
                    </span>
                  </div>
                </div>

                {/* Tombol Buka QR Tiket Masuk Aktif */}
                {!isStaff && activeTicket && (
                  <Link
                    to={`/tiket/${activeTicket.ticketCode}`}
                    className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-700 hover:from-emerald-700 hover:to-emerald-600 text-white font-bold text-xs flex items-center justify-between gap-2 shadow-card transition-all cursor-pointer group border border-emerald-500/30"
                    title="Buka QR code tiket masuk Anda saat tiba di lokasi"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <QrCode className="w-4 h-4 text-emerald-200 shrink-0" />
                      <span className="truncate">Buka QR Tiket Masuk</span>
                    </span>
                    <span className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                      <ArrowRight className="w-3 h-3 text-white" />
                    </span>
                  </Link>
                )}
              </div>

              {/* Tombol Akses Tiket Aktif untuk Layar Mobile */}
              {!isStaff && activeTicket && (
                <div className="sm:hidden mt-3 p-3 bg-white rounded-xl border border-emerald-300 shadow-card text-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 truncate">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <span className="truncate">Tiket Aktif: {activeTicket.destinationName}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded shrink-0">VALID</span>
                  </div>
                  <Link
                    to={`/tiket/${activeTicket.ticketCode}`}
                    className="w-full py-2 px-3 rounded-lg bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-subtle"
                  >
                    <QrCode className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Buka QR Tiket Masuk ({activeTicket.ticketCode})</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-200" />
                  </Link>
                </div>
              )}

              {/* Floating Stat Chip (Top Right) */}
              <div className="hidden sm:flex absolute -top-4 -right-3 bg-white text-slate-800 rounded-xl px-3 py-1.5 shadow-xl border border-slate-200 items-center gap-2 z-10">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold text-slate-900">100% Kuota Terbit Resmi</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CATEGORY BAR - FLOATING OVER THE HORIZON                               */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-9 sm:-mt-11 relative z-20 w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Kategori Destinasi Wisata Nusantara</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              Pilih kategori untuk memfilter {destinations.length} destinasi resmi
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.label;
              const count = cat.label === 'Semua' 
                ? destinations.length 
                : destinations.filter((d) => d.category === cat.label).length;

              return (
                <button
                  key={cat.label}
                  onClick={() => {
                    setSelectedCategory(cat.label);
                    navigate(cat.label === 'Semua' ? '/destinasi' : `/destinasi?kategori=${cat.label}`);
                  }}
                  className={`p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer border ${
                    isSelected
                      ? 'bg-gradient-to-r from-brand-950 to-brand-900 text-white border-2 border-amber-400 shadow-md'
                      : 'bg-[#f8fafc] border-slate-200 hover:border-amber-400/50 hover:bg-amber-50/40 text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-amber-300' : 'text-emerald-700'}`} />
                    <span className="truncate">{cat.label}</span>
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    isSelected ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2b. POPULAR DESTINATIONS GRID                                             */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4 border-b border-slate-200/80 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-300">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>Rekomendasi Terpopuler</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 tracking-tight">
              Destinasi Unggulan Nusantara
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Kawasan konservasi alam dan cagar budaya paling diminati wisatawan domestik &amp; internasional
            </p>
          </div>

          <Link
            to="/destinasi"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-amber-400 text-xs sm:text-sm font-bold text-brand-900 hover:text-brand-950 shadow-xs hover:shadow-sm transition-all group shrink-0"
          >
            <span>Lihat Semua Katalog ({destinations.length})</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-amber-600" />
          </Link>
        </div>

        {/* Grid Cards (4 columns on desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularDestinations.map((dest, idx) => (
            <DestinationCard key={dest.id} destination={dest} index={idx} />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. HOW IT WORKS / ALUR KUNJUNGAN EDITORIAL JOURNEY                        */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <div className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/90 shadow-xl space-y-10 relative overflow-hidden">
          {/* Header section with badge */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                <TicketIcon className="w-3.5 h-3.5 text-emerald-700" />
                <span>Panduan Kunjungan Wisatawan</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 tracking-tight">
                Alur Masuk Destinasi dengan E-Ticket WisaTix
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Dari pemilihan kuota hingga pemindaian di pintu loket, seluruh alur dirancang cepat, aman, dan tanpa antrean fisik.
              </p>
            </div>
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shrink-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>100% Paperless &amp; Resmi</span>
            </div>
          </div>

          {/* 3 Steps Cards with Connecting Visual Journey */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative">
            {/* Step 1: Reservasi Jadwal */}
            <div className="bg-[#f8fafc] rounded-2xl p-6 border border-slate-200 shadow-card hover:shadow-xl hover:border-amber-400/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-5 group">
              {/* Visual Tangible Artifact */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold text-slate-800">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    Pilihan Kunjungan
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] border border-emerald-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    Kuota Siap (142)
                  </span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 text-xs space-y-1">
                  <div className="font-extrabold text-slate-900">Sabtu, Akhir Pekan</div>
                  <div className="text-[11px] text-slate-500 font-medium">Sesi Pagi (06.30 - 12.00 WIB) • 2 Orang</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-950 to-brand-850 border border-amber-400/40 text-amber-300 font-black font-display text-xs flex items-center justify-center shadow-xs">
                    01
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    Pilih Wisata &amp; Kuota Jadwal
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pilih destinasi cagar alam atau cagar budaya. Tentukan tanggal kedatangan dan masukkan jumlah rombongan pengunjung tanpa batas antrean fisik.
                </p>
              </div>
            </div>

            {/* Step 2: Pembayaran Seketika */}
            <div className="bg-[#f8fafc] rounded-2xl p-6 border border-slate-200 shadow-card hover:shadow-xl hover:border-amber-400/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-5 group">
              {/* Visual Tangible Artifact */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold text-slate-800">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-700" />
                    Kanal Pembayaran
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px] border border-amber-300">
                    Verifikasi Instan
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-extrabold">
                  <div className="p-1.5 bg-rose-50 rounded-lg border border-rose-200 text-rose-700">QRIS</div>
                  <div className="p-1.5 bg-blue-50 rounded-lg border border-blue-200 text-blue-700">BCA VA</div>
                  <div className="p-1.5 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-700">E-WALLET</div>
                </div>
                <div className="text-[10px] text-emerald-800 font-bold text-center flex items-center justify-center gap-1">
                  <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>Otomatis terkonfirmasi &lt; 5 detik</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-950 to-brand-850 border border-amber-400/40 text-amber-300 font-black font-display text-xs flex items-center justify-center shadow-xs">
                    02
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    Pembayaran Terverifikasi
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Selesaikan simulasi transaksi melalui metode pembayaran nasional favorit Anda. Status lunas langsung terkonfirmasi di database tanpa kirim bukti manual.
                </p>
              </div>
            </div>

            {/* Step 3: E-Ticket QR Code */}
            <div className="bg-[#f8fafc] rounded-2xl p-6 border border-slate-200 shadow-card hover:shadow-xl hover:border-amber-400/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-5 group">
              {/* Visual Tangible Artifact */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold text-slate-800">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
                    Digital Pass di Ponsel
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px] border border-emerald-200">
                    Status: VALID
                  </span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand-950 text-amber-300 flex items-center justify-center font-bold text-xs shrink-0 border border-amber-400/30">
                    <QrCode className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="text-[10px] leading-tight min-w-0">
                    <span className="font-mono font-bold text-slate-900 block truncate">WTX-PASS-2026</span>
                    <span className="text-slate-500 font-medium">Tunjukkan di Pintu Gerbang</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-950 to-brand-850 border border-amber-400/40 text-amber-300 font-black font-display text-xs flex items-center justify-center shadow-xs">
                    03
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    Scan QR di Gerbang Masuk
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  E-Ticket ber-QR Code resmi langsung terbit di smartphone Anda. Tunjukkan kode tiket kepada petugas loket untuk proses check-in masuk tanpa perlu dicetak.
                </p>
              </div>
            </div>
          </div>

          {/* Staff Gate Integration Banner (Hanya Ditampilkan untuk Staf & Admin) */}
          {isStaff && (
            <div className="bg-gradient-to-br from-[#041610] via-[#09291e] to-[#04140f] text-white rounded-2xl p-6 sm:p-8 border border-amber-400/30 shadow-card relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                    <span>Integrasi Pos Loket &amp; Balai Konservasi</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white tracking-tight">
                    Validasi Gerbang &amp; Pemindaian Cepat Petugas
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                    Petugas loket dapat memeriksa keaslian kode tiket secara real-time, mendeteksi tiket ganda atau kedaluwarsa, dan merekap manifes kehadiran rombongan seketika.
                  </p>
                  <div className="pt-1 flex flex-wrap gap-4 text-xs text-slate-300">
                    <span className="flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Scan Cepat &lt; 2 Detik
                    </span>
                    <span className="flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Deteksi Tiket Duplikat
                    </span>
                    <span className="flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Log Kunjungan Otomatis
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-center gap-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-300 text-xs font-medium border border-emerald-400/40">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Pos Loket Aktif</span>
                  </div>

                  <Link
                    to="/petugas/validasi"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-950/30"
                  >
                    <ShieldCheck className="w-4 h-4 text-slate-950" />
                    <span>Buka Scanner Petugas</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. PANORAMIC TRAVEL SHOWCASE (SEAMLESSLY CONNECTS FLUSH TO FOOTER)        */}
      {/* ========================================================================= */}
      <section className="relative bg-gradient-to-br from-[#04140f] via-[#08291e] to-[#04140f] text-white pt-16 pb-20 border-t-[3px] border-amber-400 shadow-[0_-10px_35px_rgba(4,24,18,0.4),0_0_20px_rgba(245,158,11,0.25)] overflow-hidden w-full">
        {/* Background Scenic Landscape Overlay */}
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1600&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04140f] via-[#08291e]/85 to-transparent pointer-events-none" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Editorial Callout & CTA Button */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Pariwisata Berkelanjutan Indonesia</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight leading-tight">
                Rencanakan Liburan Berkesan di Tanah Air Tanpa Antre
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                Pesan tiket resmi dengan kuota terjamin, konfirmasi instan, dan panduan kunjungan lengkap untuk liburan keluarga maupun ekspedisi petualangan Anda.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to="/destinasi"
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-xl shadow-amber-950/40 hover:scale-105"
                >
                  <span>Jelajahi Semua Destinasi ({destinations.length})</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </Link>

                {isStaff && (
                  <Link
                    to="/petugas/validasi"
                    className="px-5 py-3.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-amber-200 font-bold text-xs sm:text-sm border border-amber-400/30 transition-colors flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-300" />
                    <span>Portal Petugas Loket</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Right Column: Quick Travel Highlights Shortcut */}
            <div className="lg:col-span-5 bg-[#092b20]/90 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-amber-400/30 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between text-xs pb-3 border-b border-amber-400/20">
                <span className="font-bold text-white text-sm">Destinasi Favorit Pekan Ini</span>
                <span className="text-[11px] text-amber-300 font-semibold bg-emerald-950/80 px-2 py-0.5 rounded border border-amber-400/30">
                  Kuota Terbit Resmi
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  { name: 'Candi Borobudur', loc: 'Magelang, Jawa Tengah', price: 50000, slug: 'candi-borobudur' },
                  { name: 'Gunung Bromo', loc: 'Probolinggo, Jawa Timur', price: 35000, slug: 'gunung-bromo' },
                  { name: 'Pantai Kelingking', loc: 'Nusa Penida, Bali', price: 25000, slug: 'pantai-kelingking' },
                ].map((item) => (
                  <Link
                    key={item.slug}
                    to={`/destinasi/${item.slug}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#061e16] hover:bg-[#0c3326] border border-amber-400/20 hover:border-amber-400/50 transition-all group"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-[10px] text-slate-300 mt-0.5">{item.loc}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-amber-300 font-display">
                        Rp {item.price.toLocaleString('id-ID')}
                      </span>
                      <span className="text-[10px] text-slate-400 block">/ orang</span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="pt-2 text-[11px] text-slate-300 flex items-center gap-2 border-t border-emerald-900/40">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Seluruh tiket dilengkapi QR Code resmi validasi loket.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

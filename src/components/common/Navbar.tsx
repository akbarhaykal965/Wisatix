import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  ShieldCheck,
  Ticket as TicketIcon,
  Menu,
  X,
  LogOut,
  BrainCircuit,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { isAuthenticated, user, profile, isStaff, logout } = useContext(AuthContext);

  const displayName = profile?.full_name?.trim() || user?.email || 'User';

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') {
      return true;
    }

    if (path !== '/' && location.pathname.startsWith(path)) {
      return true;
    }

    return false;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#061d16]/95 backdrop-blur-md border-b-2 border-amber-400/40 shadow-lg text-white">
      {/* Fine Gilded Top Accent */}
      <div className="h-[2.5px] bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500 w-full" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">

          {/* Logo Brand */}
          <Link to="/" className="group flex items-center">
            <BrandLogo size="md" variant="dark" showTagline={true} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 sm:gap-2">
            <Link
              to="/"
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                isActive('/')
                  ? 'text-amber-300 bg-emerald-950/90 border border-amber-400/50 font-bold shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-emerald-900/40'
              }`}
            >
              Beranda
            </Link>

            <Link
              to="/destinasi"
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isActive('/destinasi')
                  ? 'text-amber-300 bg-emerald-950/90 border border-amber-400/50 font-bold shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-emerald-900/40'
              }`}
            >
              <Compass className="w-4 h-4 text-amber-400" />
              Destinasi
            </Link>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-2.5">

            {/* Portal & Analitik Khusus Petugas & Admin */}
            {isStaff && (
              <>
                <Link
                  to="/petugas/validasi"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-950/80 hover:bg-emerald-900 border border-amber-400/30 transition-all shadow-subtle"
                  title="Akses Petugas Loket untuk Validasi Tiket"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span>Validasi Loket</span>
                </Link>

                <Link
                  to="/petugas/analitik"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 transition-all shadow-md shadow-amber-950/20"
                  title="Laboratorium Analisis & Prediksi Machine Learning FSD"
                >
                  <BrainCircuit className="w-3.5 h-3.5 text-slate-950" />
                  <span>Analitik ML</span>
                </Link>
              </>
            )}

            {/* Pesan Tiket (Hanya untuk Pengunjung / Non-Staff) */}
            {!isStaff && (
              <Link
                to="/destinasi"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 transition-all shadow-md shadow-amber-950/30 group/btn"
              >
                <TicketIcon className="w-4 h-4 text-slate-950" />
                <span>Pesan Tiket</span>
              </Link>
            )}
            {/* Info Profil User Aktif */}
            {isAuthenticated && (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-950/90 border border-amber-400/40 shadow-xs">
                <div className="w-7 h-7 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold flex items-center justify-center text-xs uppercase">
                  {displayName.charAt(0)}
                </div>
                <div className="flex flex-col text-left pr-1">
                  <span className="font-semibold text-white text-xs max-w-[120px] truncate" title={displayName}>
                    {displayName}
                  </span>
                  <div className="flex items-center gap-1 mt-0.5">
                    {profile?.role === 'admin' ? (
                      <span className="text-[10px] bg-amber-400 text-slate-950 font-bold px-1.5 py-0.2 rounded">
                        Admin
                      </span>
                    ) : profile?.role === 'petugas' ? (
                      <span className="text-[10px] bg-emerald-400 text-slate-950 font-bold px-1.5 py-0.2 rounded">
                        Petugas
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-200/70 font-medium">
                        Pengguna
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Logout */}
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                title="Keluar dari akun"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            {isStaff && (
              <Link
                to="/petugas/validasi"
                className="p-2 text-slate-700 hover:text-brand-700 rounded-lg hover:bg-slate-100"
                title="Validasi Petugas"
              >
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-amber-300 hover:text-white hover:bg-emerald-950/60"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b-2 border-amber-400/40 bg-[#061d16] px-4 pt-3 pb-6 space-y-3 text-white">
          {/* Profil User di Menu Mobile */}
          {isAuthenticated && (
            <div className="flex items-center gap-3 p-3 bg-emerald-950/80 rounded-xl border border-amber-400/30 mb-2">
              <div className="w-9 h-9 rounded-lg bg-amber-400/20 text-amber-300 font-bold flex items-center justify-center text-sm uppercase">
                {displayName.charAt(0)}
              </div>
              <div className="flex flex-col text-left">
                <span className="font-semibold text-slate-900 text-sm">
                  {displayName}
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs text-slate-500 capitalize">
                    {profile?.role || 'Pengguna'}
                  </span>
                  {profile?.role === 'admin' && (
                    <span className="text-[9px] bg-slate-200 text-slate-700 font-medium px-1.5 py-0.5 rounded">
                      Admin
                    </span>
                  )}
                  {profile?.role === 'petugas' && (
                    <span className="text-[9px] bg-amber-100 text-amber-800 font-medium px-1.5 py-0.5 rounded">
                      Petugas
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Beranda */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg text-sm font-medium ${
              isActive('/') ? 'bg-brand-50 text-brand-900 font-semibold' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Beranda
          </Link>

          {/* Destinasi */}
          <Link
            to="/destinasi"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg text-sm font-medium ${
              isActive('/destinasi') ? 'bg-brand-50 text-brand-900 font-semibold' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Jelajah Destinasi
          </Link>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {/* Validasi Petugas (Khusus Petugas & Admin) */}
            {isStaff && (
              <div className="flex flex-col gap-2">
                <Link
                  to="/petugas/validasi"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-semibold bg-emerald-950/80 text-amber-200 border border-amber-400/30"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>Portal Validasi Petugas</span>
                </Link>
                <Link
                  to="/petugas/analitik"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-bold bg-amber-400 text-slate-950"
                >
                  <BrainCircuit className="w-4 h-4 text-slate-950" />
                  <span>Laboratorium Analitik ML</span>
                </Link>
              </div>
            )}

            {/* Pesan Tiket (Hanya untuk Pengunjung / Non-Staff) */}
            {!isStaff && (
              <Link
                to="/destinasi"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-semibold bg-brand-800 text-white"
              >
                <TicketIcon className="w-4 h-4 text-brand-200" />
                <span>Pesan Tiket Sekarang</span>
              </Link>
            )}
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full py-2 rounded-lg text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar Akun</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
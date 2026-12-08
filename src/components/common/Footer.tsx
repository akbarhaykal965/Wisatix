import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Phone, Mail, MessageCircle } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { BrandLogo } from './BrandLogo';
export const Footer: React.FC = () => {
  const { isStaff } = useContext(AuthContext);
  return (
    <footer className="bg-[#061a14] text-slate-300 pt-16 pb-12 border-t border-amber-900/20 relative">
      {/* Fine Gilded Top Accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-amber-950/60">
          {/* Kolom 1: Brand & Tagline */}
          <div className="md:col-span-1 space-y-4">
            <BrandLogo variant="dark" size="md" showTagline={false} />
            <p className="text-xs text-slate-400 leading-relaxed">
              Sistem penerbitan tiket dan e-voucher resmi untuk kawasan konservasi, taman nasional, dan warisan budaya di seluruh Indonesia.
            </p>
            <div className="text-[11px] text-slate-400 bg-[#142e25] border border-[#1e4437] rounded-md px-3 py-1.5 inline-block">
              E-Ticket resmi dilengkapi QR Code verifikasi pintu masuk.
            </div>
          </div>

          {/* Kolom 2: Navigasi Cepat */}
          <div>
            <h4 className="text-xs font-bold text-amber-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>Layanan Wisata</span>
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/destinasi" className="text-slate-400 hover:text-white transition-colors">
                  Katalog Destinasi
                </Link>
              </li>
              {isStaff && (
                <li>
                  <Link to="/petugas/validasi" className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
                    Portal Validasi Petugas
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Kolom 3: Destinasi Unggulan */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">
              Kawasan Populer
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>Candi Borobudur, Jawa Tengah</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>Taman Nasional Bromo Tengger Semeru</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>Pantai Kelingking, Nusa Penida</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>Taman Nasional Komodo, Labuan Bajo</span>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Pusat Bantuan */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">
              Pusat Dukungan
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3.5">
              Pertanyaan seputar tiket kunjungan, jadwal operasional, dan integrasi loket wisata.
            </p>
            <div className="space-y-2.5 text-xs text-slate-400">
              <a
                href="mailto:admin@wisatix.id"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>admin@wisatix.id</span>
              </a>
              <a
                href="https://wa.me/6285335919085"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>085335919085</span>
              </a>

              <div className="pt-1.5">
                <a
                  href="https://wa.me/6285335919085?text=Halo%20Admin%20WisaTix%2C%20saya%20ingin%20bertanya%20seputar%20layanan%20tiket%20wisata."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all shadow-subtle"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Hubungi via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} WisaTix. Hak Cipta Dilindungi Undang-Undang.</p>
          <p className="text-slate-400 text-xs">
            Reservasi Tiket Wisata Alam & Budaya Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
};

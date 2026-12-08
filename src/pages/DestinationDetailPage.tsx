import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Destination } from '../types';
import { DUMMY_DESTINATIONS } from '../data/dummyDestinations';
import { AuthContext } from '../context/AuthContext';
import { getDestinationByIdOrSlug } from '../services/destinationService';
import { formatRupiah } from '../utils/currency';
import { getTodayDateString, formatTanggalIndonesia } from '../utils/date';
import {
  MapPin,
  Star,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Users,
  AlertCircle,
  ArrowLeft,
  Share2,
  ChevronRight,
  Info
} from 'lucide-react';

export const DestinationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isStaff } = useContext(AuthContext);
  const [destination, setDestination] = useState<Destination | undefined>(() =>
    DUMMY_DESTINATIONS.find((d) => d.id === id || d.slug === id)
  );
  const [isLoading, setIsLoading] = useState<boolean>(!destination);

  useEffect(() => {
    let isMounted = true;
    if (id) {
      getDestinationByIdOrSlug(id).then((result) => {
        if (isMounted) {
          if (result) setDestination(result);
          setIsLoading(false);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Booking Form State
  const [visitDate, setVisitDate] = useState<string>(getTodayDateString());
  const [ticketQuantity, setTicketQuantity] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (isLoading && !destination) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-3 border-slate-200 border-t-brand-800 rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-medium">Memuat detail destinasi...</p>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Destinasi Tidak Ditemukan</h2>
        <p className="text-sm text-slate-500 max-w-md mb-6">
          Destinasi wisata yang Anda cari tidak tersedia atau tautan telah kedaluwarsa.
        </p>
        <Link
          to="/destinasi"
          className="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 shadow-sm"
        >
          Kembali ke Daftar Destinasi
        </Link>
      </div>
    );
  }

  const unitPrice = destination.price;
  const totalPrice = unitPrice * ticketQuantity;

  const handleQuantityChange = (delta: number) => {
    setTicketQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > 20) return 20;
      return next;
    });
  };

  const handleProceedToCheckout = () => {
    if (!visitDate) {
      setErrorMsg('Silakan pilih tanggal kunjungan Anda terlebih dahulu.');
      return;
    }
    if (visitDate < getTodayDateString()) {
      setErrorMsg('Tanggal kunjungan tidak boleh di masa lampau.');
      return;
    }
    setErrorMsg('');

    const bookingPayload = {
      destinationId: destination.id,
      destinationName: destination.name,
      destinationLocation: destination.location,
      destinationThumbnail: destination.thumbnail,
      visitDate: visitDate,
      ticketQuantity: ticketQuantity,
      unitPrice: unitPrice,
      totalPrice: totalPrice,
    };

    // Store in sessionStorage as backup for page reload
    sessionStorage.setItem('wisatix_booking_temp', JSON.stringify(bookingPayload));

    // Navigate to checkout
    navigate('/checkout', { state: bookingPayload });
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#e6ecf2]">
      {/* Top Half: Saturated Royal Emerald & Gold Canopy */}
      <div className="relative bg-gradient-to-br from-[#031710] via-[#072a1e] to-[#114537] text-white pt-6 pb-20 overflow-hidden border-b-[3px] border-amber-400 shadow-[0_4px_24px_rgba(245,158,11,0.35)]">
        <div className="absolute -top-24 -right-12 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-12 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 relative z-10">
          {/* Breadcrumb Bar */}
          <div className="flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link to="/" className="text-emerald-200 hover:text-white transition-colors">Beranda</Link>
              <ChevronRight className="w-3.5 h-3.5 text-emerald-400/60" />
              <Link to="/destinasi" className="text-emerald-200 hover:text-white transition-colors">Destinasi</Link>
              <ChevronRight className="w-3.5 h-3.5 text-emerald-400/60" />
              <span className="font-semibold text-white truncate max-w-[200px] sm:max-w-none">
                {destination.name}
              </span>
            </div>

            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold cursor-pointer transition-colors px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-amber-400/30"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedShare ? 'Tautan Disalin' : 'Bagikan'}</span>
            </button>
          </div>

          {/* Header Title in Canopy */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
                <MapPin className="w-3 h-3 text-amber-400" />
                <span>{destination.location}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
                {destination.name}
              </h1>
            </div>
            <Link
              to="/destinasi"
              className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-200 hover:text-white transition-colors self-start sm:self-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Katalog Destinasi</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Half: Whitish-Gray Content Area (#e6ecf2) */}
      <div className="bg-[#e6ecf2] pb-24 -mt-10 sm:-mt-12 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Main Gallery & Details (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Gallery Image */}
            <div className="space-y-3">
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                <img
                  src={destination.images[activeImageIndex] || destination.thumbnail}
                  alt={destination.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80';
                  }}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-3 py-1 rounded-md text-xs font-semibold bg-white/95 text-slate-800 shadow-xs border border-slate-200/80">
                    {destination.category}
                  </span>
                </div>
              </div>

              {/* Thumbnails */}
              {destination.images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {destination.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-24 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        activeImageIndex === idx ? 'border-brand-700 ring-1 ring-brand-700' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80';
                        }}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Metadata Card */}
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-subtle space-y-6">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                  <span>{destination.location}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {destination.name}
                </h1>
                
                {/* Rating & Operasional */}
                <div className="mt-4 flex flex-wrap items-center gap-4 sm:gap-6 pt-4 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="font-bold text-slate-900">{destination.rating.toFixed(1)}</span>
                    <span className="text-slate-400">({destination.reviewCount.toLocaleString('id-ID')} Ulasan)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Buka: <strong>{destination.operatingHours}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-brand-900 bg-brand-50 border border-brand-200 px-2.5 py-0.5 rounded-md font-medium text-xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-700" />
                    <span>Tiket Resmi Wisatix</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">
                  Deskripsi Destinasi
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {destination.description}
                </p>
              </div>

              {/* Highlights */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">
                  Daya Tarik Utama
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {destination.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-700 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Facilities */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">
                  Fasilitas Wisata
                </h2>
                <div className="flex flex-wrap gap-2">
                  {destination.facilities.map((fac, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200/60"
                    >
                      {fac}
                    </span>
                  ))}
                </div>
              </div>

              {/* Terms & Regulations */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-slate-500" />
                  <span>Syarat & Ketentuan Kunjungan</span>
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-500 list-disc list-inside">
                  {destination.terms.map((term, idx) => (
                    <li key={idx} className="leading-relaxed">{term}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Booking Widget (4 Cols) */}
          <div className="lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-card space-y-5">
              <div>
                <span className="text-[11px] text-slate-400 font-medium block">
                  Harga Tiket Masuk
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-bold text-slate-900">
                    {formatRupiah(unitPrice)}
                  </span>
                  <span className="text-xs text-slate-500"> / orang</span>
                </div>
              </div>

              <hr className="border-slate-100" />

              {isStaff ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-brand-900 text-brand-200 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Akses Petugas Loket</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Anda masuk sebagai petugas/admin. Pemesanan tiket diperuntukkan bagi pengunjung wisata.
                    </p>
                  </div>
                  <Link
                    to="/petugas/validasi"
                    className="w-full py-2.5 rounded-lg bg-brand-800 hover:bg-brand-900 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-subtle cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-brand-200" />
                    <span>Buka Portal Validasi Petugas</span>
                  </Link>
                </div>
              ) : (
                <>
                  {/* Form Input: Tanggal Kunjungan */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-700" />
                      <span>Tanggal Kunjungan</span>
                    </label>
                    <input
                      type="date"
                      value={visitDate}
                      min={getTodayDateString()}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 focus:outline-hidden focus:border-brand-600 focus:ring-1 focus:ring-brand-600 transition-colors"
                    />
                    {visitDate && (
                      <p className="text-[11px] text-brand-800 font-medium">
                        {formatTanggalIndonesia(visitDate)}
                      </p>
                    )}
                  </div>

                  {/* Form Input: Jumlah Tiket */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-brand-700" />
                        <span>Jumlah Tiket</span>
                      </label>
                      <span className="text-[11px] text-slate-400">Maks. 20</span>
                    </div>

                    <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(-1)}
                        disabled={ticketQuantity <= 1}
                        className="w-8 h-8 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-bold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                      >
                        -
                      </button>
                      <span className="text-sm font-bold text-slate-900">
                        {ticketQuantity} <span className="text-xs font-normal text-slate-500">tiket</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(1)}
                        disabled={ticketQuantity >= 20}
                        className="w-8 h-8 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-bold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Price Calculation Summary */}
                  <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal ({ticketQuantity} tiket)</span>
                      <span>{formatRupiah(totalPrice)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Biaya Pemesanan</span>
                      <span className="text-emerald-700 font-medium">Bebas Biaya</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                      <span>Total Biaya</span>
                      <span className="text-base text-slate-900">{formatRupiah(totalPrice)}</span>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* CTA Booking */}
                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-amber-950/20"
                  >
                    <span>Lanjut ke Pemesanan</span>
                    <ChevronRight className="w-4 h-4 text-slate-950" />
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-700" />
                    <span>E-Ticket QR Code Terbit Otomatis</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

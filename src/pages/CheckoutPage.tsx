import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useTickets } from '../hooks/useTickets';
import { AuthContext } from '../context/AuthContext';
import { formatRupiah } from '../utils/currency';
import { formatTanggalIndonesia } from '../utils/date';
import { Order, OrderItem, Destination } from '../types';
import { getDestinationByIdOrSlug } from '../services/destinationService';
import {
  ArrowLeft,
  Calendar,
  Users,
  MapPin,
  User,
  CreditCard,
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  Star,
  Lock,
  ChevronRight
} from 'lucide-react';
export const CheckoutPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { saveOrder } = useTickets();
  const { user, profile } = useContext(AuthContext);

  // Load item from location.state or sessionStorage
  const [bookingItem, setBookingItem] = useState<OrderItem | null>(null);

  // Customer Form State (Autofill dari profil dan auth user jika tersedia)
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [identityNumber, setIdentityNumber] = useState('');
  const [destinationDetails, setDestinationDetails] = useState<Destination | null>(null);

  // Sinkronkan autofill saat profil atau user selesai dimuat
  useEffect(() => {
    if (profile?.full_name && !fullName) {
      setFullName(profile.full_name);
    }
    if (user?.email && !email) {
      setEmail(user.email);
    }
    if (profile?.phone && !phone) {
      setPhone(profile.phone);
    }
  }, [profile, user]);

  // Visitors State (array of names)
  const [visitors, setVisitors] = useState<string[]>([]);
  const [sameAsBooker, setSameAsBooker] = useState(true);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let item: OrderItem | null = location.state as OrderItem;
    if (!item) {
      const stored = sessionStorage.getItem('wisatix_booking_temp');
      if (stored) {
        try {
          item = JSON.parse(stored);
        } catch (e) {
          console.error(e);
        }
      }
    }

    if (!item) {
      navigate('/destinasi');
      return;
    }

    setBookingItem(item);
    // Initialize visitors array
    const initialVisitors = Array.from({ length: item.ticketQuantity }, (_, i) =>
      i === 0 ? '' : ''
    );
    setVisitors(initialVisitors);

    if (item.destinationId) {
      getDestinationByIdOrSlug(item.destinationId).then((dest) => {
        if (dest) setDestinationDetails(dest);
      });
    }
  }, [location.state, navigate]);
  useEffect(() => {
    if (sameAsBooker && fullName && visitors.length > 0) {
      setVisitors((prev) => {
        const next = [...prev];
        next[0] = fullName;
        return next;
      });
    }
  }, [fullName, sameAsBooker]);

  if (!bookingItem) {
    return null;
  }

  const handleVisitorNameChange = (index: number, val: string) => {
    setVisitors((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const validateForm = () => {
    const err: { [key: string]: string } = {};

    if (!fullName.trim()) err.fullName = 'Nama lengkap pemesan wajib diisi.';
    if (!email.trim()) {
      err.email = 'Alamat email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.email = 'Format email tidak valid.';
    }
    if (!phone.trim()) {
      err.phone = 'Nomor WhatsApp / HP wajib diisi.';
    } else if (phone.length < 9) {
      err.phone = 'Nomor HP minimal 9 digit.';
    }

    // Check visitors
    visitors.forEach((name, idx) => {
      if (!name.trim()) {
        err[`visitor_${idx}`] = `Nama pengunjung #${idx + 1} wajib diisi.`;
      }
    });

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    const orderId = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const newOrder: Order = {
      orderId,
      item: bookingItem,
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        identityNumber: identityNumber.trim() || undefined,
      },
      visitors: visitors.map((v) => v.trim()),
      paymentStatus: 'UNPAID',
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await saveOrder(newOrder);
      if (!res.success || !res.order) {
        setSubmitError(res.error || 'Gagal memproses pesanan di database. Silakan coba lagi.');
        setIsSubmitting(false);
        return;
      }
      navigate(`/pembayaran/${res.order.orderId}`, { state: { order: res.order } });
    } catch (err: unknown) {
      console.error(err);
      setSubmitError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses pesanan. Silakan coba lagi.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#e6ecf2]">
      {/* Top Half: Saturated Royal Emerald & Gold Canopy */}
      <div className="relative bg-gradient-to-br from-[#031710] via-[#072a1e] to-[#114537] text-white pt-8 pb-16 sm:pb-20 overflow-hidden border-b-[3px] border-amber-400 shadow-[0_4px_24px_rgba(245,158,11,0.35)]">
        <div className="absolute -top-24 -right-12 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-12 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 relative z-10">
          <div>
            <Link
              to={`/destinasi/${bookingItem.destinationId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Detail Destinasi</span>
            </Link>
          </div>

          {/* Stepper Progress Bar */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 border border-amber-900/15 shadow-card flex items-center justify-between gap-2 overflow-x-auto text-xs font-semibold">
            <div className="flex items-center gap-2 text-emerald-800">
              <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700">✓</span>
              <span>1. Jadwal Masuk</span>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />

            <div className="flex items-center gap-2 text-white bg-gradient-to-r from-brand-900 to-brand-800 px-3 py-1.5 rounded-xl border border-amber-400/40 shadow-xs">
              <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-xs font-black">2</span>
              <span>2. Data Pemesan &amp; Tamu</span>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />

            <div className="flex items-center gap-2 text-slate-400">
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold">3</span>
              <span>3. Pembayaran &amp; E-Ticket</span>
            </div>
          </div>

          {/* Page Title in Canopy */}
          <div className="pt-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
              Formulir Pemesanan Tiket Resmi
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Lengkapi data pemesan dan pengunjung untuk penerbitan e-ticket resmi {bookingItem.destinationName}.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Half: Whitish-Gray Content Area (#e6ecf2) */}
      <div className="bg-[#e6ecf2] pb-24 pt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Input Forms (7 Cols) */}
            <div className="lg:col-span-7 space-y-5">
              {/* Card 1: Data Kontak Pemesan */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-card space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-800 flex items-center justify-center">
                      <User className="w-4 h-4 text-brand-700" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">Data Pemesan (Kontak Utama)</h2>
                      <p className="text-[11px] text-slate-400">E-Ticket resmi dan QR Code akan dikirim ke WhatsApp &amp; Email ini</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded border border-emerald-200">
                    Kontak Terverifikasi
                  </span>
                </div>

                <div className="space-y-3.5">
                  {/* Nama Lengkap */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Nama Lengkap Pemesan <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Nama lengkap sesuai KTP / Paspor"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium ${
                          errors.fullName ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50/50'
                        } focus:outline-hidden focus:bg-white focus:border-brand-600 focus:ring-1 focus:ring-brand-600 text-slate-800 transition-colors`}
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  {/* Email & WhatsApp Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Alamat Email <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          placeholder="nama@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium ${
                            errors.email ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50/50'
                          } focus:outline-hidden focus:bg-white focus:border-brand-600 focus:ring-1 focus:ring-brand-600 text-slate-800 transition-colors`}
                        />
                      </div>
                      {errors.email && (
                        <p className="text-[11px] text-rose-500 mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        No. WhatsApp / HP <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="tel"
                          placeholder="081234567890"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium ${
                            errors.phone ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50/50'
                          } focus:outline-hidden focus:bg-white focus:border-brand-600 focus:ring-1 focus:ring-brand-600 text-slate-800 transition-colors`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-[11px] text-rose-500 mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* KTP / Identitas */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Nomor Identitas (NIK / Paspor)
                      </label>
                      <span className="text-[11px] text-slate-400">Opsional untuk verifikasi loket</span>
                    </div>
                    <div className="relative">
                      <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="16 digit NIK KTP atau nomor paspor"
                        value={identityNumber}
                        onChange={(e) => setIdentityNumber(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm font-medium focus:outline-hidden focus:bg-white focus:border-brand-600 focus:ring-1 focus:ring-brand-600 text-slate-800 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900 flex items-center gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>E-Ticket QR Code resmi otomatis terbit seketika setelah pembayaran.</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Data Pengunjung */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-card space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                      <Users className="w-4 h-4 text-slate-700" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">Daftar Pengunjung Masuk</h2>
                      <p className="text-[11px] text-slate-400">Total {bookingItem.ticketQuantity} orang pemegang tiket resmi</p>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                    <input
                      type="checkbox"
                      checked={sameAsBooker}
                      onChange={(e) => {
                        setSameAsBooker(e.target.checked);
                        if (e.target.checked && fullName) {
                          handleVisitorNameChange(0, fullName);
                        }
                      }}
                      className="rounded border-slate-300 text-brand-700 focus:ring-brand-600 cursor-pointer"
                    />
                    <span>Sama dengan pemesan</span>
                  </label>
                </div>

                <div className="space-y-3">
                  {visitors.map((visitorName, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <span>Pengunjung #{idx + 1}</span>
                          {idx === 0 && (
                            <span className="text-[10px] text-brand-900 bg-brand-50 border border-brand-200 px-1.5 py-0.2 rounded font-semibold">
                              Ketua Rombongan
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded font-mono">
                          Tiket #{idx + 1}
                        </span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder={`Nama lengkap pengunjung #${idx + 1}`}
                          value={visitorName}
                          onChange={(e) => handleVisitorNameChange(idx, e.target.value)}
                          className={`w-full pl-9 pr-3 py-2 rounded-lg bg-white border text-xs sm:text-sm font-medium ${
                            errors[`visitor_${idx}`] ? 'border-rose-400 bg-rose-50/50' : 'border-slate-200'
                          } focus:outline-hidden focus:border-brand-600 focus:ring-1 focus:ring-brand-600 text-slate-800 transition-colors`}
                        />
                      </div>
                      {errors[`visitor_${idx}`] && (
                        <p className="text-[11px] text-rose-500">{errors[`visitor_${idx}`]}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Destination Spotlight & Order Summary (5 Cols) */}
            <div className="lg:col-span-5 sticky top-20 space-y-4">
              <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-card space-y-4">
                {/* Widescreen Destination Image Banner */}
                <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                  <img
                    src={destinationDetails?.images?.[0] || destinationDetails?.thumbnail || bookingItem.destinationThumbnail}
                    alt={bookingItem.destinationName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                  {/* Badges on Image */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-white/95 text-slate-900 shadow-xs">
                      {destinationDetails?.category || 'Wisata Nusantara'}
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[11px] font-bold backdrop-blur-xs border border-white/10">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span>{destinationDetails?.rating?.toFixed(1) || '4.9'}</span>
                      <span className="text-slate-400 font-normal">
                        ({destinationDetails?.reviewCount ? `${(destinationDetails.reviewCount / 1000).toFixed(1)}k` : 'Ulasan'})
                      </span>
                    </span>
                  </div>

                  {/* Destination Info Overlay Bottom */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="flex items-center gap-1 text-[11px] text-brand-300">
                      <MapPin className="w-3 h-3 text-brand-400 shrink-0" />
                      <span className="truncate">{bookingItem.destinationLocation}</span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5 truncate">
                      {bookingItem.destinationName}
                    </h3>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-5 pt-0 space-y-4">
                  {/* Operating Hours & Guarantee Strip */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>Jam Buka: <strong className="text-slate-900">{destinationDetails?.operatingHours || '08.00 - 17.00 WIB'}</strong></span>
                    </div>
                    <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-200">
                      Resmi Wisatix
                    </span>
                  </div>

                  {/* Inclusions Checklist */}
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Tiket masuk resmi ber-QR Code jalur cepat</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Termasuk asuransi wisatawan kawasan</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Langsung scan di ponsel tanpa perlu cetak fisik</span>
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  {/* Schedule & Quantity Summary */}
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 text-slate-600">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Calendar className="w-3.5 h-3.5 text-brand-700" />
                        Tanggal Masuk:
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatTanggalIndonesia(bookingItem.visitDate, false)}
                      </span>
                    </div>

                    <div className="flex justify-between py-1 text-slate-600">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Users className="w-3.5 h-3.5 text-brand-700" />
                        Jumlah Tiket:
                      </span>
                      <span className="font-semibold text-slate-900">
                        {bookingItem.ticketQuantity} Orang Pengunjung
                      </span>
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  {/* Price Calculation Summary */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal Tiket ({bookingItem.ticketQuantity}x)</span>
                      <span className="font-semibold text-slate-900">
                        {formatRupiah(bookingItem.totalPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Biaya Pemesanan</span>
                      <span className="text-emerald-700 font-bold">Bebas Biaya (Rp 0)</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Asuransi Wisata</span>
                      <span className="text-slate-700 font-medium">Termasuk</span>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">Total Pembayaran</span>
                        <span className="text-[10px] text-slate-400">Termasuk pajak &amp; tiket resmi</span>
                      </div>
                      <span className="text-xl font-extrabold text-slate-900">
                        {formatRupiah(bookingItem.totalPrice)}
                      </span>
                    </div>
                  </div>

                  {submitError && (
                    <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-200 font-medium">
                      {submitError}
                    </p>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 disabled:opacity-60 text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-amber-950/20"
                  >
                    <CreditCard className="w-4 h-4 text-brand-200" />
                    <span>{isSubmitting ? 'Memproses Pesanan...' : 'Lanjut ke Pembayaran'}</span>
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Data terenkripsi dan terhubung ke loket resmi</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};

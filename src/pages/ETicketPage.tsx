import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useTickets } from '../hooks/useTickets';
import { Ticket, Destination } from '../types';
import { getDestinationByIdOrSlug } from '../services/destinationService';
import { StatusBadge } from '../components/common/StatusBadge';
import { BrandLogo } from '../components/common/BrandLogo';
import { formatTanggalIndonesia, formatTanggalWaktu } from '../utils/date';
import { formatRupiah } from '../utils/currency';
import { AuthContext } from '../context/AuthContext';
import {
  Printer,
  Copy,
  Check,
  ShieldCheck,
  Calendar,
  Users,
  MapPin,
  AlertCircle,
  Clock,
  ArrowRight,
  Home,
  Compass,
  CheckCircle2
} from 'lucide-react';

export const ETicketPage: React.FC = () => {
  const { ticketCode } = useParams<{ ticketCode: string }>();
  const { getTicketByCodeAsync } = useTickets();
  const { user, isStaff } = useContext(AuthContext);
  const [copiedCode, setCopiedCode] = useState(false);
  const [ticket, setTicket] = useState<Ticket | undefined>(undefined);
  const [destinationDetails, setDestinationDetails] = useState<Destination | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    if (ticketCode) {
      setLoading(true);
      getTicketByCodeAsync(ticketCode)
        .then((liveTicket) => {
          if (!isMounted) return;
          setTicket(liveTicket || undefined);
          setLoading(false);
        })
        .catch(() => {
          if (!isMounted) return;
          setTicket(undefined);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [ticketCode, getTicketByCodeAsync]);

  useEffect(() => {
    const destKey = ticket?.destinationName || ticket?.destinationId;
    if (destKey) {
      getDestinationByIdOrSlug(destKey).then((dest) => {
        if (dest) setDestinationDetails(dest);
      });
    }
  }, [ticket?.destinationId, ticket?.destinationName]);

  // Periksa kepemilikan tiket demi privasi & keamanan pengunjung (Hook dipanggil di level atas)
  const isOwner = useMemo(() => {
    if (!ticket) return false;
    if (isStaff) return true; // Petugas & Admin berhak melihat seluruh tiket untuk verifikasi gerbang
    if (!user) return false;

    const cleanUserId = user.id;
    const cleanUserEmail = (user.email || '').trim().toLowerCase();
    const ticketEmail = (ticket.customerEmail || '').trim().toLowerCase();

    const matchesId = Boolean(ticket.userId && ticket.userId === cleanUserId);
    const matchesEmail = Boolean(ticketEmail && ticketEmail === cleanUserEmail);
    return matchesId || matchesEmail;
  }, [ticket, user, isStaff]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-3 border-slate-200 border-t-brand-800 rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-medium">Memuat data e-ticket...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">E-Ticket Tidak Ditemukan</h2>
        <p className="text-xs text-slate-500 max-w-sm mb-6">
          Kode tiket <span className="font-mono font-bold text-slate-700">{ticketCode}</span> tidak terdaftar di database sistem.
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }
  if (!isOwner && !isStaff) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Tiket Milik Pengguna Lain</h2>
        <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
          Kode tiket <span className="font-mono font-bold text-slate-700">{ticketCode}</span> ini terdaftar atas akun pengguna lain. Anda hanya dapat mengakses tiket resmi yang dipesan melalui akun Anda.
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-brand-800 text-white font-bold text-xs hover:bg-brand-900 transition-colors shadow-subtle"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(ticket.ticketCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#e6ecf2] py-8 sm:py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header Notification (Non-Printable) */}
        <div className="no-print bg-gradient-to-r from-[#061d16] via-[#0d3429] to-[#08221b] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-amber-400/30 shadow-subtle">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-800 flex items-center justify-center shrink-0 text-white">
              <Check className="w-4 h-4 text-emerald-200" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">E-Ticket Resmi Telah Terbit</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Tunjukkan QR Code berikut kepada petugas di pintu masuk gerbang destinasi.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-stretch sm:self-auto justify-end">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-white text-slate-800 text-xs font-semibold hover:bg-slate-100 transition-colors flex items-center gap-1.5 cursor-pointer shadow-subtle"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>Cetak Tiket</span>
            </button>

            {isStaff ? (
              <Link
                to={`/petugas/validasi?code=${ticket.ticketCode}`}
                className="px-3 py-1.5 rounded-lg bg-[#194235] hover:bg-[#205342] text-brand-200 text-xs font-medium transition-colors flex items-center gap-1.5 border border-[#265e4d]"
                title="Uji coba validasi tiket ini di portal petugas"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-brand-300" />
                <span>Validasi Loket</span>
              </Link>
            ) : (
              <Link
                to="/"
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 shadow-subtle"
              >
                <Home className="w-3.5 h-3.5 text-slate-950" />
                <span>Ke Beranda</span>
              </Link>
            )}
          </div>
        </div>

        {/* OFFICIAL E-TICKET (AUTHENTIC BOARDING PASS) */}
        <div className="bg-white rounded-2xl overflow-hidden border-2 border-amber-400/40 shadow-ticket relative">
          {/* Gilded Top Pass Accent Line */}
          <div className="h-[3px] bg-gradient-to-r from-emerald-700 via-amber-400 to-emerald-700 w-full" />
          {/* Panoramic Destination Header Frame */}
          <div className="relative aspect-[16/7] bg-slate-900 overflow-hidden">
            <img
              src={ticket.destinationThumbnail || destinationDetails?.images?.[0] || destinationDetails?.thumbnail}
              alt={ticket.destinationName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/20" />

            {/* Badges on Header */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BrandLogo size="sm" variant="dark" showTagline={false} showBadge={true} />
              </div>
              <StatusBadge status={ticket.status} size="sm" />
            </div>

            {/* Title Overlay on Photo */}
            <div className="absolute bottom-3 left-3 right-3 text-white">
              <div className="flex items-center gap-1 text-[11px] text-brand-300">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span className="truncate">{ticket.destinationLocation}</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white mt-0.5 truncate">
                {ticket.destinationName}
              </h1>
            </div>
          </div>

          {/* Ticket Body: Main Pass Information */}
          <div className="p-5 sm:p-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Left Details: Schedule & Operating Info */}
              <div className="sm:col-span-7 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] text-slate-400 font-semibold block flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      Tanggal Masuk
                    </span>
                    <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                      {formatTanggalIndonesia(ticket.visitDate, false)}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] text-slate-400 font-semibold block flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-500" />
                      Kapasitas Masuk
                    </span>
                    <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                      {ticket.ticketQuantity} Orang Pengunjung
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Jam Buka: <strong className="text-slate-900">{destinationDetails?.operatingHours || '08.00 - 17.00 WIB'}</strong></span>
                  </div>
                  <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-200">
                    Pintu Masuk Utama
                  </span>
                </div>
              </div>

              {/* QR Code Presentation Box */}
              <div className="sm:col-span-5 flex flex-col items-center justify-center p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="p-2.5 bg-white rounded-lg border border-slate-200 shadow-xs">
                  <QRCodeSVG
                    value={ticket.ticketCode}
                    size={125}
                    level="H"
                    includeMargin={false}
                  />
                </div>
                <div className="mt-2 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">KODE TIKET RESMI</span>
                  <div className="flex items-center gap-1 justify-center mt-0.5">
                    <span className="font-mono text-xs font-bold text-slate-900 tracking-wider">
                      {ticket.ticketCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
                      title="Salin Kode Tiket"
                    >
                      {copiedCode ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Perforated Divider with Scalloped Notches */}
            <div className="relative flex items-center justify-between -mx-5 sm:-mx-7 my-2">
              <div className="ticket-notch-left" />
              <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-3" />
              <div className="ticket-notch-right" />
            </div>

            {/* Booker Info & Visitor Manifest */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              {/* Booker Info */}
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-800 text-xs">
                  Data Pemesan &amp; Pembayaran
                </h4>
                <div className="space-y-1.5 text-slate-600">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-400">Nama Pemesan:</span>
                    <span className="font-semibold text-slate-800">{ticket.customerName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-400">Email:</span>
                    <span className="text-slate-700 truncate max-w-[150px]">{ticket.customerEmail}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-400">WhatsApp:</span>
                    <span className="text-slate-700">{ticket.customerPhone}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-400">Metode Bayar:</span>
                    <span className="font-semibold text-brand-900">{ticket.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-400">Total Biaya:</span>
                    <span className="font-bold text-emerald-800">{formatRupiah(ticket.totalPrice)} (LUNAS)</span>
                  </div>
                </div>
              </div>

              {/* Visitor List Manifest */}
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-800 text-xs">
                  Daftar Pengunjung Masuk ({ticket.visitors?.length || 1})
                </h4>
                <div className="space-y-1">
                  {ticket.visitors && ticket.visitors.length > 0 ? (
                    ticket.visitors.map((visitor: string, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-1.5 rounded-md bg-slate-50 border border-slate-100 text-[11px]"
                      >
                        <span className="font-medium text-slate-800">
                          {idx + 1}. {visitor}
                        </span>
                        <span className="text-[10px] text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                          Terdaftar ✓
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 italic text-xs">Sesuai nama pemesan</p>
                  )}
                </div>
              </div>
            </div>

            {/* Check-in timestamp if already used */}
            {ticket.status === 'SUDAH DIGUNAKAN' && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs space-y-0.5">
                  <p className="font-semibold">Tiket telah divalidasi dan digunakan untuk masuk.</p>
                  <p className="text-amber-800 text-[11px]">
                    Waktu Check-in: <strong>{ticket.usedAt ? formatTanggalWaktu(ticket.usedAt) : '-'}</strong>
                  </p>
                  {ticket.validatedBy && (
                    <p className="text-amber-800 text-[11px]">Petugas Loket: <strong>{ticket.validatedBy}</strong></p>
                  )}
                </div>
              </div>
            )}

            {/* Footer Ticket Terms */}
            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 space-y-0.5">
              <p>• Tunjukkan barcode/QR Code ini langsung ke pemindai loket gerbang masuk wisata.</p>
              <p>• QR Code hanya dapat dipindai sebanyak 1 (satu) kali sesuai kuota rombongan.</p>
              <p>• Diterbitkan pada {formatTanggalWaktu(ticket.createdAt)}.</p>
            </div>
          </div>
        </div>

        {/* BOTTOM NEXT STEPS SECTION (NON-PRINTABLE) */}
        {!isStaff ? (
          <div className="no-print bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Liburan Anda Telah Siap!
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  E-Ticket tersimpan aman di akun Anda. Selamat berwisata di {ticket.destinationName}!
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-semibold text-slate-800">💡 Tips Kunjungan Cepat:</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Simpan tangkapan layar (screenshot) QR code tiket ini di galeri ponsel Anda agar siap dipindai di pintu gerbang meskipun sinyal internet lemah di lokasi wisata.
              </p>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100">
              <Link
                to="/destinasi"
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Compass className="w-4 h-4 text-slate-600" />
                <span>Jelajahi Wisata Lainnya</span>
              </Link>

              <Link
                to="/"
                className="px-6 py-2.5 rounded-xl bg-brand-800 hover:bg-brand-900 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-subtle cursor-pointer"
              >
                <Home className="w-4 h-4 text-brand-200" />
                <span>Kembali ke Beranda</span>
                <ArrowRight className="w-4 h-4 text-brand-200" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="no-print bg-white rounded-xl p-4 border border-slate-200 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-900 block">Uji Coba Validasi Loket</span>
              Gunakan Portal Validasi Petugas untuk mensimulasikan pemindaian tiket ini di pintu gerbang.
            </div>

            <Link
              to={`/petugas/validasi?code=${ticket.ticketCode}`}
              className="px-4 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shrink-0"
            >
              <span>Buka Scanner Petugas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

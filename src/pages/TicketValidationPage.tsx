import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useTickets } from '../hooks/useTickets';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatTanggalIndonesia, formatTanggalWaktu } from '../utils/date';
import { Ticket, TicketStatus } from '../types';
import { AuthContext } from '../context/AuthContext';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  MapPin,
  History,
  Ticket as TicketIcon,
  Users,
  Copy,
  Check,
  ArrowRight,
  Loader2,
  BrainCircuit,
} from 'lucide-react';
export const TicketValidationPage: React.FC = () => {
  const { user, profile, isStaff, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Role guard tambahan di tingkat komponen
  useEffect(() => {
    if (!authLoading && !isStaff) {
      navigate('/', { replace: true });
    }
  }, [authLoading, isStaff, navigate]);

  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const {
    tickets,
    validationHistory,
    inspectTicket,
    checkInTicket,
    rejectTicket,
  } = useTickets();

  const [inputCode, setInputCode] = useState<string>(initialCode);
  const staffName = profile?.full_name?.trim() || user?.email || 'Petugas Loket';

  // State Antrean Tiket Masuk
  const [queueTab, setQueueTab] = useState<'VALID' | 'ALL' | 'USED'>('VALID');
  const [queueSearch, setQueueSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [inspectionResult, setInspectionResult] = useState<{
    found: boolean;
    status: TicketStatus;
    ticket?: Ticket;
    message: string;
  } | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string>('');
  const [actionErrorMsg, setActionErrorMsg] = useState<string>('');
  // Metric Counters
  const validTicketsCount = tickets.filter((t) => t.status === 'VALID').length;
  const usedTicketsCount = tickets.filter((t) => t.status === 'SUDAH DIGUNAKAN').length;
  const totalVisitorsCheckedIn = validationHistory.reduce((sum, h) => sum + (h.ticketQuantity || 1), 0);

  // Filter tiket dalam antrean
  const filteredQueueTickets = tickets.filter((t) => {
    if (queueTab === 'VALID' && t.status !== 'VALID') return false;
    if (queueTab === 'USED' && t.status !== 'SUDAH DIGUNAKAN') return false;

    if (queueSearch.trim()) {
      const q = queueSearch.trim().toLowerCase();
      const codeMatch = t.ticketCode.toLowerCase().includes(q);
      const nameMatch = t.destinationName.toLowerCase().includes(q);
      const custMatch = t.customerName.toLowerCase().includes(q);
      return codeMatch || nameMatch || custMatch;
    }
    return true;
  });

  const handleSelectFromQueue = (ticket: Ticket) => {
    setInputCode(ticket.ticketCode);
    handleInspect(ticket.ticketCode);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleDirectCheckIn = async (ticket: Ticket) => {
    if (ticket.status !== 'VALID') return;
    setIsCheckingIn(true);
    setActionSuccessMsg('');
    setActionErrorMsg('');
    try {
      const res = await checkInTicket(ticket.ticketCode, staffName);
      if (res.success && res.ticket) {
        setActionSuccessMsg(`Berhasil! Tiket ${ticket.ticketCode} (${ticket.customerName} - ${ticket.ticketQuantity} orang) berhasil dicheck-in masuk.`);
      } else {
        setActionErrorMsg(res.message || 'Gagal memproses validasi tiket.');
      }
    } finally {
      setIsCheckingIn(false);
    }
  };
  const handleDirectReject = async (ticket: Ticket) => {
    if (ticket.status !== 'VALID') return;
    const confirmReject = window.confirm(
      `Konfirmasi Penolakan Tiket Antrean:\n\nKode Tiket: ${ticket.ticketCode}\nPengunjung: ${ticket.customerName}\n\nApakah Anda yakin ingin MENOLAK / MENGHANGUSKAN tiket ini (misal: sudah lewat batas 24 jam / kedaluwarsa)?\n\nSetelah ditolak, status tiket akan berubah menjadi TIDAK VALID dan hak akses gerbang serta fitur Buka QR di beranda pengguna otomatis dicabut.`
    );
    if (!confirmReject) return;

    setIsRejecting(true);
    setActionSuccessMsg('');
    setActionErrorMsg('');
    try {
      const res = await rejectTicket(
        ticket.ticketCode,
        'Tiket hangus lewat batas waktu kunjungan (>24 jam) / Ditolak petugas',
        staffName
      );
      if (res.success && res.ticket) {
        setActionSuccessMsg(`Tiket ${ticket.ticketCode} (${ticket.customerName}) berhasil DITOLAK / DIHANGUSKAN.`);
      } else {
        setActionErrorMsg(res.message || 'Gagal memproses penolakan tiket.');
      }
    } finally {
      setIsRejecting(false);
    }
  };


  const handleCopyCode = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    }
  };

  // Auto-search if code is present in query param on load
  useEffect(() => {
    if (initialCode) {
      handleInspect(initialCode);
    }
  }, [initialCode]);

  const handleInspect = async (codeToSearch?: string) => {
    const code = (codeToSearch || inputCode).trim().toUpperCase();
    if (!code) return;

    setActionSuccessMsg('');
    setActionErrorMsg('');
    setIsInspecting(true);
    try {
      const result = await inspectTicket(code);
      setInspectionResult(result);
      setHasSearched(true);
    } finally {
      setIsInspecting(false);
    }
  };

  const handleCheckIn = async () => {
    if (!inspectionResult || !inspectionResult.ticket) return;

    setIsCheckingIn(true);
    setActionSuccessMsg('');
    setActionErrorMsg('');
    try {
      const res = await checkInTicket(inspectionResult.ticket.ticketCode, staffName);
      if (res.success && res.ticket) {
        setActionSuccessMsg('Berhasil! Tiket resmi telah digunakan dan status telah diperbarui di database Supabase.');
        // Update local inspection result view
        setInspectionResult({
          found: true,
          status: 'SUDAH DIGUNAKAN',
          ticket: res.ticket,
          message: 'Tiket telah berhasil dicheck-in dan tidak dapat digunakan lagi.'
        });
      } else {
        setActionErrorMsg(res.message || 'Gagal memproses validasi tiket di database.');
      }
    } finally {
      setIsCheckingIn(false);
    }
  };
  const handleReject = async () => {
    if (!inspectionResult || !inspectionResult.ticket) return;

    const confirmReject = window.confirm(
      `Konfirmasi Penolakan Tiket:\n\nKode Tiket: ${inspectionResult.ticket.ticketCode}\nPengunjung: ${inspectionResult.ticket.customerName}\n\nApakah Anda yakin ingin MENOLAK / MENGHANGUSKAN tiket ini (misal: lewat batas tanggal kunjungan dalam 24 jam / kedaluwarsa)?\n\nSetelah ditolak, status tiket akan menjadi TIDAK VALID dan akses Buka QR di beranda pengunjung otomatis dicabut.`
    );
    if (!confirmReject) return;

    setIsRejecting(true);
    setActionSuccessMsg('');
    setActionErrorMsg('');
    try {
      const res = await rejectTicket(
        inspectionResult.ticket.ticketCode,
        'Tiket hangus lewat batas waktu kunjungan (>24 jam) / Ditolak petugas',
        staffName
      );
      if (res.success && res.ticket) {
        setActionSuccessMsg(`Tiket ${inspectionResult.ticket.ticketCode} (${inspectionResult.ticket.customerName}) berhasil DITOLAK / DIHANGUSKAN. Status tiket kini TIDAK VALID.`);
        setInspectionResult({
          found: true,
          status: 'TIDAK VALID',
          ticket: res.ticket,
          message: 'Tiket ini telah DITOLAK / HANGUS oleh petugas loket dan tidak dapat digunakan lagi.',
        });
      } else {
        setActionErrorMsg(res.message || 'Gagal memproses penolakan tiket.');
      }
    } finally {
      setIsRejecting(false);
    }
  };


  const handleClear = () => {
    setInputCode('');
    setInspectionResult(null);
    setHasSearched(false);
    setActionSuccessMsg('');
    setActionErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#e6ecf2]">
      {/* Top Half: Saturated Royal Emerald & Gold Canopy */}
      <div className="relative bg-gradient-to-br from-[#031710] via-[#072a1e] to-[#114537] text-white pt-8 pb-16 sm:pb-20 overflow-hidden border-b-[3px] border-amber-400 shadow-[0_4px_24px_rgba(245,158,11,0.35)]">
        <div className="absolute -top-24 -right-12 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-12 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 relative z-10">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/15 shadow-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold font-display text-white">
                    Portal Validasi Petugas Loket
                  </h1>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Sesi Aktif
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Verifikasi kode e-ticket dan validasi pintu masuk pengunjung resmi
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs">
              <Link
                to="/petugas/analitik"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold shadow-sm transition-all cursor-pointer"
                title="Buka Laboratorium Machine Learning FSD"
              >
                <BrainCircuit className="w-3.5 h-3.5 text-slate-950" />
                <span>Analitik Prediksi ML</span>
              </Link>

              <span className="px-2.5 py-1.5 rounded-lg border border-amber-400/30 font-semibold text-amber-200 bg-emerald-950/60">
                {staffName}
              </span>
            </div>
          </div>

          {/* Live Metrics Summary Cards in Canopy */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-900/15 shadow-card flex items-center justify-between text-slate-800">
              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">
                  Antrean Siap Masuk
                </span>
                <span className="text-2xl font-black font-display text-slate-900 mt-0.5 block">
                  {validTicketsCount} <span className="text-xs font-normal text-slate-500">tiket</span>
                </span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <TicketIcon className="w-5 h-5 text-emerald-700" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-900/15 shadow-card flex items-center justify-between text-slate-800">
              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">
                  Tiket Sudah Dipakai
                </span>
                <span className="text-2xl font-black font-display text-slate-900 mt-0.5 block">
                  {usedTicketsCount} <span className="text-xs font-normal text-slate-500">tiket</span>
                </span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5 text-amber-700" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-900/15 shadow-card flex items-center justify-between text-slate-800">
              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">
                  Total Pengunjung Masuk
                </span>
                <span className="text-2xl font-black font-display text-slate-900 mt-0.5 block">
                  {totalVisitorsCheckedIn} <span className="text-xs font-normal text-slate-500">orang</span>
                </span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                <Users className="w-5 h-5 text-slate-700" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Half: Whitish-Gray Content Area (#e6ecf2) */}
      <div className="bg-[#e6ecf2] pb-24 pt-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">

        {/* Input & Search Section */}
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-subtle space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Masukkan Kode Tiket Pengunjung
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleInspect();
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Contoh: WTX-2410-8812"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono uppercase tracking-wider font-semibold text-slate-900 placeholder:normal-case placeholder:font-normal placeholder:tracking-normal focus:outline-hidden focus:border-brand-600 focus:ring-1 focus:ring-brand-600 transition-colors"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isInspecting}
                  className="px-5 py-2.5 rounded-lg bg-brand-800 hover:bg-brand-900 disabled:opacity-60 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-subtle"
                >
                  <ShieldCheck className="w-4 h-4 text-brand-200" />
                  <span>{isInspecting ? 'Memeriksa...' : 'Periksa Tiket'}</span>
                </button>

                {hasSearched && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-3.5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition-colors cursor-pointer"
                    title="Reset Pencarian"
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Action Success Alert */}
        {actionSuccessMsg && (
          <div className="p-3.5 rounded-lg bg-emerald-800 text-white flex items-center gap-2.5 text-xs font-semibold shadow-subtle">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-200" />
            <p>{actionSuccessMsg}</p>
          </div>
        )}

        {/* Action Error Alert */}
        {actionErrorMsg && (
          <div className="p-3.5 rounded-lg bg-rose-700 text-white flex items-center gap-2.5 text-xs font-semibold shadow-subtle">
            <XCircle className="w-4 h-4 shrink-0 text-rose-200" />
            <p>{actionErrorMsg}</p>
          </div>
        )}
        {/* INSPECTION RESULTS DISPLAY */}
        {hasSearched && inspectionResult && (
          <div className="space-y-6">
            {/* 1. STATUS: VALID */}
            {inspectionResult.status === 'VALID' && inspectionResult.ticket && (
              <div className="bg-white rounded-xl overflow-hidden border border-emerald-300 shadow-card">
                {/* Result Header */}
                <div className="bg-[#112d24] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1b4336]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold">
                      <CheckCircle2 className="w-5 h-5 text-emerald-200" />
                    </div>
                    <div>
                      <span className="text-base font-bold text-white">Tiket Terverifikasi Valid</span>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Tiket sah terdaftar di sistem WisaTix dan belum pernah digunakan.
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-slate-400 block font-medium">KODE TIKET</span>
                    <span className="font-mono text-base font-bold text-white">
                      {inspectionResult.ticket.ticketCode}
                    </span>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-5 sm:p-6 space-y-5">
                  {/* Top Destination Summary */}
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                        Destinasi Kunjungan
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">
                        {inspectionResult.ticket.destinationName}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                        <span>{inspectionResult.ticket.destinationLocation}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <div className="p-2 rounded-md bg-white border border-slate-200 text-center min-w-[110px]">
                        <span className="text-slate-400 block text-[10px]">Tanggal Tiket</span>
                        <span className="text-slate-800 font-semibold">
                          {formatTanggalIndonesia(inspectionResult.ticket.visitDate, false)}
                        </span>
                      </div>
                      <div className="p-2 rounded-md bg-white border border-slate-200 text-center min-w-[90px]">
                        <span className="text-slate-400 block text-[10px]">Jumlah</span>
                        <span className="text-brand-900 font-bold">
                          {inspectionResult.ticket.ticketQuantity} Orang
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Customer & Visitors Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-slate-800">
                        Identitas Pemesan
                      </h4>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Nama:</span>
                          <span className="font-semibold text-slate-900">{inspectionResult.ticket.customerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">WhatsApp:</span>
                          <span className="text-slate-800">{inspectionResult.ticket.customerPhone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Email:</span>
                          <span className="text-slate-800 truncate max-w-[180px]">{inspectionResult.ticket.customerEmail}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-semibold text-slate-800">
                        Daftar Pengunjung ({inspectionResult.ticket.visitors.length})
                      </h4>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                        {inspectionResult.ticket.visitors.map((v, i) => (
                          <div key={i} className="flex justify-between items-center text-slate-800 text-[11px]">
                            <span>{i + 1}. {v}</span>
                            <span className="text-[10px] text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                              Valid
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ACTION VALIDATION BUTTONS (CHECK-IN ATAU TOLAK TIKET) */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 font-medium">
                      Konfirmasi kedatangan pengunjung di pintu gerbang atau tolak tiket jika lewat tanggal / kedaluwarsa.
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                      {/* Tombol Tolak / Hanguskan Tiket */}
                      <button
                        type="button"
                        disabled={isCheckingIn || isRejecting}
                        onClick={handleReject}
                        className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs hover:shadow-xs"
                        title="Tolak tiket jika lewat tanggal kunjungan (>24 jam) atau kedaluwarsa"
                      >
                        {isRejecting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                            <span>Memproses Penolakan...</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-rose-600" />
                            <span>Tolak Tiket (Hangus)</span>
                          </>
                        )}
                      </button>

                      {/* Tombol Check-In / Terima Tiket */}
                      <button
                        type="button"
                        disabled={isCheckingIn || isRejecting}
                        onClick={handleCheckIn}
                        className="px-6 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-800 disabled:opacity-50 text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-subtle hover:shadow-md"
                      >
                        {isCheckingIn ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                            <span>Memproses Validasi...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                            <span>Check-in Pengunjung (Gunakan Tiket)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. STATUS: SUDAH DIGUNAKAN */}
            {inspectionResult.status === 'SUDAH DIGUNAKAN' && inspectionResult.ticket && (
              <div className="bg-white rounded-xl overflow-hidden border border-amber-300 shadow-card">
                <div className="bg-amber-800 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-900 text-amber-200 flex items-center justify-center font-bold">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-white">Tiket Sudah Pernah Digunakan</h3>
                      <p className="text-xs text-amber-100">
                        Tiket ini telah melalui proses check-in dan tidak dapat digunakan lagi.
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-amber-200 block font-medium">KODE TIKET</span>
                    <span className="font-mono text-sm sm:text-base font-bold text-white">
                      {inspectionResult.ticket.ticketCode}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <span>Riwayat Pemakaian Tiket:</span>
                    </div>
                    <p>
                      Waktu Check-in: <strong>{inspectionResult.ticket.usedAt ? formatTanggalWaktu(inspectionResult.ticket.usedAt) : 'Sebelumnya'}</strong>
                    </p>
                    {inspectionResult.ticket.validatedBy && (
                      <p>Divalidasi oleh: <strong>{inspectionResult.ticket.validatedBy}</strong></p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Destinasi:</span>
                      <span className="font-semibold text-slate-800">{inspectionResult.ticket.destinationName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Pemesan:</span>
                      <span className="font-semibold text-slate-800">{inspectionResult.ticket.customerName} ({inspectionResult.ticket.ticketQuantity} org)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. STATUS: TIDAK VALID / DITOLAK */}
            {inspectionResult.status === 'TIDAK VALID' && (
              <div className="bg-white rounded-xl overflow-hidden border border-rose-300 shadow-card">
                <div className="bg-rose-800 text-white p-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-900 text-rose-200 flex items-center justify-center font-bold">
                      <XCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold">Tiket Ditolak / Tidak Valid</h3>
                      <p className="text-xs text-rose-100">
                        {inspectionResult.ticket
                          ? 'Tiket ini telah ditolak/hangus oleh petugas loket dan tidak dapat digunakan lagi.'
                          : `Kode tiket ${inputCode} tidak terdaftar di sistem database.`}
                      </p>
                    </div>
                  </div>

                  {inspectionResult.ticket && (
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-rose-200 block font-medium">KODE TIKET</span>
                      <span className="font-mono text-sm sm:text-base font-bold text-white">
                        {inspectionResult.ticket.ticketCode}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  {inspectionResult.ticket ? (
                    <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 space-y-1 text-xs">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <AlertTriangle className="w-4 h-4 text-rose-700" />
                        <span>Keterangan Penolakan Tiket:</span>
                      </div>
                      <p>
                        Status: <strong className="text-rose-700">TIDAK VALID / HANGUS</strong>
                      </p>
                      <p>
                        Waktu Penolakan: <strong>{inspectionResult.ticket.usedAt ? formatTanggalWaktu(inspectionResult.ticket.usedAt) : 'Hari ini'}</strong>
                      </p>
                      {inspectionResult.ticket.validatedBy && (
                        <p>Diproses oleh: <strong>{inspectionResult.ticket.validatedBy}</strong></p>
                      )}
                      <p className="text-rose-600 font-medium pt-1 border-t border-rose-200/80">
                        Akses QR tiket di halaman beranda akun pemesan ({inspectionResult.ticket.customerName}) telah dinonaktifkan secara otomatis.
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Sistem tidak menemukan data reservasi untuk kode tiket tersebut. Mohon pastikan pengunjung memperlihatkan tiket resmi dari WisaTix.
                    </p>
                  )}
                  <div>
                    <button
                      onClick={handleClear}
                      className="px-4 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 cursor-pointer transition-colors"
                    >
                      Periksa Tiket Lain
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ANTREAN TIKET MASUK PENGUNJUNG (LIVE QUEUE) */}
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-subtle space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <TicketIcon className="w-4 h-4 text-brand-700" />
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Antrean Tiket Masuk Pengunjung
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{validTicketsCount} Siap Validasi</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar pesanan tiket resmi dari pengguna yang menunggu verifikasi di pintu masuk
              </p>
            </div>

            {/* Queue Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setQueueTab('VALID')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  queueTab === 'VALID'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Menunggu ({validTicketsCount})
              </button>
              <button
                type="button"
                onClick={() => setQueueTab('USED')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  queueTab === 'USED'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sudah Masuk ({usedTicketsCount})
              </button>
              <button
                type="button"
                onClick={() => setQueueTab('ALL')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  queueTab === 'ALL'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua ({tickets.length})
              </button>
            </div>
          </div>

          {/* Quick Search in Queue */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari dalam antrean (kode tiket, nama pemesan, atau destinasi)..."
              value={queueSearch}
              onChange={(e) => setQueueSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-brand-600 focus:ring-1 focus:ring-brand-600 text-slate-800 placeholder:text-slate-400"
            />
          </div>

          {/* Queue List of Tickets */}
          {filteredQueueTickets.length > 0 ? (
            <div className="space-y-2.5">
              {filteredQueueTickets.map((ticketItem) => {
                const isValid = ticketItem.status === 'VALID';
                return (
                  <div
                    key={ticketItem.ticketCode}
                    className={`p-3.5 sm:p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3.5 ${
                      isValid
                        ? 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-subtle'
                        : 'bg-slate-50/70 border-slate-200/80'
                    }`}
                  >
                    {/* Left: Code & Dest */}
                    <div className="space-y-1 min-w-[210px]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 tracking-wider">
                          {ticketItem.ticketCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(ticketItem.ticketCode)}
                          className="p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                          title="Salin Kode Tiket"
                        >
                          {copiedCode === ticketItem.ticketCode ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <StatusBadge status={ticketItem.status} size="sm" />
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                        <MapPin className="w-3 h-3 text-brand-700 shrink-0" />
                        <span className="truncate">{ticketItem.destinationName}</span>
                      </div>
                    </div>

                    {/* Center: Guest & Schedule Details */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-slate-600 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Pemesan</span>
                        <span className="font-semibold text-slate-800 truncate block max-w-[120px]">
                          {ticketItem.customerName}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 block">Kapasitas</span>
                        <span className="font-semibold text-slate-800">
                          {ticketItem.ticketQuantity} Orang
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 block">Tanggal Masuk</span>
                        <span className="font-medium text-slate-800">
                          {formatTanggalIndonesia(ticketItem.visitDate, false)}
                        </span>
                      </div>
                    </div>

                    {/* Right: Fast Actions for Staff */}
                    <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                      {isValid ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSelectFromQueue(ticketItem)}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1"
                            title="Muat ke formulir inspeksi"
                          >
                            <span>Periksa</span>
                            <ArrowRight className="w-3 h-3 text-slate-600" />
                          </button>

                          <button
                            type="button"
                            disabled={isCheckingIn}
                            onClick={() => handleDirectCheckIn(ticketItem)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1 shadow-subtle"
                            title="Konfirmasi masuk langsung tanpa perlu ketik manual"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                            <span>Check-in Cepat</span>
                          </button>

                          <button
                            type="button"
                            disabled={isCheckingIn || isRejecting}
                            onClick={() => handleDirectReject(ticketItem)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1"
                            title="Tolak tiket jika lewat tanggal (>24 jam) atau tidak sah"
                          >
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>Tolak</span>
                          </button>
                        </>
                      ) : (
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 py-1 px-2.5 rounded bg-slate-100">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>Divalidasi {ticketItem.usedAt ? formatTanggalWaktu(ticketItem.usedAt) : ''}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-7 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
              <TicketIcon className="w-7 h-7 text-slate-400 mx-auto" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-800">Tidak Ada Tiket dalam Kategori Ini</h3>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                {queueSearch
                  ? `Tidak ada tiket yang cocok dengan pencarian "${queueSearch}".`
                  : 'Ketika pengguna memesan dan membayar tiket, kode tiket akan otomatis muncul di antrean ini untuk divalidasi petugas.'}
              </p>
            </div>
          )}
        </div>

        {/* VALIDATION HISTORY TABLE */}
        <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">
                Riwayat Validasi Loket Terkini
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Total {validationHistory.length} tiket divalidasi
            </span>
          </div>

          {validationHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="py-2 px-3">Kode Tiket</th>
                    <th className="py-2 px-3">Destinasi</th>
                    <th className="py-2 px-3">Pemesan</th>
                    <th className="py-2 px-3">Jumlah</th>
                    <th className="py-2 px-3">Waktu Validasi</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {validationHistory.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">
                        {item.ticketCode}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900 truncate max-w-[200px]">
                        {item.destinationName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {item.customerName}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {item.ticketQuantity} Tiket
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {formatTanggalWaktu(item.validatedAt)}
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-400">
              Belum ada riwayat validasi tiket pada sesi ini.
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
};

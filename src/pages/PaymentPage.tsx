import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useTickets } from '../hooks/useTickets';
import { Order, Destination } from '../types';
import { getDestinationByIdOrSlug } from '../services/destinationService';
import { formatRupiah } from '../utils/currency';
import { formatTanggalIndonesia } from '../utils/date';
import {
  getXenditSecretKey,
  setXenditSecretKey,
  testXenditConnection
} from '../services/xenditService';
import {
  QrCode,
  Building2,
  Wallet,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  ChevronRight,
  MapPin,
  Star,
  Lock,
  Calendar,
  Users,
  CreditCard,
  ExternalLink,
  XCircle,
  Home,
  Ban,
} from 'lucide-react';
export const PaymentPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { getOrderAsync, processPayment, cancelOrExpireOrder } = useTickets();

  // Gunakan data dari location.state hanya sebagai placeholder awal sementara
  const [order, setOrder] = useState<Order | undefined>(() => {
    const state = location.state as { order?: Order } | null;
    const passedOrder = state?.order;
    if (passedOrder && passedOrder.orderId === orderId) {
      return passedOrder;
    }
    return undefined;
  });
  const [isLoadingOrder, setIsLoadingOrder] = useState<boolean>(!order);
  const [destinationDetails, setDestinationDetails] = useState<Destination | null>(null);

  useEffect(() => {
    const destKey = order?.item?.destinationName || order?.item?.destinationId;
    if (destKey) {
      getDestinationByIdOrSlug(destKey).then((dest) => {
        if (dest) setDestinationDetails(dest);
      });
    }
  }, [order?.item?.destinationId, order?.item?.destinationName]);

  useEffect(() => {
    let isMounted = true;
    if (orderId) {
      // Prioritaskan pengambilan data resmi Supabase
      getOrderAsync(orderId)
        .then((liveOrder) => {
          if (!isMounted) return;
          if (liveOrder) {
            setOrder(liveOrder);
          } else if (!order) {
            setOrder(undefined);
          }
          setIsLoadingOrder(false);
        })
        .catch(() => {
          if (isMounted) setIsLoadingOrder(false);
        });
    } else {
      setIsLoadingOrder(false);
    }

    return () => {
      isMounted = false;
    };
  }, [orderId, getOrderAsync]);

  // Selected payment category & provider (Xendit Gateway)
  const [paymentType, setPaymentType] = useState<'qris' | 'va' | 'ewallet'>('qris');
  const [selectedBank, setSelectedBank] = useState<'bca' | 'mandiri' | 'bri' | 'bni' | 'permata'>('bca');
  const [selectedEwallet, setSelectedEwallet] = useState<'dana' | 'ovo' | 'shopeepay' | 'gopay'>('dana');

  // Xendit Connection State
  const [showXenditConfig, setShowXenditConfig] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => getXenditSecretKey());
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isTestingKey, setIsTestingKey] = useState(false);
  // Simulation loading state
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedVA, setCopiedVA] = useState(false);
  const [copiedEwallet, setCopiedEwallet] = useState(false);
  const [paymentError, setPaymentError] = useState<string>('');

  const calculateInitialTimeLeft = (createdAt?: string): number => {
    if (!createdAt) return 900;
    const createdTime = new Date(createdAt).getTime();
    if (isNaN(createdTime)) return 900;
    const elapsedSeconds = Math.floor((Date.now() - createdTime) / 1000);
    const remaining = 900 - elapsedSeconds;
    return remaining > 0 ? remaining : 0;
  };

  // Timer countdown: 15 minutes (900 seconds) from order.createdAt
  const [timeLeft, setTimeLeft] = useState<number>(() => calculateInitialTimeLeft(order?.createdAt));
  const [redirectCountdown, setRedirectCountdown] = useState<number>(5);
  const [isCancellingManual, setIsCancellingManual] = useState<boolean>(false);

  // Sinkronkan waktu tersisa saat data order dari Supabase/state selesai dimuat
  useEffect(() => {
    if (order?.createdAt && order.paymentStatus === 'UNPAID') {
      const remaining = calculateInitialTimeLeft(order.createdAt);
      setTimeLeft(remaining);
    }
  }, [order?.createdAt, order?.paymentStatus]);

  // Countdown interval timer
  useEffect(() => {
    if (!order || order.paymentStatus !== 'UNPAID') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [order?.paymentStatus]);

  // Status apakah pesanan telah kadaluarsa atau dibatalkan
  const isOrderExpiredOrCancelled = Boolean(
    order &&
    (order.paymentStatus === 'EXPIRED' ||
      order.paymentStatus === 'CANCELLED' ||
      (order.paymentStatus === 'UNPAID' && timeLeft <= 0))
  );

  // Otomatis batalkan pesanan di database & alihkan pengguna kembali ke beranda saat waktu habis
  useEffect(() => {
    if (!order || order.paymentStatus === 'PAID') return;

    if (isOrderExpiredOrCancelled) {
      // 1. Eksekusi pembatalan di Supabase & Storage jika status masih UNPAID
      if (order.paymentStatus === 'UNPAID') {
        cancelOrExpireOrder(order.orderId, 'EXPIRED').then(() => {
          setOrder((prev) => (prev ? { ...prev, paymentStatus: 'EXPIRED' } : prev));
        });
      }

      // 2. Hitung mundur 5 detik lalu redirect otomatis ke beranda (/)
      const redirectTimer = setInterval(() => {
        setRedirectCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(redirectTimer);
            navigate('/', { replace: true });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(redirectTimer);
    }
  }, [isOrderExpiredOrCancelled, order?.orderId, order?.paymentStatus, cancelOrExpireOrder, navigate]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleManualCancel = async () => {
    if (!order || order.paymentStatus !== 'UNPAID') return;
    const confirmCancel = window.confirm(
      'Apakah Anda yakin ingin membatalkan pesanan tiket ini? Data tiket tidak jadi dibeli dan Anda akan dialihkan kembali ke Beranda.'
    );
    if (!confirmCancel) return;

    setIsCancellingManual(true);
    try {
      await cancelOrExpireOrder(order.orderId, 'CANCELLED');
      setOrder((prev) => (prev ? { ...prev, paymentStatus: 'CANCELLED' } : prev));
    } finally {
      setIsCancellingManual(false);
    }
  };

  if (isLoadingOrder && !order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-3 border-slate-200 border-t-brand-800 rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-medium">Memuat data pesanan...</p>
      </div>
    );
  }
  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Pesanan Tidak Ditemukan</h2>
        <p className="text-xs text-slate-500 max-w-sm mb-6">
          Nomor pesanan <span className="font-mono font-bold text-slate-700">{orderId}</span> tidak ditemukan di sistem database WisaTix.
        </p>
        <Link
          to="/destinasi"
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
        >
          Cari Destinasi Baru
        </Link>
      </div>
    );
  }

  // If already paid, give option to view E-Ticket
  if (order.paymentStatus === 'PAID' && order.ticketCode) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Pesanan Sudah Dibayar!</h2>
        <p className="text-xs text-slate-500 max-w-sm mb-6">
          Pesanan ini telah sukses diselesaikan dengan kode tiket: <span className="font-mono font-bold text-brand-700">{order.ticketCode}</span>
        </p>
        <button
          onClick={() => navigate(`/tiket/${order.ticketCode}`)}
          className="px-6 py-3 rounded-xl bg-brand-600 text-white font-bold text-sm shadow-md hover:bg-brand-700"
        >
          Buka E-Ticket Saya
        </button>
      </div>
    );
  }
  // Jika waktu pembayaran habis atau pesanan dibatalkan/kadaluarsa
  if (isOrderExpiredOrCancelled && order) {
    const isManualCancel = order.paymentStatus === 'CANCELLED';
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center p-4 text-center bg-[#FAF9F6]">
        <div className="w-full max-w-md bg-white rounded-2xl p-7 sm:p-8 border border-slate-200 shadow-card space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100">
            <XCircle className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-wider uppercase bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full border border-rose-200">
              {isManualCancel ? 'Pesanan Dibatalkan' : 'Waktu Pembayaran Habis'}
            </span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {isManualCancel ? 'Pesanan Tiket Telah Dibatalkan' : 'Batas Waktu Pembayaran Telah Berakhir'}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isManualCancel
                ? `Pesanan tiket resmi untuk ${order.item.destinationName} telah berhasil dibatalkan.`
                : `Batas waktu 15 menit untuk menyelesaikan pembayaran telah berakhir. Data pesanan (${order.orderId}) otomatis dibatalkan agar kuota tiket dapat dibuka kembali untuk pengunjung lain.`}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-left space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span>Nomor Pesanan:</span>
              <span className="font-mono font-bold text-slate-900">{order.orderId}</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Destinasi:</span>
              <span className="font-semibold text-slate-900 truncate max-w-[200px]">{order.item.destinationName}</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Status Pembayaran:</span>
              <span className="font-bold text-rose-600 uppercase">{order.paymentStatus || 'EXPIRED'}</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Status Tiket:</span>
              <span className="font-bold text-rose-700">TIDAK JADI DIBELI / BATAL</span>
            </div>
          </div>

          {/* Hitung Mundur Pengalihan Otomatis ke Beranda */}
          <div className="bg-emerald-50/80 rounded-xl p-3.5 border border-emerald-200 text-center space-y-1">
            <p className="text-xs text-emerald-900 font-medium">
              Mengalihkan Anda kembali ke Beranda secara otomatis dalam:
            </p>
            <div className="text-2xl font-black font-display text-emerald-800">
              {redirectCountdown} <span className="text-xs font-semibold text-emerald-700">detik</span>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={() => navigate('/', { replace: true })}
              className="flex-1 py-2.5 px-4 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs transition-colors shadow-subtle flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda Sekarang</span>
            </button>
            <Link
              to="/destinasi"
              className="flex-1 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Cari Destinasi Baru</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }


  const vaNumbers: Record<string, string> = {
    bca: '80280' + (orderId?.replace(/\D/g, '').padEnd(10, '9') || '1234567890'),
    mandiri: '88390' + (orderId?.replace(/\D/g, '').padEnd(10, '8') || '9876543210'),
    bri: '447601022436539',
    bni: '98800' + (orderId?.replace(/\D/g, '').padEnd(10, '6') || '6543217890'),
    permata: '85500' + (orderId?.replace(/\D/g, '').padEnd(10, '5') || '5678901234'),
  };

  const getMethodName = () => {
    if (paymentType === 'qris') return 'Xendit QRIS Nasional';
    if (paymentType === 'va') return `Xendit VA ${selectedBank.toUpperCase()}`;
    if (paymentType === 'ewallet') return `Xendit E-Wallet ${selectedEwallet.toUpperCase()}`;
    return 'Xendit Payment';
  };
  const handleCopyVA = () => {
    const currentVA = vaNumbers[selectedBank];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentVA);
      setCopiedVA(true);
      setTimeout(() => setCopiedVA(false), 2000);
    }
  };
  const handleCopyEwallet = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('085335919085');
      setCopiedEwallet(true);
      setTimeout(() => setCopiedEwallet(false), 2000);
    }
  };


  // Uji koneksi dan simpan kunci API Xendit
  const handleTestAndSaveKey = async () => {
    setIsTestingKey(true);
    setTestResult(null);
    try {
      const res = await testXenditConnection(apiKeyInput.trim());
      setTestResult(res);
      if (res.success) {
        setXenditSecretKey(apiKeyInput.trim());
      }
    } finally {
      setIsTestingKey(false);
    }
  };


  const handleSimulateSuccess = async () => {
    if (!order) return;
    setIsProcessing(true);
    setPaymentError('');

    try {
      const res = await processPayment(order.orderId, getMethodName());
      setIsProcessing(false);

      if (res.success && res.ticketCode) {
        navigate(`/tiket/${res.ticketCode}`);
      } else {
        setPaymentError(res.error || 'Simulasi pembayaran gagal diproses oleh sistem database Supabase.');
      }
    } catch (err: unknown) {
      console.error(err);
      setIsProcessing(false);
      const errorMsg = err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat memproses pembayaran.';
      setPaymentError(errorMsg);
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
              to="/destinasi"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Katalog Destinasi</span>
            </Link>
          </div>

          {/* Stepper Progress Bar */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 border border-amber-900/15 shadow-card flex items-center justify-between gap-2 overflow-x-auto text-xs font-semibold">
            <div className="flex items-center gap-2 text-emerald-800">
              <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700">✓</span>
              <span>1. Jadwal Masuk</span>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />

            <div className="flex items-center gap-2 text-emerald-800">
              <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700">✓</span>
              <span>2. Data Pemesan &amp; Tamu</span>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />

            <div className="flex items-center gap-2 text-white bg-gradient-to-r from-brand-900 to-brand-800 px-3 py-1.5 rounded-xl border border-amber-400/40 shadow-xs">
              <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-xs font-black">3</span>
              <span>3. Pembayaran &amp; E-Ticket</span>
            </div>
          </div>

          {/* Page Title & Countdown Timer Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
                Pembayaran &amp; Konfirmasi Tiket
              </h1>
              <p className="text-xs text-slate-300 mt-1">
                Selesaikan pembayaran untuk menerbitkan e-ticket resmi {order.item.destinationName}.
              </p>
            </div>
          {/* Countdown Timer Badge */}
          <div
            className={`inline-flex items-center gap-3 px-3.5 py-2 rounded-xl transition-colors self-start sm:self-auto border ${
              timeLeft < 180
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium">
              <Clock className={`w-4 h-4 shrink-0 ${timeLeft < 180 ? 'text-rose-600 animate-spin' : 'text-amber-700'}`} />
              <span>Batas Waktu:</span>
            </div>
            <span
              className={`font-mono text-base font-bold bg-white px-2 py-0.5 rounded-md border ${
                timeLeft < 180
                  ? 'text-rose-600 border-rose-200'
                  : 'text-amber-950 border-amber-200/80'
              }`}
            >
              {formatTimer(timeLeft)}
            </span>
          </div>
        </div>
      </div>
      </div>

      {/* Bottom Half: Whitish-Gray Content Area (#e6ecf2) */}
      <div className="bg-[#e6ecf2] pb-24 pt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Payment Methods Selection (7 Cols) */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
              {/* Xendit Header Branding Strip & Configuration Toggle */}
              <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center font-bold text-[10px] text-white">
                    X
                  </div>
                  <span className="font-bold tracking-tight">Xendit Payment Gateway</span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 font-semibold px-2 py-0.5 rounded border border-blue-400/30">
                    {getXenditSecretKey() ? 'API Terkoneksi' : 'Mode Simulasi & API'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowXenditConfig(!showXenditConfig)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-colors cursor-pointer border border-slate-700"
                  >
                    <span>⚙️ {getXenditSecretKey() ? 'Kunci Xendit Terpasang' : 'Hubungkan Kunci API'}</span>
                  </button>
                </div>
              </div>

              {/* Xendit API Connection Panel (Jika tombol pengaturan diklik) */}
              {showXenditConfig && (
                <div className="p-4 bg-slate-950 text-white border-b border-slate-800 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-white">Koneksi Xendit Secret API Key</h4>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Masukkan Secret Key berawalan <code className="text-blue-400 font-mono">xnd_development_...</code> dari dashboard Xendit Anda.
                      </p>
                    </div>
                    <a
                      href="https://dashboard.xendit.co/settings/developers#api-keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline text-[11px] font-semibold flex items-center gap-1 shrink-0"
                    >
                      <span>Dashboard Xendit</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="password"
                      placeholder="xnd_development_..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-blue-500"
                    />
                    <button
                      type="button"
                      disabled={isTestingKey}
                      onClick={handleTestAndSaveKey}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-xs transition-colors shrink-0 cursor-pointer"
                    >
                      {isTestingKey ? 'Menguji...' : 'Uji & Simpan Kunci'}
                    </button>
                  </div>

                  {testResult && (
                    <div className={`p-2.5 rounded-lg border text-xs ${
                      testResult.success
                        ? 'bg-emerald-950/80 border-emerald-600/60 text-emerald-300'
                        : 'bg-rose-950/80 border-rose-600/60 text-rose-300'
                    }`}>
                      {testResult.message}
                    </div>
                  )}
                </div>
              )}
              {/* Method Tabs */}
              <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => setPaymentType('qris')}
                  className={`py-3.5 px-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
                    paymentType === 'qris'
                      ? 'bg-white text-brand-900 border-brand-800'
                      : 'text-slate-600 hover:text-slate-900 border-transparent'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-brand-700" />
                  <span>QRIS Xendit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentType('va')}
                  className={`py-3.5 px-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
                    paymentType === 'va'
                      ? 'bg-white text-brand-900 border-brand-800'
                      : 'text-slate-600 hover:text-slate-900 border-transparent'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-brand-700" />
                  <span>Virtual Account</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentType('ewallet')}
                  className={`py-3.5 px-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
                    paymentType === 'ewallet'
                      ? 'bg-white text-brand-900 border-brand-800'
                      : 'text-slate-600 hover:text-slate-900 border-transparent'
                  }`}
                >
                  <Wallet className="w-4 h-4 text-brand-700" />
                  <span>E-Wallet</span>
                </button>
              </div>

              {/* Tab Content */}
              <div className="p-5 sm:p-7 space-y-6">
                {/* OPTION 1: QRIS XENDIT */}
                {paymentType === 'qris' && (
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-50 text-blue-900 text-xs font-semibold border border-blue-200">
                      <span>QRIS Standar Nasional • Terverifikasi Xendit</span>
                    </div>

                    {/* QRIS Card Frame */}
                    <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-card flex flex-col items-center max-w-xs w-full">
                      <div className="w-full flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                        <span className="font-bold text-xs tracking-wider text-rose-700">QRIS</span>
                        <span className="text-[10px] text-slate-400 font-mono">NMID: ID1020049281</span>
                      </div>

                      {/* Visual QR Image */}
                      <div className="w-48 h-48 bg-slate-50 border border-slate-200 rounded-xl p-2 flex items-center justify-center">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=XENDIT-QRIS-${order.orderId}-${order.item.totalPrice}`}
                          alt="QRIS Xendit WisaTix"
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="mt-2.5 text-center">
                        <p className="text-xs font-bold text-slate-800">WISATIX INDONESIA (VIA XENDIT)</p>
                        <p className="text-sm text-brand-900 font-bold">{formatRupiah(order.item.totalPrice)}</p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 max-w-md space-y-1 text-left bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <div className="font-semibold text-slate-800 mb-1">Panduan Pembayaran QRIS:</div>
                      <p>1. Buka aplikasi m-Banking (BCA, Mandiri, BRI, BNI, dll) atau E-Wallet (GoPay, OVO, DANA, ShopeePay).</p>
                      <p>2. Arahkan pemindai kamera ponsel Anda ke kode QRIS di atas.</p>
                      <p>3. Konfirmasi pembayaran. Transaksi akan otomatis terverifikasi lunas oleh sistem Xendit.</p>
                    </div>
                  </div>
                )}

                {/* OPTION 2: XENDIT VIRTUAL ACCOUNT */}
                {paymentType === 'va' && (
                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold text-slate-700 block">
                          Pilih Bank Virtual Account Xendit
                         </label>
                        <span className="text-[11px] text-emerald-700 font-semibold">Verifikasi Instan 24/7</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {(['bca', 'mandiri', 'bri', 'bni', 'permata'] as const).map((bank) => (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => setSelectedBank(bank)}
                            className={`p-2.5 rounded-xl border text-center font-bold text-xs transition-colors cursor-pointer ${
                              selectedBank === bank
                                ? 'border-brand-700 bg-brand-50 text-brand-900 ring-1 ring-brand-700'
                                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            {bank.toUpperCase()} VA
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Display Number */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Nomor Rekening VA {selectedBank.toUpperCase()}:</span>
                        <span className="text-[10px] text-brand-800 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded font-semibold">
                          Xendit Channel
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xl sm:text-2xl font-bold text-slate-900 tracking-wider">
                          {vaNumbers[selectedBank]}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyVA}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shadow-xs"
                        >
                          {copiedVA ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700 font-semibold">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Nomor</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <div className="font-semibold text-slate-800 mb-1">Panduan Pembayaran Virtual Account Xendit:</div>
                      <p>1. Buka aplikasi m-Banking {selectedBank.toUpperCase()} atau ATM terdekat.</p>
                      <p>2. Pilih menu <strong>Bayar / Transfer &gt; Virtual Account</strong>.</p>
                      <p>3. Masukkan nomor rekening VA di atas. Total tagihan otomatis muncul sesuai nominal tiket.</p>
                    </div>
                  </div>
                )}

                {/* OPTION 2: XENDIT E-WALLET */}
                {paymentType === 'ewallet' && (
                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold text-slate-700 block">
                          Pilih Dompet Digital (Xendit E-Wallet)
                        </label>
                        <span className="text-[11px] text-emerald-700 font-semibold">Proses Seketika</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {(['dana', 'ovo', 'shopeepay', 'gopay'] as const).map((ewallet) => (
                          <button
                            key={ewallet}
                            type="button"
                            onClick={() => setSelectedEwallet(ewallet)}
                            className={`p-3 rounded-xl border text-center font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                              selectedEwallet === ewallet
                                ? 'border-brand-700 bg-brand-50 text-brand-900 ring-1 ring-brand-700'
                                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            {ewallet.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Nomor Rekening Akun E-Wallet Resmi */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">Nomor Akun {selectedEwallet.toUpperCase()}:</span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                          {selectedEwallet.toUpperCase()} Official
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xl sm:text-2xl font-bold text-slate-900 tracking-wider">
                          085335919085
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyEwallet}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-2xs cursor-pointer"
                        >
                          {copiedEwallet ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700 font-bold">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Nomor</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
                        Atas Nama: <strong className="text-slate-800">WISATIX INDONESIA</strong>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <div className="font-semibold text-slate-800 mb-1">Panduan Pembayaran Dompet Digital ({selectedEwallet.toUpperCase()}):</div>
                      <p>1. Buka aplikasi <strong>{selectedEwallet.toUpperCase()}</strong> di ponsel Anda.</p>
                      <p>2. Pilih menu <strong>Kirim / Transfer</strong> lalu masukkan nomor tujuan <strong>085335919085</strong>.</p>
                      <p>3. Masukkan nominal tagihan tiket sebesar <strong className="text-slate-800 font-bold">{formatRupiah(order.item.totalPrice)}</strong>.</p>
                      <p>4. Setelah pembayaran berhasil, klik tombol konfirmasi di bawah untuk menerbitkan e-ticket Anda.</p>
                    </div>
                  </div>
                )}


                {/* Action Simulator Button */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  {paymentError && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs text-center font-medium">
                      {paymentError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleSimulateSuccess}
                    disabled={isProcessing}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-md shadow-amber-950/20"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Memproses Verifikasi Xendit...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-slate-950" />
                        <span>Konfirmasi Pembayaran Selesai (Simulasi Xendit Berhasil)</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-700" />
                    <span>Diproses resmi oleh Xendit Payment Gateway dengan lisensi Bank Indonesia</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Destination Order Spotlight & Invoice (5 Cols) */}
          <div className="lg:col-span-5 sticky top-20 space-y-4">
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-card space-y-4">
              {/* Widescreen Destination Image Banner */}
              <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                <img
                  src={order.item.destinationThumbnail || destinationDetails?.images?.[0] || destinationDetails?.thumbnail}
                  alt={order.item.destinationName}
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
                    <span className="truncate">{order.item.destinationLocation}</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-0.5 truncate">
                    {order.item.destinationName}
                  </h3>
                </div>
              </div>

              {/* Details Body */}
              <div className="p-5 pt-0 space-y-4">
                {/* Order ID & Tag */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                    <span className="text-slate-400 font-normal font-sans">No. Order:</span>
                    <span>{order.orderId}</span>
                  </div>
                  <span className="text-[10px] text-brand-900 bg-brand-50 px-2 py-0.5 rounded font-bold border border-brand-200">
                    Simulasi Bayar
                  </span>
                </div>

                {/* Schedule & Quantity Summary */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 text-slate-600">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Users className="w-3.5 h-3.5 text-brand-700" />
                      Nama Pemesan:
                    </span>
                    <span className="font-semibold text-slate-900">
                      {order.customer.fullName}
                    </span>
                  </div>

                  <div className="flex justify-between py-1 text-slate-600">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-brand-700" />
                      Tanggal Masuk:
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatTanggalIndonesia(order.item.visitDate, false)}
                    </span>
                  </div>

                  <div className="flex justify-between py-1 text-slate-600">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <CreditCard className="w-3.5 h-3.5 text-brand-700" />
                      Kapasitas Rombongan:
                    </span>
                    <span className="font-semibold text-slate-900">
                      {order.item.ticketQuantity} Orang Pengunjung
                    </span>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Cost Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal Tiket ({order.item.ticketQuantity}x)</span>
                    <span className="font-semibold text-slate-900">
                      {formatRupiah(order.item.totalPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Biaya Layanan</span>
                    <span className="text-emerald-700 font-bold">Bebas Biaya (Rp 0)</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Asuransi Wisatawan</span>
                    <span className="text-slate-700 font-medium">Termasuk</span>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Total Pembayaran</span>
                      <span className="text-[10px] text-slate-400">Harga resmi terverifikasi</span>
                    </div>
                    <span className="text-xl font-extrabold text-slate-900">
                      {formatRupiah(order.item.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-semibold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Jalur Cepat QR Code Loket Resmi</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Kode tiket langsung terbit dan dapat diakses kapan saja dari menu akun atau halaman tiket.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Transaksi terlindungi sistem keamanan 256-bit</span>
                </div>
              </div>
            </div>
            {/* Tombol Batalkan Pesanan Manual */}
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={handleManualCancel}
                disabled={isCancellingManual || isProcessing}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3.5 py-2 rounded-lg border border-transparent hover:border-rose-200 transition-all cursor-pointer disabled:opacity-50"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>{isCancellingManual ? 'Membatalkan Pesanan...' : 'Batalkan Pesanan Ini'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

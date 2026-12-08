import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BrainCircuit,
  TrendingUp,
  Activity,
  ShieldAlert,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Sliders,
  BookOpen,
  PieChart,
  Target
} from 'lucide-react';

type TabKey = 'linear' | 'logistic' | 'svm' | 'clustering' | 'summary';

export const StaffAnalyticsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('linear');

  // =========================================================================
  // 1. STATE & SIMULASI: LINEAR REGRESSION (Visitor Demand Forecasting)
  // Formula: y = b0 + (b1 * isWeekend) + (b2 * rating) - (b3 * priceInThousands)
  // =========================================================================
  const [linearWeekend, setLinearWeekend] = useState<number>(1); // 0 = Weekday, 1 = Weekend
  const [linearRating, setLinearRating] = useState<number>(4.8);
  const [linearPrice, setLinearPrice] = useState<number>(50); // in thousands IDR (e.g. 50k)
  const [linearWeather, setLinearWeather] = useState<number>(1); // 1 = Cerah, 0.7 = Mendung, 0.4 = Hujan

  const linearPrediction = useMemo(() => {
    // Intercept dasar rata-rata pengunjung harian
    const beta0 = 350;
    // Pengaruh akhir pekan (+180% kenaikan)
    const beta1 = 620;
    // Pengaruh reputasi rating per bintang di atas 3.0
    const beta2 = 180;
    // Pengaruh elastisitas harga (-2.2 per 1.000 IDR)
    const beta3 = 2.4;

    const raw = (beta0 + (beta1 * linearWeekend) + (beta2 * (linearRating - 3.0)) - (beta3 * linearPrice)) * linearWeather;
    const count = Math.max(80, Math.round(raw));
    const lowerBound = Math.round(count * 0.9);
    const upperBound = Math.round(count * 1.1);
    const rSquared = 0.914;

    return { count, lowerBound, upperBound, rSquared };
  }, [linearWeekend, linearRating, linearPrice, linearWeather]);

  // Data titik scatter plot simulasi OLS
  const linearScatterPoints = [
    { x: 20, y: 380, label: 'Taman Sari (20k)' },
    { x: 25, y: 340, label: 'Penglipuran (25k)' },
    { x: 30, y: 310, label: 'Kawah Ijen (30k)' },
    { x: 35, y: 290, label: 'Bromo (35k)' },
    { x: 50, y: 240, label: 'Borobudur (50k)' },
    { x: 80, y: 190, label: 'Wakatobi (80k)' },
    { x: 120, y: 150, label: 'Tj. Puting (120k)' },
    { x: 175, y: 120, label: 'Goa Jomblang (175k)' },
    { x: 225, y: 95, label: 'Taman Safari (225k)' },
    { x: 250, y: 80, label: 'Raja Ampat (250k)' },
  ];

  // =========================================================================
  // 2. STATE & SIMULASI: LOGISTIC REGRESSION (No-Show / Cancellation Probability)
  // Formula Sigmoid: P(Y=1 | X) = 1 / (1 + e^-z)
  // z = w0 + (w1 * leadDays) - (w2 * partySize) - (w3 * isInstantPay)
  // =========================================================================
  const [logLeadDays, setLogLeadDays] = useState<number>(7); // Hari sebelum kunjungan
  const [logPartySize, setLogPartySize] = useState<number>(2); // Jumlah rombongan
  const [logPaymentMethod, setLogPaymentMethod] = useState<string>('qris'); // qris = 1, va = 0.5, manual = 0

  const logisticResult = useMemo(() => {
    // Bobot log-odds
    const w0 = -1.2; // base intercept
    const w1 = 0.14; // semakin lama lead time, semakin tinggi peluang batal/no-show
    const w2 = -0.18; // rombongan besar cenderung lebih komitmen hadir
    const w3 = logPaymentMethod === 'qris' ? -0.85 : -0.3; // QRIS langsung bayar menurunkan risiko batal

    const z = w0 + (w1 * logLeadDays) + (w2 * logPartySize) + w3;
    const noShowProbability = 1 / (1 + Math.exp(-z));
    const showProbability = 1 - noShowProbability;
    const isHighRisk = noShowProbability >= 0.45;

    return {
      z: z.toFixed(3),
      noShowProb: (noShowProbability * 100).toFixed(1),
      showProb: (showProbability * 100).toFixed(1),
      decision: isHighRisk ? 'RISIKO HANGUS / NO-SHOW' : 'KOMITMEN HADIR TINGGI',
      isHighRisk,
    };
  }, [logLeadDays, logPartySize, logPaymentMethod]);

  // =========================================================================
  // 3. STATE & SIMULASI: SUPPORT VECTOR MACHINE (SVM Anomaly & Overcapacity Boundary)
  // Hyperplane: w1*Velocity + w2*TicketVolume - threshold = 0
  // =========================================================================
  const [svmVelocity, setSvmVelocity] = useState<number>(3); // Transaksi per menit
  const [svmVolume, setSvmVolume] = useState<number>(5); // Jumlah tiket dalam 1 pesanan

  const svmResult = useMemo(() => {
    // Bobot Hyperplane terlatih (Linear Kernel)
    const w1 = 0.45;
    const w2 = 0.35;
    const bias = 3.6;

    const score = (w1 * svmVelocity) + (w2 * svmVolume) - bias;
    const margin = Math.abs(score) / Math.sqrt((w1 * w1) + (w2 * w2));
    const isAnomaly = score > 0;

    return {
      score: score.toFixed(2),
      margin: margin.toFixed(2),
      isAnomaly,
      label: isAnomaly ? 'ANOMALI TERDETEKSI (BOT / SCALPER RISK)' : 'TRANSAKSI NORMAL & AMAN',
    };
  }, [svmVelocity, svmVolume]);

  // =========================================================================
  // 4. UNSUPERVISED LEARNING: K-MEANS CLUSTERING (Visitor Segmentation)
  // Centroids & Cluster Distribution
  // =========================================================================
  const clusters = [
    {
      id: 1,
      name: 'Cluster 1: Solo Traveler & Backpacker',
      description: 'Sensitif terhadap harga, memesan 1-2 tiket, menyukai destinasi alam & budaya dengan biaya terjangkau.',
      avgTickets: '1.2 orang',
      avgBudget: 'Rp 35.000 / org',
      share: '42%',
      color: 'border-emerald-500 bg-emerald-50 text-emerald-900',
      badgeColor: 'bg-emerald-600 text-white',
    },
    {
      id: 2,
      name: 'Cluster 2: Wisatawan Keluarga & Rekreasi',
      description: 'Pemesanan 3–6 tiket pada akhir pekan, memilih destinasi rekreasi terpadu atau cagar budaya bersejarah.',
      avgTickets: '4.4 orang',
      avgBudget: 'Rp 65.000 / org',
      share: '38%',
      color: 'border-amber-500 bg-amber-50 text-amber-900',
      badgeColor: 'bg-amber-600 text-white',
    },
    {
      id: 3,
      name: 'Cluster 3: Rombongan Ekspedisi & Konservasi',
      description: 'Pemesanan skala besar (> 6 tiket), memilih taman nasional konservasi atau wisata bahari kelas dunia.',
      avgTickets: '10.8 orang',
      avgBudget: 'Rp 140.000 / org',
      share: '20%',
      color: 'border-blue-500 bg-blue-50 text-blue-900',
      badgeColor: 'bg-blue-600 text-white',
    },
  ];

  return (
    <div className="min-h-screen bg-[#eef2f6]">
      {/* ========================================================================= */}
      {/* TOP CANOPY: ROYAL EMERALD & GOLD BANNER                                   */}
      {/* ========================================================================= */}
      <section className="relative bg-gradient-to-br from-[#03150f] via-[#06241a] to-[#0e3b2e] text-white pt-8 pb-20 sm:pb-24 border-b-[3px] border-amber-400 shadow-[0_10px_35px_rgba(4,24,18,0.5),0_0_20px_rgba(245,158,11,0.25)] overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 relative z-10">
          <div className="flex items-center justify-between">
            <Link
              to="/petugas/validasi"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Portal Validasi Loket</span>
            </Link>

            <span className="text-[11px] font-bold text-amber-300 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-amber-400/40">
              FSD Machine Learning Core
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/90 border border-amber-400/40 text-amber-200 text-xs font-bold">
              <BrainCircuit className="w-4 h-4 text-amber-400" />
              <span>Laboratorium Analisis &amp; Prediksi Cerdas WisaTix</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black font-display text-white tracking-tight">
              Model Pembelajaran Mesin{' '}
              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">
                Pariwisata Nusantara
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Penerapan Supervised Learning (Linear Regression, Logistic Regression, SVM) dan Unsupervised Learning (K-Means) untuk optimasi alokasi kuota, estimasi lonjakan pengunjung, serta deteksi anomali tiket.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* FLOATING NAVIGATION TABS OVER HORIZON                                     */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-9 sm:-mt-11 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 sm:p-2.5 flex items-center gap-1 sm:gap-2 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('linear')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'linear'
                ? 'bg-gradient-to-r from-brand-950 to-brand-900 text-white shadow-md border-2 border-amber-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
            }`}
          >
            <TrendingUp className={`w-4 h-4 ${activeTab === 'linear' ? 'text-amber-300' : 'text-emerald-700'}`} />
            <span>1. Linear Regression</span>
          </button>

          <button
            onClick={() => setActiveTab('logistic')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'logistic'
                ? 'bg-gradient-to-r from-brand-950 to-brand-900 text-white shadow-md border-2 border-amber-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
            }`}
          >
            <Activity className={`w-4 h-4 ${activeTab === 'logistic' ? 'text-amber-300' : 'text-amber-600'}`} />
            <span>2. Logistic Regression</span>
          </button>

          <button
            onClick={() => setActiveTab('svm')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'svm'
                ? 'bg-gradient-to-r from-brand-950 to-brand-900 text-white shadow-md border-2 border-amber-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
            }`}
          >
            <Target className={`w-4 h-4 ${activeTab === 'svm' ? 'text-amber-300' : 'text-indigo-600'}`} />
            <span>3. Support Vector Machine (SVM)</span>
          </button>

          <button
            onClick={() => setActiveTab('clustering')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'clustering'
                ? 'bg-gradient-to-r from-brand-950 to-brand-900 text-white shadow-md border-2 border-amber-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
            }`}
          >
            <PieChart className={`w-4 h-4 ${activeTab === 'clustering' ? 'text-amber-300' : 'text-rose-600'}`} />
            <span>4. Unsupervised K-Means</span>
          </button>

          <button
            onClick={() => setActiveTab('summary')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'summary'
                ? 'bg-gradient-to-r from-brand-950 to-brand-900 text-white shadow-md border-2 border-amber-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
            }`}
          >
            <BookOpen className={`w-4 h-4 ${activeTab === 'summary' ? 'text-amber-300' : 'text-slate-600'}`} />
            <span>5. Matriks Perbandingan Teori FSD</span>
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* MAIN CONTENT AREA: CRISP WHITE CARDS ON WHITISH-GRAY SURFACE              */}
      {/* ========================================================================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        
        {/* ===================================================================== */}
        {/* TAB 1: LINEAR REGRESSION                                              */}
        {/* ===================================================================== */}
        {activeTab === 'linear' && (
          <div className="space-y-6">
            {/* Header Theory Pill */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 mb-1">
                    Supervised Learning • Nilai Kontinu
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-900">
                    Linear Regression: Peramalan Permintaan Tiket (*Visitor Demand Forecast*)
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Koefisien Determinasi ($R^2$)</span>
                  <span className="font-mono text-lg font-black text-emerald-700">{linearPrediction.rSquared} (Tinggi)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Persamaan Matematis OLS:</span>
                  <p className="font-mono text-emerald-800 mt-1 font-semibold">
                    {"y = β0 + β1(Weekend) + β2(Rating) - β3(Harga)"}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Variabel Bebas ($X$):</span>
                  <p className="text-slate-600 mt-1">
                    Jenis Hari (0/1), Rating Ulasan, Harga Tiket (IDR), Kondisi Cuaca.
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Tujuan Operasional:</span>
                  <p className="text-slate-600 mt-1">
                    Memprediksi jumlah tiket yang akan terjual untuk mempersiapkan kuota petugas loket.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Calculator & Chart Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Controls Column (5 cols) */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-5">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Sliders className="w-4 h-4 text-emerald-700" />
                  <span>Parameter Simulasi Input ($X$)</span>
                </h3>

                {/* Control 1: Weekend */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block flex justify-between">
                    <span>1. Jenis Hari Kunjungan:</span>
                    <span className="font-bold text-emerald-700">{linearWeekend === 1 ? 'Akhir Pekan / Libur (+180%)' : 'Hari Kerja Biasa'}</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setLinearWeekend(0)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                        linearWeekend === 0
                          ? 'bg-brand-900 text-white border-brand-900 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Senin - Jumat
                    </button>
                    <button
                      type="button"
                      onClick={() => setLinearWeekend(1)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all border ${
                        linearWeekend === 1
                          ? 'bg-brand-900 text-white border-brand-900 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Sabtu / Minggu
                    </button>
                  </div>
                </div>

                {/* Control 2: Price */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block flex justify-between">
                    <span>2. Harga Tiket Masuk:</span>
                    <span className="font-bold text-emerald-700">Rp {(linearPrice * 1000).toLocaleString('id-ID')}</span>
                  </label>
                  <input
                    type="range"
                    min="20"
                    max="250"
                    step="5"
                    value={linearPrice}
                    onChange={(e) => setLinearPrice(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Rp 20.000</span>
                    <span>Rp 250.000</span>
                  </div>
                </div>

                {/* Control 3: Rating */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block flex justify-between">
                    <span>3. Skor Rating Ulasan Destinasi:</span>
                    <span className="font-bold text-amber-600">★ {linearRating.toFixed(1)} / 5.0</span>
                  </label>
                  <input
                    type="range"
                    min="3.5"
                    max="5.0"
                    step="0.1"
                    value={linearRating}
                    onChange={(e) => setLinearRating(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>★ 3.5</span>
                    <span>★ 5.0</span>
                  </div>
                </div>

                {/* Control 4: Weather Factor */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    4. Prediksi Cuaca BMKG:
                  </label>
                  <select
                    value={linearWeather}
                    onChange={(e) => setLinearWeather(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50"
                  >
                    <option value={1}>Cerah Berawan (Kapasitas 100%)</option>
                    <option value={0.75}>Mendung / Gerimis Ringan (75%)</option>
                    <option value={0.4}>Hujan Lebat / Peringatan Cuaca (40%)</option>
                  </select>
                </div>
              </div>

              {/* Output & Chart Column (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                {/* Result Card */}
                <div className="bg-gradient-to-br from-[#061d16] to-[#0c3429] text-white rounded-2xl p-6 border-2 border-amber-400/50 shadow-xl space-y-4">
                  <span className="text-xs text-amber-300 font-bold uppercase tracking-wider block">
                    Hasil Prediksi Regresi Linier
                  </span>

                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                    <div>
                      <div className="text-4xl sm:text-5xl font-black font-display text-white">
                        {linearPrediction.count.toLocaleString('id-ID')}
                        <span className="text-sm font-semibold text-slate-300 ml-2">tiket terjual / hari</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        Rentang Kepercayaan 95%: <strong>{linearPrediction.lowerBound}</strong> s/d <strong>{linearPrediction.upperBound}</strong> orang
                      </p>
                    </div>

                    <div className="px-3 py-1.5 bg-emerald-950/80 rounded-xl border border-amber-400/40 text-right">
                      <span className="text-[10px] text-slate-400 block font-semibold">Rekomendasi Kuota Loket:</span>
                      <span className="text-xs font-bold text-amber-200">
                        {Math.ceil(linearPrediction.count / 200)} Petugas Jaga
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dynamic SVG Linear Regression Chart */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-3">
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-800">
                      Visualisasi Hubungan Harga vs Estimasi Pengunjung
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Garis Regresi OLS: Slope Negatif ($\beta &lt; 0$)
                    </span>
                  </div>

                  <div className="relative aspect-[16/8] w-full pt-2">
                    <svg viewBox="0 0 400 180" className="w-full h-full">
                      {/* Grid Lines */}
                      <line x1="40" y1="20" x2="380" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="60" x2="380" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="100" x2="380" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="140" x2="380" y2="140" stroke="#f1f5f9" strokeWidth="1" />

                      {/* Axes */}
                      <line x1="40" y1="20" x2="40" y2="150" stroke="#cbd5e1" strokeWidth="1.5" />
                      <line x1="40" y1="150" x2="380" y2="150" stroke="#cbd5e1" strokeWidth="1.5" />

                      {/* Axis Labels */}
                      <text x="15" y="30" fontSize="9" fill="#94a3b8" textAnchor="middle">400</text>
                      <text x="15" y="70" fontSize="9" fill="#94a3b8" textAnchor="middle">300</text>
                      <text x="15" y="110" fontSize="9" fill="#94a3b8" textAnchor="middle">200</text>
                      <text x="15" y="150" fontSize="9" fill="#94a3b8" textAnchor="middle">100</text>

                      <text x="60" y="165" fontSize="9" fill="#94a3b8">Rp 20k</text>
                      <text x="160" y="165" fontSize="9" fill="#94a3b8">Rp 100k</text>
                      <text x="260" y="165" fontSize="9" fill="#94a3b8">Rp 180k</text>
                      <text x="350" y="165" fontSize="9" fill="#94a3b8">Rp 250k</text>

                      {/* Regression Fitted Line */}
                      <line x1="50" y1="35" x2="370" y2="145" stroke="#059669" strokeWidth="2.5" strokeDasharray="3 3" />

                      {/* Scatter Points */}
                      {linearScatterPoints.map((pt, i) => {
                        const cx = 40 + ((pt.x - 20) / (250 - 20)) * 330;
                        const cy = 150 - ((pt.y - 80) / (400 - 80)) * 125;
                        return (
                          <g key={i}>
                            <circle cx={cx} cy={cy} r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                          </g>
                        );
                      })}

                      {/* Active Input Position Marker */}
                      {(() => {
                        const markerX = 40 + ((linearPrice - 20) / (250 - 20)) * 330;
                        const markerY = 150 - ((Math.min(400, Math.max(80, linearPrediction.count)) - 80) / (400 - 80)) * 125;
                        return (
                          <g>
                            <circle cx={markerX} cy={markerY} r="7" fill="#047857" stroke="#fbbf24" strokeWidth="2" className="animate-pulse" />
                            <text x={markerX} y={markerY - 10} fontSize="9" fontWeight="bold" fill="#064e3b" textAnchor="middle">
                              Simulasi ({linearPrice}k)
                            </text>
                          </g>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 2: LOGISTIC REGRESSION                                            */}
        {/* ===================================================================== */}
        {activeTab === 'logistic' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200 mb-1">
                    Supervised Learning • Klasifikasi Biner [0, 1]
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-900">
                    Logistic Regression: Prediksi Risiko Tiket Hangus / Batal (*No-Show Risk*)
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Ambang Batas Keputusan ($\tau$)</span>
                  <span className="font-mono text-lg font-black text-amber-700">0.50 (50%)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Fungsi Sigmoid:</span>
                  <p className="font-mono text-amber-800 mt-1 font-semibold">
                    {"P(Y=1) = σ(z) = 1 / (1 + e^-z)"}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Variabel Masukan:</span>
                  <p className="text-slate-600 mt-1">
                    Lead Time (Hari Pemesanan), Ukuran Rombongan, Metode Pembayaran.
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Hasil Keputusan:</span>
                  <p className="text-slate-600 mt-1">
                    Kelas 1: Hadir Masuk Gerbang | Kelas 0: Tiket Hangus / Batal Datang.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Controls (5 cols) */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-5">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Sliders className="w-4 h-4 text-amber-600" />
                  <span>Parameter Fitur Pesanan Tiket</span>
                </h3>

                {/* Lead Days */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block flex justify-between">
                    <span>1. Jarak Hari Pesan ke Kunjungan (*Lead Time*):</span>
                    <span className="font-bold text-amber-700">{logLeadDays} Hari Sebelumnya</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    value={logLeadDays}
                    onChange={(e) => setLogLeadDays(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Hari-H (0 hari)</span>
                    <span>14 hari</span>
                    <span>30 hari sebelumnya</span>
                  </div>
                </div>

                {/* Party Size */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block flex justify-between">
                    <span>2. Jumlah Rombongan:</span>
                    <span className="font-bold text-emerald-700">{logPartySize} Orang</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    value={logPartySize}
                    onChange={(e) => setLogPartySize(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>1 Orang (Solo)</span>
                    <span>5 Orang (Family)</span>
                    <span>15 Orang (Grup)</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    3. Metode Pembayaran:
                  </label>
                  <select
                    value={logPaymentMethod}
                    onChange={(e) => setLogPaymentMethod(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50"
                  >
                    <option value="qris">Xendit QRIS Langsung (Komitmen Tinggi)</option>
                    <option value="va">Virtual Account Bank (Sedang)</option>
                    <option value="manual">Manual / Tertunda (Risiko Batal)</option>
                  </select>
                </div>
              </div>

              {/* Output Probability & Sigmoid Curve (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <div className={`rounded-2xl p-6 border-2 shadow-xl space-y-4 text-white transition-all ${
                  logisticResult.isHighRisk
                    ? 'bg-gradient-to-br from-rose-950 via-rose-900 to-[#1e0707] border-rose-400'
                    : 'bg-gradient-to-br from-[#061d16] via-[#09291f] to-[#04140f] border-emerald-400'
                }`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold uppercase tracking-wider text-amber-300">
                      Output Klasifikasi Regresi Logistik
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      logisticResult.isHighRisk ? 'bg-rose-500/20 text-rose-200 border-rose-400' : 'bg-emerald-500/20 text-emerald-200 border-emerald-400'
                    }`}>
                      {logisticResult.decision}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="p-3.5 bg-black/30 rounded-xl border border-white/10">
                      <span className="text-[10px] text-slate-400 block font-semibold">Probabilitas Hadir Kunjungan ($P$):</span>
                      <span className="text-3xl font-black text-emerald-400 font-display">
                        {logisticResult.showProb}%
                      </span>
                    </div>

                    <div className="p-3.5 bg-black/30 rounded-xl border border-white/10">
                      <span className="text-[10px] text-slate-400 block font-semibold">Risiko Hangus / No-Show ($1 - P$):</span>
                      <span className={`text-3xl font-black font-display ${logisticResult.isHighRisk ? 'text-rose-400' : 'text-slate-300'}`}>
                        {logisticResult.noShowProb}%
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed border-t border-white/10 pt-3">
                    {logisticResult.isHighRisk
                      ? '⚠️ Peringatan Petugas: Pesanan ini diprediksi memiliki risiko tinggi tidak hadir (jarak lead time terlalu lama dengan rombongan kecil). Sistem disarankan mengirimkan notifikasi pengingat H-1.'
                      : '✓ Pesanan diprediksi memiliki kepastian kehadiran tinggi. Kuota gerbang siap dialokasikan penuh tanpa risiko no-show.'}
                  </p>
                </div>

                {/* Sigmoid Curve S-Plot */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-3">
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-800">Visualisasi Kurva Sigmoid ($S$-Curve)</span>
                    <span className="text-slate-400 font-mono text-[11px]">Log-odds $z = {logisticResult.z}$</span>
                  </div>

                  <div className="relative aspect-[16/7] w-full pt-1">
                    <svg viewBox="0 0 400 160" className="w-full h-full">
                      {/* Grid */}
                      <line x1="40" y1="20" x2="380" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="80" x2="380" y2="80" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="2 2" />
                      <line x1="40" y1="140" x2="380" y2="140" stroke="#f1f5f9" strokeWidth="1" />

                      <line x1="40" y1="20" x2="40" y2="140" stroke="#cbd5e1" strokeWidth="1.5" />
                      <line x1="40" y1="140" x2="380" y2="140" stroke="#cbd5e1" strokeWidth="1.5" />

                      {/* Threshold line 0.5 */}
                      <line x1="40" y1="80" x2="380" y2="80" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 3" />
                      <text x="375" y="75" fontSize="8" fill="#d97706" textAnchor="end">Ambang Batas 0.50</text>

                      {/* Labels */}
                      <text x="25" y="25" fontSize="9" fill="#94a3b8">1.0</text>
                      <text x="25" y="85" fontSize="9" fill="#94a3b8">0.5</text>
                      <text x="25" y="145" fontSize="9" fill="#94a3b8">0.0</text>

                      {/* Sigmoid Curve Path */}
                      <path
                        d="M 50 135 C 130 135, 180 120, 210 80 C 240 40, 290 25, 370 25"
                        fill="none"
                        stroke="#059669"
                        strokeWidth="3"
                      />

                      {/* Active Point Marker on Sigmoid Curve */}
                      {(() => {
                        const probNorm = Math.min(1, Math.max(0, Number(logisticResult.noShowProb) / 100));
                        const markerY = 140 - (probNorm * 120);
                        const markerX = 50 + (probNorm * 320);

                        return (
                          <g>
                            <circle cx={markerX} cy={markerY} r="7" fill={logisticResult.isHighRisk ? '#e11d48' : '#059669'} stroke="#ffffff" strokeWidth="2" />
                            <text x={markerX} y={markerY - 12} fontSize="9" fontWeight="bold" fill="#0f172a" textAnchor="middle">
                              P = {logisticResult.noShowProb}%
                            </text>
                          </g>
                        );
                      })()}
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 3: SUPPORT VECTOR MACHINE (SVM)                                   */}
        {/* ===================================================================== */}
        {activeTab === 'svm' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-xs font-bold border border-indigo-200 mb-1">
                    Supervised Learning • Hyperplane Margin Maximization
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-900">
                    Support Vector Machine (SVM): Deteksi Anomali Pemesanan &amp; Penimbun Tiket
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Kernel</span>
                  <span className="font-mono text-lg font-black text-indigo-700">Linear / RBF</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Prinsip Batas Keputusan:</span>
                  <p className="font-mono text-indigo-800 mt-1 font-semibold">
                    {"w • x - b = 0  (Margin: 2 / ||w||)"}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Support Vectors:</span>
                  <p className="text-slate-600 mt-1">
                    Titik data kritis terdekat dengan garis batas yang menentukan posisi garis pemisah.
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Fungsi Nyata di WisaTix:</span>
                  <p className="text-slate-600 mt-1">
                    Mendeteksi pembelian mencurigakan dalam jumlah besar dalam waktu singkat (indikasi calo).
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Controls */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-5">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  <span>Uji Koordinat Pesanan Tiket (Vektor x)</span>
                </h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block flex justify-between">
                    <span>Kecepatan Transaksi per Menit ($x_1$):</span>
                    <span className="font-bold text-indigo-700">{svmVelocity} tx / menit</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={svmVelocity}
                    onChange={(e) => setSvmVelocity(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>1 tx/m (Wajar)</span>
                    <span>5 tx/m</span>
                    <span>10 tx/m (Sangat Cepat / Bot)</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block flex justify-between">
                    <span>Volume Kuota Tiket per Pesanan ($x_2$):</span>
                    <span className="font-bold text-indigo-700">{svmVolume} Tiket</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={svmVolume}
                    onChange={(e) => setSvmVolume(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>1 Tiket</span>
                    <span>10 Tiket</span>
                    <span>20 Tiket (Batas Maksimal)</span>
                  </div>
                </div>

                <div className={`p-4 rounded-xl border text-xs space-y-2 ${
                  svmResult.isAnomaly
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                }`}>
                  <div className="flex items-center gap-1.5 font-bold">
                    {svmResult.isAnomaly ? <ShieldAlert className="w-4 h-4 text-rose-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    <span>{svmResult.label}</span>
                  </div>
                  <p className="leading-relaxed">
                    Jarak margin dari Hyperplane: <strong>{svmResult.margin} unit</strong>. Skor fungsi keputusan $f(x) = {svmResult.score}$.
                  </p>
                </div>
              </div>

              {/* 2D Plane SVM Visualization */}
              <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-3">
                <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                  <span className="font-bold text-slate-800">Visualisasi Hyperplane &amp; Margin SVM</span>
                  <span className="text-slate-400 font-mono text-[11px]">Batas Optimal Pemisah 2 Kelas</span>
                </div>

                <div className="relative aspect-[16/9] w-full pt-1">
                  <svg viewBox="0 0 400 200" className="w-full h-full">
                    {/* Background shaded regions */}
                    <polygon points="40,20 400,20 400,100 200,20" fill="#fee2e2" opacity="0.4" />
                    <polygon points="40,20 200,20 400,100 400,180 40,180" fill="#dcfce7" opacity="0.3" />

                    {/* Axes */}
                    <line x1="40" y1="20" x2="40" y2="180" stroke="#cbd5e1" strokeWidth="1.5" />
                    <line x1="40" y1="180" x2="380" y2="180" stroke="#cbd5e1" strokeWidth="1.5" />

                    {/* Axis Labels */}
                    <text x="25" y="25" fontSize="8" fill="#94a3b8">20</text>
                    <text x="25" y="100" fontSize="8" fill="#94a3b8">10</text>
                    <text x="25" y="180" fontSize="8" fill="#94a3b8">0</text>
                    <text x="40" y="195" fontSize="8" fill="#94a3b8">0 tx/m</text>
                    <text x="200" y="195" fontSize="8" fill="#94a3b8">5 tx/m</text>
                    <text x="360" y="195" fontSize="8" fill="#94a3b8">10 tx/m</text>

                    {/* Hyperplane Decision Boundary line */}
                    <line x1="60" y1="30" x2="380" y2="140" stroke="#4f46e5" strokeWidth="2.5" />
                    {/* Positive Margin line */}
                    <line x1="60" y1="15" x2="380" y2="125" stroke="#4f46e5" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
                    {/* Negative Margin line */}
                    <line x1="60" y1="45" x2="380" y2="155" stroke="#4f46e5" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

                    {/* Normal historical dots */}
                    <circle cx="80" cy="140" r="4" fill="#10b981" />
                    <circle cx="120" cy="160" r="4" fill="#10b981" />
                    <circle cx="150" cy="130" r="4" fill="#10b981" />
                    <circle cx="210" cy="145" r="4" fill="#10b981" />
                    <circle cx="260" cy="155" r="4" fill="#10b981" />

                    {/* Anomaly historical dots */}
                    <circle cx="280" cy="50" r="4" fill="#ef4444" />
                    <circle cx="340" cy="40" r="4" fill="#ef4444" />
                    <circle cx="360" cy="70" r="4" fill="#ef4444" />
                    <circle cx="310" cy="30" r="4" fill="#ef4444" />

                    {/* Support Vectors (Circled) */}
                    <circle cx="170" cy="100" r="6" fill="none" stroke="#4f46e5" strokeWidth="1.5" />
                    <circle cx="170" cy="100" r="3.5" fill="#10b981" />
                    <text x="180" y="103" fontSize="8" fill="#4338ca">Support Vector</text>

                    <circle cx="260" cy="80" r="6" fill="none" stroke="#4f46e5" strokeWidth="1.5" />
                    <circle cx="260" cy="80" r="3.5" fill="#ef4444" />

                    {/* Active Point Tested */}
                    {(() => {
                      const activeX = 40 + ((svmVelocity / 10) * 330);
                      const activeY = 180 - ((svmVolume / 20) * 150);
                      return (
                        <g>
                          <circle cx={activeX} cy={activeY} r="8" fill={svmResult.isAnomaly ? '#dc2626' : '#10b981'} stroke="#fbbf24" strokeWidth="2.5" className="animate-pulse" />
                          <text x={activeX} y={activeY - 12} fontSize="9" fontWeight="bold" fill="#0f172a" textAnchor="middle">
                            Uji ({svmVelocity} tx/m, {svmVolume} tkt)
                          </text>
                        </g>
                      );
                    })()}
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 4: UNSUPERVISED LEARNING (K-MEANS CLUSTERING)                     */}
        {/* ===================================================================== */}
        {activeTab === 'clustering' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 text-xs font-bold border border-rose-200 mb-1">
                    Unsupervised Learning • Pola Tanpa Label
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-900">
                    K-Means Clustering: Segmentasi Otomatis Karakteristik Pengunjung
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Jumlah Klaster ($K$)</span>
                  <span className="font-mono text-lg font-black text-rose-700">3 Klaster Utama</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Prinsip Kerja K-Means:</span>
                  <p className="font-mono text-rose-800 mt-1 font-semibold">
                    {"min Σ Σ ||x - μ_i||²"}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Tanpa Label Manual (*Unlabeled*):</span>
                  <p className="text-slate-600 mt-1">
                    Algoritma menemukan kemiripan pola belanja dan rombongan secara mandiri.
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                  <span className="font-bold text-slate-800 block">Kegunaan Bisnis Pariwisata:</span>
                  <p className="text-slate-600 mt-1">
                    Merancang paket tiket khusus keluarga vs tiket petualang sesuai kelompoknya.
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Clusters Cards Display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {clusters.map((c) => (
                <div key={c.id} className={`p-6 rounded-2xl border-2 shadow-card space-y-4 ${c.color}`}>
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${c.badgeColor}`}>
                      Porsi: {c.share}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">Centroid #{c.id}</span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base font-display text-slate-900">{c.name}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{c.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Rata-rata Tiket:</span>
                      <strong className="text-slate-900">{c.avgTickets}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Rata-rata Anggaran:</span>
                      <strong className="text-slate-900">{c.avgBudget}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 5: MATRIKS PERBANDINGAN TEORI FSD (Academic Summary Table)        */}
        {/* ===================================================================== */}
        {activeTab === 'summary' && (
          <div className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/90 shadow-xl space-y-8">
            <div className="space-y-1.5 pb-4 border-b border-slate-100">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>Rangkuman Akademis Mata Kuliah FSD</span>
              </div>
              <h2 className="text-2xl font-bold font-display text-slate-900">
                Matriks Komparasi Algoritma Machine Learning pada Platform WisaTix
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Tinjauan komparatif antara Supervised Learning (Linear, Logistic, SVM) dan Unsupervised Learning (K-Means).
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-800">
                    <th className="p-3 font-bold">Aspek Perbandingan</th>
                    <th className="p-3 font-bold text-emerald-800">Linear Regression</th>
                    <th className="p-3 font-bold text-amber-800">Logistic Regression</th>
                    <th className="p-3 font-bold text-indigo-800">Support Vector Machine (SVM)</th>
                    <th className="p-3 font-bold text-rose-800">K-Means Clustering</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50/50">Kategori Paradigma</td>
                    <td className="p-3">Supervised Learning</td>
                    <td className="p-3">Supervised Learning</td>
                    <td className="p-3">Supervised Learning</td>
                    <td className="p-3 font-bold text-rose-700">Unsupervised Learning</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50/50">Tipe Output Target (y)</td>
                    <td className="p-3 font-bold text-emerald-700">Kontinu (Bilangan Riil R, jumlah tiket)</td>
                    <td className="p-3 font-bold text-amber-700">Probabilitas biner $[0, 1]$</td>
                    <td className="p-3 font-bold text-indigo-700">{"Kelas diskret {-1, +1}"}</td>
                    <td className="p-3">{"Klaster kelompok {C1, C2, C3}"}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50/50">Fungsi / Persamaan Inti</td>
                    <td className="p-3 font-mono">{"y = β0 + β1 X"}</td>
                    <td className="p-3 font-mono">{"σ(z) = 1 / (1 + e^-z)"}</td>
                    <td className="p-3 font-mono">{"max 2 / ||w|| subject to margin"}</td>
                    <td className="p-3 font-mono">{"min Σ ||x - μ_i||²"}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50/50">Fungsi Biaya (*Loss Function*)</td>
                    <td className="p-3">Mean Squared Error (MSE)</td>
                    <td className="p-3">Binary Cross-Entropy (Log-Loss)</td>
                    <td className="p-3">Hinge Loss + Regularization</td>
                    <td className="p-3">Within-Cluster Sum of Squares</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50/50">Kasus Nyata di WisaTix</td>
                    <td className="p-3">Prediksi lonjakan kuota wisatawan harian</td>
                    <td className="p-3">Prediksi risiko tiket batal / hangus</td>
                    <td className="p-3">Deteksi bot calo &amp; pembelian anomali</td>
                    <td className="p-3">Segmentasi profil pengunjung otomatis</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                Catatan Presentasi Mahasiswa:
              </span>
              <p className="leading-relaxed">
                Platform WisaTix mengombinasikan Supervised Learning untuk kasus operasional tiket yang membutuhkan label historis (berapa tiket yang laku dan siapa yang hadir), serta Unsupervised Learning untuk mengeksplorasi persona wisatawan tanpa perlu memberikan label buatan manusia secara manual.
              </p>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

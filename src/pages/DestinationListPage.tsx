import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDestinations } from '../hooks/useDestinations';
import { DestinationCard } from '../components/destination/DestinationCard';
import { DestinationCategory } from '../types';
import {
  Search,
  SlidersHorizontal,
  X,
  Compass,
  TreePine,
  Landmark,
  Waves,
  FerrisWheel,
  Flame,
  ChevronDown
} from 'lucide-react';

type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'rating-desc';

export const DestinationListPage: React.FC = () => {
  const { destinations } = useDestinations();
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const katParam = (searchParams.get('kategori') as DestinationCategory) || 'Semua';
  const sortParam = (searchParams.get('sort') as SortOption) || 'recommended';

  const [searchQuery, setSearchQuery] = useState(qParam);
  const [selectedCategory, setSelectedCategory] = useState<DestinationCategory>(katParam);
  const [sortBy, setSortBy] = useState<SortOption>(sortParam);

  const categories: DestinationCategory[] = ['Semua', 'Alam', 'Budaya', 'Bahari', 'Rekreasi', 'Petualangan'];

  // Sync state when URL query parameters change (e.g. back/forward, direct URL visit, or search from landing page)
  useEffect(() => {
    const currentQ = searchParams.get('q') || '';
    const currentKat = (searchParams.get('kategori') as DestinationCategory) || 'Semua';
    const currentSort = (searchParams.get('sort') as SortOption) || 'recommended';

    setSearchQuery(currentQ);
    setSelectedCategory(currentKat);
    setSortBy(currentSort);
  }, [searchParams]);

  // Robust Case-Insensitive Filter & Multi-Word Search Logic
  const filteredDestinations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const words = q.split(/\s+/).filter(Boolean);

    return destinations.filter((item) => {
      // 1. Text Search Filter across all relevant destination fields
      let matchesSearch = true;
      if (q) {
        const searchCorpus = [
          item.name,
          item.city,
          item.province,
          item.location,
          item.category,
          item.slug,
          item.description,
          ...(item.highlights || []),
          ...(item.facilities || [])
        ].join(' ').toLowerCase();

        // Matches complete search phrase OR matches all query words
        matchesSearch =
          searchCorpus.includes(q) ||
          (words.length > 1 && words.every((word) => searchCorpus.includes(word)));
      }

      // 2. Category Filter
      const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;

      return matchesCategory && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      return 0; // Default recommended
    });
  }, [searchQuery, selectedCategory, sortBy, destinations]);

  // Handle live search input change & synchronize to URL searchParams
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    const newParams = new URLSearchParams(searchParams);
    const trimmed = val.trim();
    if (trimmed) {
      newParams.set('q', trimmed);
    } else {
      newParams.delete('q');
    }
    setSearchParams(newParams, { replace: true });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('q');
    setSearchParams(newParams, { replace: true });
  };

  const handleCategoryChange = (cat: DestinationCategory) => {
    setSelectedCategory(cat);
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'Semua') {
      newParams.delete('kategori');
    } else {
      newParams.set('kategori', cat);
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort);
    const newParams = new URLSearchParams(searchParams);
    if (newSort === 'recommended') {
      newParams.delete('sort');
    } else {
      newParams.set('sort', newSort);
    }
    setSearchParams(newParams, { replace: true });
  };

  const handleResetFilter = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setSortBy('recommended');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#e6ecf2]">
      {/* Top Half: Saturated Royal Emerald & Gold Canopy */}
      <div className="relative bg-gradient-to-br from-[#031710] via-[#072a1e] to-[#114537] text-white pt-10 pb-20 sm:pb-24 overflow-hidden border-b-[3px] border-amber-400 shadow-[0_4px_24px_rgba(245,158,11,0.35)]">
        <div className="absolute -top-24 -right-12 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-12 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-amber-400/30 text-amber-200 text-xs font-semibold shadow-xs">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Katalog Resmi Wisata Nusantara</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
            Eksplorasi Destinasi{' '}
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent font-black">
              Indonesia
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Pilih dari keindahan alam, cagar budaya bersejarah, hingga wisata bahari kelas dunia di seluruh pelosok tanah air.
          </p>
        </div>
      </div>

      {/* Bottom Half: Whitish-Gray (#e6ecf2) with Floating Filter & Crisp White Cards */}
      <div className="bg-[#e6ecf2] pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20 space-y-8">
          {/* Search & Filter Toolbar */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-xl space-y-5">
          {/* Top Row: Category Tabs Navigation */}
          <div>
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-brand-700" />
                <span>Pilihan Kategori Wisata</span>
              </span>
              <span className="text-slate-400 text-[11px]">
                {destinations.length} Kawasan Terdaftar
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                const count = cat === 'Semua' 
                  ? destinations.length 
                  : destinations.filter((d) => d.category === cat).length;
                const Icon = cat === 'Semua' ? Compass
                  : cat === 'Alam' ? TreePine
                  : cat === 'Budaya' ? Landmark
                  : cat === 'Bahari' ? Waves
                  : cat === 'Rekreasi' ? FerrisWheel
                  : Flame;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`p-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between gap-1.5 cursor-pointer border ${
                      isSelected
                        ? 'bg-gradient-to-r from-brand-900 to-brand-800 border-amber-400/40 text-white shadow-subtle'
                        : 'bg-[#fbf9f4] border-amber-200/50 text-slate-700 hover:bg-amber-50/60 hover:border-amber-300'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-amber-300' : 'text-emerald-700'}`} />
                      <span className="truncate">{cat}</span>
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected ? 'bg-amber-400/20 text-amber-200 border border-amber-400/30' : 'bg-slate-200/70 text-slate-600'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Bottom Row: Search Input & Custom Sort Selector */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-amber-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari nama destinasi, kota, atau provinsi (contoh: Bromo, Bali, Magelang, Komodo)..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-amber-200/80 bg-white text-sm focus:outline-hidden focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40 transition-all placeholder:text-slate-400 text-slate-800 shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Hapus pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <SlidersHorizontal className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value as SortOption)}
                  aria-label="Urutkan destinasi wisata"
                  className="pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-white text-slate-800 focus:outline-hidden focus:border-brand-600 focus:ring-1 focus:ring-brand-600 appearance-none cursor-pointer"
                >
                  <option value="recommended">Urutkan: Rekomendasi</option>
                  <option value="price-asc">Harga: Terendah ke Tertinggi</option>
                  <option value="price-desc">Harga: Tertinggi ke Terendah</option>
                  <option value="rating-desc">Rating: Tertinggi</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Results Counter & Active Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 px-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span>Menampilkan <strong className="text-slate-900 font-bold">{filteredDestinations.length}</strong> destinasi</span>

            {selectedCategory !== 'Semua' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                <span>Kategori: {selectedCategory}</span>
                <button
                  type="button"
                  onClick={() => handleCategoryChange('Semua')}
                  className="hover:text-emerald-950 cursor-pointer"
                  title="Hapus filter kategori"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-medium">
                <span>Pencarian: "{searchQuery}"</span>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="hover:text-slate-950 cursor-pointer"
                  title="Hapus filter pencarian"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          {(selectedCategory !== 'Semua' || searchQuery) && (
            <button
              type="button"
              onClick={handleResetFilter}
              className="text-brand-800 hover:underline font-semibold cursor-pointer text-xs"
            >
              Reset Semua Filter
            </button>
          )}
        </div>

        {/* Destinations Grid */}
        {filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDestinations.map((dest, idx) => (
              <DestinationCard key={dest.id} destination={dest} index={idx % 4} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-md mx-auto space-y-4 shadow-subtle">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Destinasi Tidak Ditemukan</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tidak ada destinasi yang cocok dengan kata kunci atau filter yang Anda pilih.
            </p>
            <button
              onClick={handleResetFilter}
              className="px-4 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Tampilkan Semua Destinasi
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

import React, { useRef, useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Destination } from '../../types';
import { formatRupiah } from '../../utils/currency';
import { MapPin, Star, ArrowRight } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

interface DestinationCardProps {
  destination: Destination;
  index?: number;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({ destination, index = 0 }) => {
  const { isStaff } = useContext(AuthContext);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(index < 4);
  const [hasAnimated, setHasAnimated] = useState(index < 4);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    const el = cardRef.current;
    if (el) {
      observer.observe(el);
    }

    return () => {
      if (el) observer.unobserve(el);
    };
  }, []);

  useEffect(() => {
    if (isVisible && !hasAnimated) {
      const timer = setTimeout(() => {
        setHasAnimated(true);
      }, 700 + index * 120);
      return () => clearTimeout(timer);
    }
  }, [isVisible, hasAnimated, index]);

  return (
    <div
      ref={cardRef}
      style={!hasAnimated ? { transitionDelay: `${index * 120}ms` } : undefined}
      className={`group bg-white rounded-2xl overflow-hidden border border-amber-900/10 shadow-subtle hover:shadow-card hover:border-amber-400/50 hover:-translate-y-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col will-change-transform ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-12 scale-[0.98]'
      }`}
    >
      {/* Image & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={destination.thumbnail}
          alt={destination.name}
          loading="lazy"
          onError={(e) => {
            // Fallback graceful jika jaringan client gagal memuat gambar
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80';
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Category Chip */}
        <div className="absolute top-2.5 left-2.5">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-white/95 text-slate-800 shadow-xs border border-slate-200/60 backdrop-blur-xs">
            {destination.category}
          </span>
        </div>

        {/* Rating Chip */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-1 rounded-md bg-white/95 text-slate-800 text-[11px] font-bold shadow-xs border border-amber-200/80 backdrop-blur-xs">
          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
          <span>{destination.rating.toFixed(1)}</span>
          <span className="text-slate-400 font-normal">
            ({destination.reviewCount > 1000 ? `${(destination.reviewCount / 1000).toFixed(1)}k` : destination.reviewCount})
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-4.5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium mb-1">
            <MapPin className="w-3 h-3 text-brand-700 shrink-0" />
            <span className="truncate">{destination.location}</span>
          </div>

          <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-800 transition-colors line-clamp-1">
            {destination.name}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1.5">
            {destination.description}
          </p>
        </div>

        {/* Bottom details: Price & Button */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-slate-400 font-medium block">Tiket masuk</span>
            <div className="text-sm sm:text-base font-bold text-slate-900">
              {formatRupiah(destination.price)}
              <span className="text-[11px] font-normal text-slate-500"> /org</span>
            </div>
          </div>

          <Link
            to={`/destinasi/${destination.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 hover:from-brand-800 hover:to-brand-700 border border-amber-400/30 hover:border-amber-400/60 transition-all shrink-0 shadow-subtle group-hover:gap-2"
          >
            <span>{isStaff ? 'Detail' : 'Pesan'}</span>
            <ArrowRight className="w-3 h-3 text-amber-300" />
          </Link>
        </div>
      </div>
    </div>
  );
};

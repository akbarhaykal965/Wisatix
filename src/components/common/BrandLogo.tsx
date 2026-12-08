import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  className?: string;
  showBadge?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  variant = 'light',
  showTagline = true,
  className = '',
  showBadge = false,
}) => {
  // Dimension configurations
  const config = {
    sm: {
      iconSize: 32,
      wisaText: 'text-lg',
      tixText: 'text-lg',
      tagline: 'text-[9.5px]',
      gap: 'gap-2.5',
      badgeText: 'text-[8px]',
    },
    md: {
      iconSize: 38,
      wisaText: 'text-xl sm:text-[23px]',
      tixText: 'text-xl sm:text-[23px]',
      tagline: 'text-[10px] sm:text-[10.5px]',
      gap: 'gap-2.5 sm:gap-3',
      badgeText: 'text-[8.5px]',
    },
    lg: {
      iconSize: 46,
      wisaText: 'text-2xl sm:text-[27px]',
      tixText: 'text-2xl sm:text-[27px]',
      tagline: 'text-xs',
      gap: 'gap-3.5',
      badgeText: 'text-[9.5px]',
    },
    xl: {
      iconSize: 56,
      wisaText: 'text-3xl sm:text-4xl',
      tixText: 'text-3xl sm:text-4xl',
      tagline: 'text-xs sm:text-sm',
      gap: 'gap-4',
      badgeText: 'text-xs',
    },
  }[size];

  const isDark = variant === 'dark';

  return (
    <div className={`flex items-center ${config.gap} select-none ${className}`}>
      {/* Bespoke WisaTix SVG Emblem */}
      <div
        className="relative shrink-0 transition-transform duration-300 ease-out group-hover:scale-105"
        style={{ width: config.iconSize, height: config.iconSize }}
      >
        <svg
          viewBox="0 0 40 40"
          width={config.iconSize}
          height={config.iconSize}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-xs"
        >
          <defs>
            {/* Outer Squircle Gradient */}
            <linearGradient id="wtBadgeBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0a2a21" />
              <stop offset="60%" stopColor="#061e17" />
              <stop offset="100%" stopColor="#03130e" />
            </linearGradient>

            {/* Ticket Mesh Subtle Glow */}
            <linearGradient id="wtTicketSheen" x1="8" y1="10" x2="32" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Squircle Badge Container */}
          <rect
            x="1"
            y="1"
            width="38"
            height="38"
            rx="11"
            fill="url(#wtBadgeBg)"
            stroke="#1a4739"
            strokeWidth="1.5"
          />

          {/* Inner Precision Border */}
          <rect
            x="2.5"
            y="2.5"
            width="35"
            height="35"
            rx="9.5"
            fill="none"
            stroke="#34d399"
            strokeWidth="0.8"
            strokeOpacity="0.28"
          />

          {/* Main Ticket Silhouette with Precision Cutout Notches */}
          <path
            d="M8 13.5C8 11.567 9.567 10 11.5 10H28.5C30.433 10 32 11.567 32 13.5V16.5C30.6193 16.5 29.5 17.6193 29.5 19C29.5 20.3807 30.6193 21.5 32 21.5V26.5C32 28.433 30.433 30 28.5 30H11.5C9.567 30 8 28.433 8 26.5V21.5C9.38071 21.5 10.5 20.3807 10.5 19C10.5 17.6193 9.38071 16.5 8 16.5V13.5Z"
            fill="url(#wtTicketSheen)"
            stroke="#34d399"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Vertical Perforated Stub Divider */}
          <line
            x1="16.5"
            y1="11"
            x2="16.5"
            y2="29"
            stroke="#34d399"
            strokeWidth="1.2"
            strokeDasharray="2 2"
            strokeOpacity="0.65"
          />

          {/* Left Stub Micro Verification Dots */}
          <circle cx="12.2" cy="15.5" r="1.1" fill="#34d399" />
          <circle cx="12.2" cy="19" r="1.1" fill="#34d399" />
          <circle cx="12.2" cy="22.5" r="1.1" fill="#34d399" />

          {/* Geometric "W" Monogram (Dynamic Origami Facet) */}
          <path
            d="M19.5 16L21.5 23.5L24 17.5L26.5 23.5L28.5 16"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* North Star Spark at Center Summit */}
          <path
            d="M24 12.5L24.5 14L26 14.5L24.5 15L24 16.5L23.5 15L22 14.5L23.5 14L24 12.5Z"
            fill="#fbbf24"
          />
        </svg>
      </div>

      {/* Brand Name & Tagline */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1.5 leading-none">
          {/* Main Wordmark in Outfit font */}
          <div
            className="flex items-baseline font-black tracking-[-0.03em]"
            style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif" }}
          >
            <span
              className={`font-black ${config.wisaText} ${
                isDark ? 'text-white' : 'text-[#0b1a15]'
              }`}
            >
              Wisa
            </span>
            <span
              className={`font-black ${config.tixText} bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 bg-clip-text text-transparent`}
            >
              Tix
            </span>
          </div>

          {/* Optional Official Pass Micro-Badge */}
          {showBadge && (
            <span
              className={`uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-[5px] ${config.badgeText} ${
                isDark
                  ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/30'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
              }`}
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Official
            </span>
          )}
        </div>

        {/* Subtitle / Tagline */}
        {showTagline && (
          <div
            className={`font-medium tracking-normal mt-0.5 flex items-center gap-1.5 ${config.tagline} ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            <span>Tiket Resmi</span>
            <span className="w-1 h-1 rounded-full bg-emerald-500 shrink-0 inline-block opacity-80" />
            <span>Wisata Nusantara</span>
          </div>
        )}
      </div>
    </div>
  );
};

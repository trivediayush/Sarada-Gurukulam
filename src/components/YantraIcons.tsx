import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Authentic Sanskritic Śāradā Mudrā Crest:
 * Features an 8-petal Aṣṭadala Padma (Sarasvatī lotus) enclosing a palm-leaf Pustaka
 * (classical grantha manuscript), upright Vīṇā-daṇḍa / Śikhā finial, and central Bindu.
 * Crafted as precision architectural linework — never wireframe AI triangles.
 */
export const SharadaYantraIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer Bhūpura octagonal seal ring */}
    <circle cx="20" cy="20" r="18.25" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    <circle
      cx="20"
      cy="20"
      r="16.25"
      stroke="currentColor"
      strokeOpacity="0.7"
      strokeWidth="0.9"
      strokeDasharray="1.8 1.8"
    />

    {/* Eight sculpted Aṣṭadala Padma petals around center (20,20) */}
    <g stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <path
          key={deg}
          d="M20 5.4 C22.1 8.4 22.3 11.4 20 13.4 C17.7 11.4 17.9 8.4 20 5.4 Z"
          fill="currentColor"
          fillOpacity={deg % 90 === 0 ? '0.22' : '0.1'}
          transform={`rotate(${deg} 20 20)`}
        />
      ))}
    </g>

    {/* Inner sacred ring framing the Śāradā Pustaka & Bindu */}
    <circle cx="20" cy="20" r="7.6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.3" />

    {/* Palm-leaf Grantha / Pustaka horizontal folio blades + central binding bindu */}
    <path
      d="M14.2 19.2 Q20 17.3 25.8 19.2 L25.2 23.4 Q20 21.8 14.8 23.4 Z"
      fill="currentColor"
      fillOpacity="0.28"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M20 14.3 L20 25.2"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <circle cx="20" cy="20.6" r="1.5" fill="currentColor" />
    <circle cx="20" cy="14.2" r="1.15" fill="currentColor" />
  </svg>
);

/** Authentic 8-fold Maṅgala Aṣṭakoṇa Lotus Star ornament (replaces generic AI Sparkles) */
export const MangalaStarIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2.5 L14.4 9.6 L21.5 12 L14.4 14.4 L12 21.5 L9.6 14.4 L2.5 12 L9.6 9.6 Z"
      fill="currentColor"
      fillOpacity="0.24"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinejoin="round"
    />
    <rect
      x="8.2"
      y="8.2"
      width="7.6"
      height="7.6"
      rx="0.6"
      transform="rotate(45 12 12)"
      stroke="currentColor"
      strokeWidth="1.15"
    />
    <circle cx="12" cy="12" r="1.6" fill="currentColor" />
  </svg>
);

/** Classical Puṣpikā colophon lotus/geometric folio ornament */
export const PuspikaDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3.5 ${className}`} aria-hidden="true">
    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#CBD5E1] to-[#94A3B8]" />
    <svg
      viewBox="0 0 88 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-22 h-4.5 shrink-0"
    >
      <path d="M4 9H28M60 9H84" stroke="#94A3B8" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="31" cy="9" r="1.4" fill="#D97706" />
      <circle cx="57" cy="9" r="1.4" fill="#D97706" />
      <path
        d="M44 2.2 C47 5.5 47 12.5 44 15.8 C41 12.5 41 5.5 44 2.2 Z"
        fill="#EA580C"
        fillOpacity="0.18"
        stroke="#C2410C"
        strokeWidth="1.15"
      />
      <path
        d="M37.2 9 C40.5 6 47.5 6 50.8 9 C47.5 12 40.5 12 37.2 9 Z"
        fill="#F59E0B"
        fillOpacity="0.18"
        stroke="#B45309"
        strokeWidth="1.15"
      />
      <circle cx="44" cy="9" r="1.75" fill="#C2410C" />
    </svg>
    <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#CBD5E1] to-[#94A3B8]" />
  </div>
);

/** Marigold & Sindūra Gold Kaṇṭhastha Mastery Seal Stamp */
export const KanthasthaSealStamp: React.FC<{ label?: string; className?: string }> = ({
  label = 'कण्ठस्थम्',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-lg border border-[#D97706]/60 border-b-2 border-b-[#B45309] bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] px-2.5 py-0.5 font-deva-tika text-xs font-bold text-[#92400E] shadow-2xs ${className}`}
  >
    <span aria-hidden="true" className="text-[#C2410C]">॥</span>
    <span>{label}</span>
    <span aria-hidden="true" className="text-[#C2410C]">॥</span>
  </span>
);

/** Precision SVG Maṇḍala ornament for Chandas / Prosody */
export const MandalaMetreIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.35"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.2" />
    <polygon points="12,4 20,12 12,20 4,12" />
    <rect x="7.5" y="7.5" width="9" height="9" />
    <circle cx="12" cy="12" r="1.6" fill="currentColor" />
  </svg>
);

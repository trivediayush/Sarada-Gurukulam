import React from 'react';

interface IconProps {
  className?: string;
}

/** Thin 1.5px SVG Śrī-Cakra / Pustaka geometric emblem for the masthead */
export const SharadaYantraIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="square"
    strokeLinejoin="miter"
    className={className}
    aria-hidden="true"
  >
    <rect x="4.5" y="4.5" width="23" height="23" />
    <rect x="7" y="7" width="18" height="18" transform="rotate(45 16 16)" />
    <polygon points="16,8 22.5,20 9.5,20" />
    <polygon points="16,24 22.5,12 9.5,12" />
    <circle cx="16" cy="16" r="1.4" fill="currentColor" />
  </svg>
);

/** Classical Puṣpikā colophon lotus/geometric folio ornament */
export const PuspikaDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
    <div className="h-px flex-1 bg-[#E2E8F0]" />
    <svg
      viewBox="0 0 44 14"
      fill="none"
      stroke="#64748B"
      strokeWidth="1.1"
      className="w-11 h-3.5 shrink-0"
    >
      <path d="M2 7h10M32 7h10" />
      <polygon points="22,1.5 30,7 22,12.5 14,7" />
      <circle cx="22" cy="7" r="1.6" fill="#EA580C" stroke="none" />
      <circle cx="10" cy="7" r="1" fill="#64748B" stroke="none" />
      <circle cx="34" cy="7" r="1" fill="#64748B" stroke="none" />
    </svg>
    <div className="h-px flex-1 bg-[#E2E8F0]" />
  </div>
);

/** Marigold Gold Kaṇṭhastha Mastery Seal Stamp */
export const KanthasthaSealStamp: React.FC<{ label?: string; className?: string }> = ({
  label = 'कण्ठस्थम्',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B] bg-[#FFFBEB] px-2.5 py-0.5 font-deva-tika text-xs font-semibold text-[#D97706] ${className}`}
  >
    <span aria-hidden="true">॥</span>
    <span>{label}</span>
    <span aria-hidden="true">॥</span>
  </span>
);

/** Thin-line SVG Maṇḍala ornament for Chandas / Prosody */
export const MandalaMetreIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <polygon points="12,4.5 19.5,12 12,19.5 4.5,12" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

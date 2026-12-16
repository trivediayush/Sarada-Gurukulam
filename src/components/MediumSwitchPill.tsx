import React from 'react';
import { useMedium } from '../context/MediumContext';

interface MediumSwitchPillProps {
  variant?: 'rail' | 'compact' | 'header-glass';
  ariaLabel?: string;
}

/**
 * Zero-lag, GPU-composited EN <-> HI medium toggle pill.
 * Uses targetMedium + pure transform: translate3d() so the thumb glides on frame 0
 * without Framer Motion global layoutId DOM measurements or main-thread stalls.
 */
export const MediumSwitchPill: React.FC<MediumSwitchPillProps> = ({
  variant = 'rail',
  ariaLabel = 'Instruction medium switcher',
}) => {
  const { targetMedium, setMedium } = useMedium();
  const isHi = targetMedium === 'hi';

  if (variant === 'header-glass') {
    return (
      <div
        role="group"
        aria-label={ariaLabel}
        className="relative grid grid-cols-2 items-center rounded-lg bg-[#0F172A]/25 p-0.5 border border-white/25 select-none"
      >
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${isHi ? '100%' : '0%'}, 0, 0)`,
          }}
          className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-white shadow-xs transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        />
        <button
          type="button"
          onClick={() => setMedium('en')}
          aria-pressed={!isHi}
          className={`relative z-10 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors duration-150 whitespace-nowrap ${
            !isHi ? 'text-[#0F766E]' : 'text-white/90 hover:text-white'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setMedium('hi')}
          aria-pressed={isHi}
          className={`relative z-10 rounded-md px-2.5 py-1 font-deva-tika text-[11px] font-bold transition-colors duration-150 whitespace-nowrap ${
            isHi ? 'text-[#0F766E]' : 'text-white/90 hover:text-white'
          }`}
        >
          हिन्दी
        </button>
      </div>
    );
  }

  const isCompact = variant === 'compact';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`relative grid grid-cols-2 items-center bg-[#EEF2FF] border select-none ${
        isCompact
          ? 'rounded-lg p-0.5 border-[#C7D2FE]'
          : 'rounded-xl p-1 border-[#C7D2FE]/80'
      }`}
    >
      <span
        aria-hidden="true"
        style={{
          transform: `translate3d(${isHi ? '100%' : '0%'}, 0, 0)`,
        }}
        className={`pointer-events-none absolute bg-gradient-to-r from-[#FF7A18] to-[#EA580C] shadow-xs transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          isCompact
            ? 'inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md'
            : 'inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg'
        }`}
      />
      <button
        type="button"
        onClick={() => setMedium('en')}
        aria-pressed={!isHi}
        className={`relative z-10 font-ui font-bold transition-colors duration-150 whitespace-nowrap ${
          isCompact ? 'rounded-md px-2 py-1 text-[11px]' : 'rounded-lg px-2 py-1.5 text-xs'
        } ${!isHi ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'}`}
      >
        {isCompact ? 'EN' : 'EN → SA'}
      </button>
      <button
        type="button"
        onClick={() => setMedium('hi')}
        aria-pressed={isHi}
        className={`relative z-10 font-deva-tika font-bold transition-colors duration-150 whitespace-nowrap ${
          isCompact ? 'rounded-md px-2 py-1 text-[11px]' : 'rounded-lg px-2 py-1.5 text-xs'
        } ${isHi ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'}`}
      >
        {isCompact ? 'हिन्दी' : 'हिन्दी → SA'}
      </button>
    </div>
  );
};

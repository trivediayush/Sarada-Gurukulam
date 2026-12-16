import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Eye, EyeOff } from 'lucide-react';
import { AMARAKOSHA_ENTRIES, type AmarakoshaEntry } from '../data/sutrasAndKavya';
import { useMedium } from '../context/MediumContext';
import { useStudyStore } from '../context/AuthContext';
import { scheduleFsrs } from '../engine/kanthastha';
import { SPRING_SNAPPY } from '../utils/motionPresets';

const VARGAS: Array<AmarakoshaEntry['varga']> = [
  'Svarga',
  'Vyoma',
  'Dik',
  'Kāla',
  'Dhī',
  'Śabda',
  'Nṛ',
  'Vanauṣadhi',
];

const VARGA_COLORS: Record<AmarakoshaEntry['varga'], { badge: string; border: string }> = {
  Svarga: { badge: 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]', border: 'border-[#FDE68A]' },
  Vyoma: { badge: 'bg-[#E0F2FE] text-[#0369A1] border-[#7DD3FC]', border: 'border-[#BAE6FD]' },
  Dik: { badge: 'bg-[#F0FDFA] text-[#0F766E] border-[#5EEAD4]', border: 'border-[#99F6E4]' },
  Kāla: { badge: 'bg-[#EDE9FE] text-[#6D28D9] border-[#C4B5FD]', border: 'border-[#DDD6FE]' },
  Dhī: { badge: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#93C5FD]', border: 'border-[#BFDBFE]' },
  Śabda: { badge: 'bg-[#FCE7F3] text-[#BE185D] border-[#F9A8D4]', border: 'border-[#FBCFE8]' },
  Nṛ: { badge: 'bg-[#FFEDD5] text-[#C2410C] border-[#FDBA74]', border: 'border-[#FED7AA]' },
  Vanauṣadhi: { badge: 'bg-[#D1FAE5] text-[#047857] border-[#6EE7B7]', border: 'border-[#A7F3D0]' },
};

const FSRS_BTN_COLORS = [
  'border-[#FDA4AF] border-b-[#E11D48] bg-[#FFF1F2] text-[#9F1239] hover:bg-[#FFE4E6]',
  'border-[#FCD34D] border-b-[#D97706] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]',
  'border-[#5EEAD4] border-b-[#0F766E] bg-[#F0FDFA] text-[#115E59] hover:bg-[#CCFBF1]',
  'border-[#6EE7B7] border-b-[#059669] bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]',
];

export const AmarakoshaDeck: React.FC = () => {
  const { medium, showIast, t } = useMedium();
  const { srsCards, saveSrsCard } = useStudyStore();

  const [selectedVarga, setSelectedVarga] = useState<string>('ALL');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const visibleEntries =
    selectedVarga === 'ALL'
      ? AMARAKOSHA_ENTRIES
      : AMARAKOSHA_ENTRIES.filter((e) => e.varga === selectedVarga);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRate = async (entryId: string, rating: 1 | 2 | 3 | 4) => {
    const existing = srsCards[entryId] ?? {
      cardKey: entryId,
      deckType: 'amarakosha' as const,
      stability: 1.0,
      difficulty: 5.0,
      reps: 0,
      lapses: 0,
      intervalDays: 1,
      lastRating: 3,
      dueAt: new Date().toISOString(),
    };

    const next = scheduleFsrs(
      {
        stability: existing.stability,
        difficulty: existing.difficulty,
        reps: existing.reps,
        lapses: existing.lapses,
        intervalDays: existing.intervalDays,
      },
      rating,
      3200,
    );

    await saveSrsCard({
      cardKey: entryId,
      deckType: 'amarakosha',
      stability: next.stability,
      difficulty: next.difficulty,
      reps: next.reps,
      lapses: next.lapses,
      intervalDays: next.intervalDays,
      lastRating: rating,
      dueAt: new Date(Date.now() + next.intervalDays * 86400 * 1000).toISOString(),
    });
  };

  return (
    <section className="space-y-6">
      {/* Vivid Royal Sapphire-to-Cyan Banner */}
      <header className="rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#0891B2] banner-yantra-pattern border-b-4 border-[#1E3A8A] p-5 sm:p-6 sm:min-h-[140px] flex flex-col justify-center text-white shadow-md">
        <p className="font-deva-mula text-sm font-semibold text-[#BAE6FD] leading-5">
          नामलिङ्गानुशासनम् · अमरकोश-पर्यायवाचीकोशः
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance] drop-shadow-2xs leading-tight">
          {t.amarakosha.heading}
        </h1>
        <p
          className={`mt-1 max-w-2xl text-xs sm:text-sm leading-snug sm:min-h-[2.5rem] text-white/90 ${
            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
          }`}
        >
          {t.amarakosha.subtitle}
        </p>
      </header>

      {/* Spring-Animated Varga Filter Controls */}
      <nav
        aria-label="Amarakośa Vargas"
        className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-1.5 border border-[#BFDBFE] shadow-2xs"
      >
        <button
          type="button"
          onClick={() => setSelectedVarga('ALL')}
          aria-pressed={selectedVarga === 'ALL'}
          className={`relative inline-flex h-8 items-center rounded-xl px-3 text-xs font-bold leading-none transition-colors whitespace-nowrap ${
            selectedVarga === 'ALL'
              ? 'text-white'
              : 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]'
          }`}
        >
          {selectedVarga === 'ALL' && (
            <motion.span
              layoutId="amarakosha-varga-pill"
              layoutDependency={selectedVarga}
              transition={SPRING_SNAPPY}
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0891B2] shadow-xs"
            />
          )}
          <span className="relative z-10">
            {t.amarakosha.allVargas} ({AMARAKOSHA_ENTRIES.length})
          </span>
        </button>

        {VARGAS.map((v) => {
          const active = selectedVarga === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => setSelectedVarga(v)}
              aria-pressed={active}
              className={`relative inline-flex h-8 items-center rounded-xl px-3 text-xs font-bold leading-none transition-colors whitespace-nowrap ${
                active ? 'text-white' : 'text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="amarakosha-varga-pill"
                  layoutDependency={selectedVarga}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0891B2] shadow-xs"
                />
              )}
              <span className="relative z-10">{v}</span>
            </button>
          );
        })}
      </nav>

      {/* Elevated Lexicon Cards Grid */}
      <motion.div
        key={selectedVarga}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch"
      >
          {visibleEntries.map((entry) => {
            const revealed = Boolean(revealedIds[entry.id]);
            const card = srsCards[entry.id];
            const mastered = Boolean(card && card.intervalDays >= 7);
            const vargaStyle = VARGA_COLORS[entry.varga];

            return (
              <motion.article
                key={entry.id}
                whileHover={{ y: -2 }}
                transition={SPRING_SNAPPY}
                className={`rounded-2xl bg-white border border-b-2 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-xs ${
                  mastered
                    ? 'border-[#F59E0B]/60 border-b-[#D97706]'
                    : `${vargaStyle.border} border-b-[#94A3B8]`
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 font-deva-mula text-xs font-extrabold ${vargaStyle.badge}`}
                    >
                      {entry.vargaSa} · {entry.varga}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-code font-bold tabular-nums ${
                        mastered ? 'text-[#D97706]' : 'text-[#64748B]'
                      }`}
                    >
                      {mastered && <Award className="w-3.5 h-3.5 text-[#F59E0B]" />}
                      {card
                        ? `${t.amarakosha.nextReviewIn} ${card.intervalDays} ${t.amarakosha.days}`
                        : 'FSRS · 1d'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-2.5 min-h-[36px]">
                    <h2 className="font-deva-mula text-3xl font-bold text-[#0F172A] leading-9">
                      {entry.headwordDeva}
                    </h2>
                    <span
                      aria-hidden={!showIast}
                      className={`text-sm italic text-[#475569] transition-opacity duration-150 ${
                        showIast ? 'opacity-100' : 'opacity-0 select-none'
                      }`}
                    >
                      {entry.headwordIast}
                    </span>
                  </div>

                  <p className="text-xs font-bold text-[#1D4ED8]">
                    {t.amarakosha.genderLabel}: {entry.lingaSa} ·{' '}
                    {medium === 'hi' ? entry.lingaHi : entry.lingaEn}
                  </p>

                  <p className="rounded-xl bg-gradient-to-r from-[#F8FAFC] to-[#EEF2FF]/65 border border-[#E2E8F0] px-4 py-3 font-deva-mula text-base font-medium text-[#0F172A]">
                    {entry.verseLineDeva}
                  </p>

                  <AnimatePresence initial={false}>
                    {revealed && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]/60 border border-[#93C5FD] p-3.5 space-y-2"
                      >
                        <div>
                          <p className="text-[11px] font-extrabold text-[#1D4ED8]">
                            {t.amarakosha.synonymsLabel}
                          </p>
                          <p className="mt-0.5 font-deva-mula text-lg font-bold text-[#0F172A]">
                            {entry.synonymsDeva.join('  ·  ')}
                          </p>
                          <p
                            aria-hidden={!showIast}
                            className={`text-xs italic text-[#475569] leading-4 h-4 truncate transition-opacity duration-150 ${
                              showIast ? 'opacity-100' : 'opacity-0 select-none'
                            }`}
                          >
                            {entry.synonymsIast.join(' · ')}
                          </p>
                        </div>
                        <p
                          className={`text-sm text-[#0F172A] ${
                            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                          }`}
                        >
                          {medium === 'hi' ? entry.meaningHi : entry.meaningEn}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => toggleReveal(entry.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                  >
                    {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    <span>
                      {revealed ? t.amarakosha.hideMeaning : t.amarakosha.revealMeaning}
                    </span>
                  </motion.button>

                  <div className="grid grid-cols-4 gap-1.5">
                    {([1, 2, 3, 4] as const).map((r, rIdx) => (
                      <motion.button
                        key={r}
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.94 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => void handleRate(entry.id, r)}
                        className={`rounded-xl border border-b-2 px-2 py-1.5 font-code text-[11px] font-extrabold transition-colors ${FSRS_BTN_COLORS[rIdx]}`}
                      >
                        {t.sutraStudio.fsrsRatings[rIdx]}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
      </motion.div>
    </section>
  );
};

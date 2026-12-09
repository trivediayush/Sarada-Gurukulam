import React, { useState } from 'react';
import { Award, Eye, EyeOff } from 'lucide-react';
import { AMARAKOSHA_ENTRIES, type AmarakoshaEntry } from '../data/sutrasAndKavya';
import { useMedium } from '../context/MediumContext';
import { useStudyStore } from '../context/AuthContext';
import { scheduleFsrs } from '../engine/kanthastha';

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
      {/* Peacock Teal Banner */}
      <header className="rounded-2xl bg-[#0F766E] border-b-4 border-[#115E59] p-5 sm:p-6 text-white">
        <p className="font-deva-mula text-sm text-white/85">
          नामलिङ्गानुशासनम् · अमरकोश-पर्यायवाचीकोशः
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance]">
          {t.amarakosha.heading}
        </h1>
        <p
          className={`mt-1 max-w-2xl text-xs sm:text-sm text-white/85 ${
            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
          }`}
        >
          {t.amarakosha.subtitle}
        </p>
      </header>

      {/* Interactive Varga Filter Controls */}
      <nav
        aria-label="Amarakośa Vargas"
        className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-1.5 border border-[#E2E8F0]"
      >
        <button
          type="button"
          onClick={() => setSelectedVarga('ALL')}
          aria-pressed={selectedVarga === 'ALL'}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
            selectedVarga === 'ALL'
              ? 'bg-[#EA580C] text-white'
              : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
          }`}
        >
          {t.amarakosha.allVargas} ({AMARAKOSHA_ENTRIES.length})
        </button>

        {VARGAS.map((v) => {
          const active = selectedVarga === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => setSelectedVarga(v)}
              aria-pressed={active}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#EA580C] text-white'
                  : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
              }`}
            >
              {v}
            </button>
          );
        })}
      </nav>

      {/* Elevated Lexicon Cards Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-start">
        {visibleEntries.map((entry) => {
          const revealed = Boolean(revealedIds[entry.id]);
          const card = srsCards[entry.id];
          const mastered = Boolean(card && card.intervalDays >= 7);
          return (
            <article
              key={entry.id}
              className={`rounded-2xl bg-white border border-b-2 p-5 sm:p-6 flex flex-col justify-between gap-4 ${
                mastered
                  ? 'border-[#F59E0B]/50 border-b-[#F59E0B]/70'
                  : 'border-[#E2E8F0] border-b-[#CBD5E1]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-deva-mula text-sm font-bold text-[#0F766E]">
                    {entry.vargaSa} · {entry.varga}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-code font-bold tabular-nums ${
                      mastered ? 'text-[#D97706]' : 'text-[#64748B]'
                    }`}
                  >
                    {mastered && <Award className="w-3.5 h-3.5" />}
                    {card
                      ? `${t.amarakosha.nextReviewIn} ${card.intervalDays} ${t.amarakosha.days}`
                      : 'FSRS · 1d'}
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-deva-mula text-3xl font-bold text-[#111827]">
                    {entry.headwordDeva}
                  </h2>
                  {showIast && (
                    <span className="text-sm italic text-[#475569]">{entry.headwordIast}</span>
                  )}
                </div>

                <p className="text-xs font-semibold text-[#1D4ED8]">
                  {t.amarakosha.genderLabel}: {entry.lingaSa} ·{' '}
                  {medium === 'hi' ? entry.lingaHi : entry.lingaEn}
                </p>

                <p className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-3 font-deva-mula text-base font-medium text-[#111827]">
                  {entry.verseLineDeva}
                </p>

                {revealed && (
                  <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE] p-3.5 space-y-2">
                    <div>
                      <p className="text-[11px] font-bold text-[#1D4ED8]">
                        {t.amarakosha.synonymsLabel}
                      </p>
                      <p className="mt-0.5 font-deva-mula text-lg font-bold text-[#111827]">
                        {entry.synonymsDeva.join('  ·  ')}
                      </p>
                      {showIast && (
                        <p className="text-xs italic text-[#475569]">
                          {entry.synonymsIast.join(' · ')}
                        </p>
                      )}
                    </div>
                    <p
                      className={`text-sm text-[#111827] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      {medium === 'hi' ? entry.meaningHi : entry.meaningEn}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => toggleReveal(entry.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:text-[#115E59] transition-colors"
                >
                  {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>
                    {revealed ? t.amarakosha.hideMeaning : t.amarakosha.revealMeaning}
                  </span>
                </button>

                <div className="grid grid-cols-4 gap-1.5">
                  {([1, 2, 3, 4] as const).map((r, rIdx) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => void handleRate(entry.id, r)}
                      className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-2 py-1.5 font-code text-[11px] font-bold text-[#111827] hover:border-[#F59E0B] hover:bg-[#FFFBEB] active:translate-y-0.5 transition-all"
                    >
                      {t.sutraStudio.fsrsRatings[rIdx]}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

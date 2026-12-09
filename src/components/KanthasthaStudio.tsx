import React, { useMemo, useState } from 'react';
import { AlertCircle, Award, CheckCircle2, Square, Volume2 } from 'lucide-react';
import { STUDY_SUTRAS } from '../data/sutrasAndKavya';
import { useMedium } from '../context/MediumContext';
import { useStudyStore } from '../context/AuthContext';
import {
  generateProgressiveCloze,
  scheduleFsrs,
  validateSutraRecall,
  type ClozeLevel,
  type RecallValidation,
} from '../engine/kanthastha';
import { phoneticToDevanagari } from '../engine/transliterate';
import { scanChandas } from '../engine/kavyaAnalyzer';
import { playMeteredChant, stopMeteredChant } from '../utils/audioChant';

export const KanthasthaStudio: React.FC = () => {
  const { medium, showIast, t } = useMedium();
  const { srsCards, saveSrsCard } = useStudyStore();

  const [selectedId, setSelectedId] = useState<string>(STUDY_SUTRAS[0].id);
  const [clozeLevel, setClozeLevel] = useState<ClozeLevel>(50);
  const [recallInput, setRecallInput] = useState('');
  const [validation, setValidation] = useState<RecallValidation | null>(null);
  const [isChanting, setIsChanting] = useState(false);
  const [activeSyl, setActiveSyl] = useState<number>(-1);
  const [promptShownAt, setPromptShownAt] = useState<number>(() => Date.now());

  const sutra = STUDY_SUTRAS.find((s) => s.id === selectedId) ?? STUDY_SUTRAS[0];
  const cloze = useMemo(
    () => generateProgressiveCloze(sutra.padaccheda, clozeLevel),
    [sutra, clozeLevel],
  );
  const scansion = useMemo(() => scanChandas(sutra.sutraDeva), [sutra.sutraDeva]);
  const syllables = scansion.padas[0] ?? [];

  const cardState = srsCards[sutra.id] ?? {
    cardKey: sutra.id,
    deckType: 'sutra' as const,
    stability: 1.0,
    difficulty: 5.0,
    reps: 0,
    lapses: 0,
    intervalDays: 1,
    lastRating: 3,
    dueAt: new Date().toISOString(),
  };

  const handleSelectSutra = (id: string) => {
    stopMeteredChant();
    setIsChanting(false);
    setActiveSyl(-1);
    setSelectedId(id);
    setRecallInput('');
    setValidation(null);
    setPromptShownAt(Date.now());
  };

  const handleToggleChant = () => {
    if (isChanting) {
      stopMeteredChant();
      setIsChanting(false);
      setActiveSyl(-1);
      return;
    }
    setIsChanting(true);
    playMeteredChant(
      syllables.map((s) => s.weight),
      (idx) => setActiveSyl(idx),
      () => {
        setIsChanting(false);
        setActiveSyl(-1);
      },
    );
  };

  const handleVerifyRecall = () => {
    const converted = phoneticToDevanagari(recallInput).trim();
    if (!converted) return;
    const expected =
      clozeLevel === 100 && !converted.includes(' ') ? sutra.sutraDeva : cloze.expectedFull;
    const directRes = validateSutraRecall(sutra.sutraDeva, converted, sutra.sutraNumber);
    if (directRes.exactMatch) {
      setValidation(directRes);
      return;
    }
    const padacchedaRes = validateSutraRecall(expected, converted, sutra.sutraNumber);
    setValidation(
      padacchedaRes.accuracyPercent >= directRes.accuracyPercent ? padacchedaRes : directRes,
    );
  };

  const handleFsrsRate = async (rating: 1 | 2 | 3 | 4) => {
    const latency = Math.max(800, Date.now() - promptShownAt);
    const next = scheduleFsrs(
      {
        stability: cardState.stability,
        difficulty: cardState.difficulty,
        reps: cardState.reps,
        lapses: cardState.lapses,
        intervalDays: cardState.intervalDays,
      },
      rating,
      latency,
    );
    const dueDate = new Date(Date.now() + next.intervalDays * 86400 * 1000).toISOString();
    await saveSrsCard({
      cardKey: sutra.id,
      deckType: 'sutra',
      stability: next.stability,
      difficulty: next.difficulty,
      reps: next.reps,
      lapses: next.lapses,
      intervalDays: next.intervalDays,
      lastRating: rating,
      dueAt: dueDate,
    });
    setPromptShownAt(Date.now());
  };

  const convertedPreview = recallInput ? phoneticToDevanagari(recallInput) : '';

  return (
    <section className="space-y-6">
      {/* Midnight Navy Stage Banner */}
      <header className="rounded-2xl bg-[#1E293B] border-b-4 border-[#0F172A] p-5 sm:p-6 text-white">
        <p className="font-deva-mula text-sm text-[#FBBF24]">
          कण्ठस्थीकरणम् · पाणिनीय-सूत्र-साधना
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance]">
          {t.sutraStudio.heading}
        </h1>
        <p
          className={`mt-1 max-w-2xl text-xs sm:text-sm text-white/80 ${
            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
          }`}
        >
          {t.sutraStudio.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr] items-start">
        {/* Left Sūtra Queue Card */}
        <aside className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] overflow-hidden divide-y divide-[#E2E8F0]">
          {STUDY_SUTRAS.map((item) => {
            const active = item.id === sutra.id;
            const c = srsCards[item.id];
            const mastered = Boolean(c && c.intervalDays >= 7);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSutra(item.id)}
                aria-current={active ? 'true' : undefined}
                className={`w-full px-4 py-3.5 text-left transition-colors ${
                  active ? 'bg-[#FFF7ED]' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-code text-xs">
                  <span className={`font-bold ${active ? 'text-[#EA580C]' : 'text-[#0F766E]'}`}>
                    {item.sutraNumber}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                      mastered ? 'text-[#D97706]' : 'text-[#64748B]'
                    }`}
                  >
                    {mastered && <Award className="w-3.5 h-3.5" />}
                    {c ? `${c.intervalDays}d` : medium === 'hi' ? 'नवम्' : 'Due'}
                  </span>
                </div>
                <p className="mt-1 font-deva-mula text-xl font-bold text-[#111827]">
                  {item.sutraDeva}
                </p>
                {showIast && <p className="text-xs italic text-[#64748B]">{item.sutraIast}</p>}
              </button>
            );
          })}
        </aside>

        {/* Right 4-Step Sūtra Kaṇṭhasthīkaraṇam Card */}
        <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] divide-y divide-[#E2E8F0] overflow-hidden">
          {/* Step 1: Śravaṇa & Padaccheda */}
          <div className="p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-extrabold text-[#0F766E]">
                {t.sutraStudio.step1} · {sutra.source}
              </span>
              <button
                type="button"
                onClick={handleToggleChant}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all active:translate-y-0.5 ${
                  isChanting
                    ? 'bg-[#DC2626] border-b-4 border-[#991B1B] text-white'
                    : 'bg-[#0F766E] border-b-4 border-[#115E59] text-white hover:bg-[#0D655E]'
                }`}
              >
                {isChanting ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
                <span>{isChanting ? t.sutraStudio.stopChantBtn : t.sutraStudio.chantBtn}</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] px-5 py-5 text-center space-y-1">
              <p className="font-deva-mula text-3xl sm:text-4xl font-bold text-[#111827]">
                {sutra.sutraDeva}{' '}
                <span className="font-code text-lg font-bold text-[#EA580C]">
                  ({sutra.sutraNumber})
                </span>
              </p>
              {showIast && <p className="text-sm italic text-[#475569]">{sutra.sutraIast}</p>}
            </div>

            {/* Metered Syllable Cadence Tiles */}
            <div className="flex flex-wrap justify-center gap-2">
              {syllables.map((syl, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border px-3 py-1.5 text-center transition-all ${
                    activeSyl === idx
                      ? 'border-[#EA580C] bg-[#FFF7ED] shadow-xs'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div className="font-deva-mula text-lg font-bold text-[#111827]">
                    {syl.syllableDeva}
                  </div>
                  <div className="font-code text-[11px] font-bold text-[#1D4ED8]">{syl.symbol}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#475569]">{t.sutraStudio.padacchedaLabel}</p>
              <div className="flex flex-wrap gap-2">
                {sutra.padaccheda.map((word, idx) => (
                  <span
                    key={idx}
                    className="rounded-xl bg-white border border-[#CBD5E1] border-b-2 px-3.5 py-1.5 font-deva-mula text-lg font-bold text-[#111827]"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Step 2: Anuvṛtti & Vibhakti Structural Map (Royal Sapphire Analytical Surface) */}
          <div className="bg-[#F8FAFC] p-5 sm:p-7 space-y-5">
            <h2 className="text-xs font-extrabold text-[#1D4ED8]">{t.sutraStudio.step2}</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {sutra.vibhaktiMap.map((v, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white border border-[#BFDBFE] border-b-2 p-3.5 space-y-1"
                >
                  <p className="font-deva-mula text-2xl font-bold text-[#111827]">{v.wordDeva}</p>
                  {showIast && <p className="text-xs italic text-[#64748B]">{v.iast}</p>}
                  <p className="text-xs font-bold text-[#1D4ED8] pt-1">
                    {medium === 'hi' ? v.roleHi : v.roleEn}
                  </p>
                </div>
              ))}
            </div>

            {sutra.anuvritti.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#475569]">{t.sutraStudio.anuvrittiLabel}</p>
                <div className="flex flex-wrap gap-2.5">
                  {sutra.anuvritti.map((anu, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-2 text-xs space-y-0.5"
                    >
                      <span className="font-deva-mula text-base font-bold text-[#1D4ED8]">
                        {anu.termDeva}
                      </span>{' '}
                      <span className="font-code font-bold text-[#EA580C]">({anu.fromSutra})</span>
                      <p className="text-[#475569]">
                        {medium === 'hi' ? anu.meaningHi : anu.meaningEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-1.5">
              <p
                className={`text-sm leading-relaxed text-[#111827] ${
                  medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                }`}
              >
                {medium === 'hi' ? sutra.tikaHi : sutra.tikaEn}
              </p>
              <p className="font-deva-mula text-lg font-bold text-[#0F766E]">{sutra.exampleDeva}</p>
              <p className="text-xs text-[#475569]">
                {medium === 'hi' ? sutra.exampleNoteHi : sutra.exampleNoteEn}
              </p>
            </div>
          </div>

          {/* Step 3: Progressive 25% -> 50% -> 75% -> 100% Blind Cloze Recall */}
          <div className="p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xs font-extrabold text-[#EA580C]">{t.sutraStudio.step3}</h2>
              <div className="inline-flex rounded-xl bg-[#F1F5F9] p-1 border border-[#E2E8F0]">
                {([25, 50, 75, 100] as ClozeLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setClozeLevel(lvl);
                      setValidation(null);
                    }}
                    aria-pressed={clozeLevel === lvl}
                    className={`rounded-lg px-2.5 py-1 font-code text-xs font-bold transition-colors ${
                      clozeLevel === lvl
                        ? 'bg-[#EA580C] text-white'
                        : 'text-[#475569] hover:text-[#111827]'
                    }`}
                  >
                    {lvl}%
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 text-center">
              <p className="font-deva-mula text-2xl font-bold text-[#111827] tracking-wide">
                {cloze.maskedTokens.join('   ')}
              </p>
            </div>

            <div className="space-y-2">
              {convertedPreview && convertedPreview !== recallInput && (
                <p className="font-deva-mula text-base font-bold text-[#1D4ED8]">
                  → {convertedPreview}
                </p>
              )}
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={recallInput}
                  onChange={(e) => {
                    setRecallInput(e.target.value);
                    setValidation(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleVerifyRecall();
                  }}
                  placeholder={t.sutraStudio.recallPlaceholder}
                  className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 font-deva-mula text-xl text-[#111827] placeholder:font-ui placeholder:text-sm placeholder:text-[#94A3B8] focus:border-[#EA580C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyRecall}
                  className="rounded-xl bg-[#EA580C] border-b-4 border-[#9A3412] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C] active:translate-y-0.5 transition-all whitespace-nowrap"
                >
                  {t.sutraStudio.verifyRecall}
                </button>
              </div>
            </div>

            {validation && (
              <div
                role="status"
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  validation.exactMatch
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                    : 'border-[#FECACA] bg-[#FEF2F2]'
                }`}
              >
                {validation.exactMatch ? (
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p
                    className={`font-code text-xs font-bold ${
                      validation.exactMatch ? 'text-[#059669]' : 'text-[#DC2626]'
                    }`}
                  >
                    {validation.exactMatch ? t.desk.verifiedLabel : t.desk.diagnosticLabel} ·{' '}
                    {validation.accuracyPercent}%
                  </p>
                  {validation.diagnostics.map((d, i) => (
                    <p
                      key={i}
                      className={`text-sm font-medium ${
                        validation.exactMatch ? 'text-[#065F46]' : 'text-[#991B1B]'
                      } ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}
                    >
                      {medium === 'hi' ? d.messageHi : d.messageEn}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 4: FSRS Interval Scheduling (Marigold Gold Mastery) */}
          <div className="bg-[#FFFBEB]/60 p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <h2 className="font-extrabold text-[#D97706]">{t.sutraStudio.step4}</h2>
              <span className="font-code font-semibold text-[#475569] tabular-nums">
                {t.sutraStudio.fsrsNextInterval}: {cardState.intervalDays}d · Reps {cardState.reps}{' '}
                · S={cardState.stability.toFixed(1)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {([1, 2, 3, 4] as const).map((rating, idx) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => void handleFsrsRate(rating)}
                  className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-3 py-2.5 font-code text-xs font-bold text-[#111827] hover:border-[#F59E0B] hover:bg-[#FFFBEB] active:translate-y-0.5 transition-all"
                >
                  {t.sutraStudio.fsrsRatings[idx]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

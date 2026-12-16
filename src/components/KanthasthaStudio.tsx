import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
import { SPRING_BOUNCY, SPRING_SNAPPY } from '../utils/motionPresets';

const FSRS_BUTTON_STYLES = [
  'border-[#FDA4AF] border-b-[#E11D48] bg-[#FFF1F2] text-[#9F1239] hover:bg-[#FFE4E6]',
  'border-[#FCD34D] border-b-[#D97706] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]',
  'border-[#5EEAD4] border-b-[#0F766E] bg-[#F0FDFA] text-[#115E59] hover:bg-[#CCFBF1]',
  'border-[#6EE7B7] border-b-[#059669] bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]',
];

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
      {/* Radiant Royal Indigo-to-Violet-Gold Stage Banner */}
      <header className="rounded-2xl bg-gradient-to-r from-[#3730A3] via-[#4F46E5] to-[#7C3AED] banner-yantra-pattern border-b-4 border-[#312E81] p-5 sm:p-6 sm:min-h-[140px] flex flex-col justify-center text-white shadow-md">
        <p className="font-deva-mula text-sm font-semibold text-[#FDE68A] leading-5">
          कण्ठस्थीकरणम् · पाणिनीय-सूत्र-साधना
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance] drop-shadow-2xs leading-tight">
          {t.sutraStudio.heading}
        </h1>
        <p
          className={`mt-1 max-w-2xl text-xs sm:text-sm leading-snug sm:min-h-[2.5rem] text-white/90 ${
            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
          }`}
        >
          {t.sutraStudio.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr] items-start">
        {/* Left Sūtra Queue Card */}
        <aside className="rounded-2xl bg-white border border-[#C7D2FE] border-b-2 border-b-[#A5B4FC] overflow-hidden divide-y divide-[#E2E8F0] shadow-xs">
          {STUDY_SUTRAS.map((item) => {
            const active = item.id === sutra.id;
            const c = srsCards[item.id];
            const mastered = Boolean(c && c.intervalDays >= 7);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ x: 2 }}
                transition={SPRING_SNAPPY}
                onClick={() => handleSelectSutra(item.id)}
                aria-current={active ? 'true' : undefined}
                className={`w-full px-4 py-3.5 text-left transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7]/85'
                    : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-code text-xs">
                  <span className={`font-extrabold ${active ? 'text-[#D97706]' : 'text-[#4F46E5]'}`}>
                    {item.sutraNumber}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                      mastered ? 'text-[#D97706]' : 'text-[#64748B]'
                    }`}
                  >
                    {mastered && <Award className="w-3.5 h-3.5 text-[#F59E0B]" />}
                    {c ? `${c.intervalDays}d` : medium === 'hi' ? 'नवम्' : 'Due'}
                  </span>
                </div>
                <p className="mt-1 font-deva-mula text-xl font-bold text-[#0F172A]">
                  {item.sutraDeva}
                </p>
                <p
                  aria-hidden={!showIast}
                  className={`text-xs italic text-[#64748B] leading-4 h-4 truncate transition-opacity duration-150 ${
                    showIast ? 'opacity-100' : 'opacity-0 select-none'
                  }`}
                >
                  {item.sutraIast}
                </p>
              </motion.button>
            );
          })}
        </aside>

        {/* Right 4-Step Sūtra Kaṇṭhasthīkaraṇam Card */}
        <motion.div
          key={sutra.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-white border border-[#C7D2FE] border-b-2 border-b-[#94A3B8] divide-y divide-[#E2E8F0] overflow-hidden shadow-xs"
        >
            {/* Step 1: Śravaṇa & Padaccheda */}
            <div className="p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-extrabold text-[#4F46E5]">
                  {t.sutraStudio.step1} · {sutra.source}
                </span>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  onClick={handleToggleChant}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow-xs ${
                    isChanting
                      ? 'bg-gradient-to-r from-[#EF4444] to-[#E11D48] border-b-4 border-[#9F1239] text-white'
                      : 'bg-gradient-to-r from-[#0D9488] to-[#0284C7] border-b-4 border-[#115E59] text-white hover:brightness-105'
                  }`}
                >
                  {isChanting ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
                  <span>{isChanting ? t.sutraStudio.stopChantBtn : t.sutraStudio.chantBtn}</span>
                </motion.button>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#EEF2FF] via-[#F8FAFC] to-[#FFFBEB] border border-[#C7D2FE] px-5 py-5 text-center space-y-1">
                <p className="font-deva-mula text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  {sutra.sutraDeva}{' '}
                  <span className="font-code text-lg font-bold text-[#EA580C]">
                    ({sutra.sutraNumber})
                  </span>
                </p>
                <p
                  aria-hidden={!showIast}
                  className={`text-sm italic text-[#475569] leading-5 min-h-[1.25rem] transition-opacity duration-150 ${
                    showIast ? 'opacity-100' : 'opacity-0 select-none'
                  }`}
                >
                  {sutra.sutraIast}
                </p>
              </div>

              {/* Metered Syllable Cadence Tiles with Active Bounce */}
              <div className="flex flex-wrap justify-center gap-2">
                {syllables.map((syl, idx) => {
                  const active = activeSyl === idx;
                  return (
                    <motion.div
                      key={idx}
                      animate={{
                        scale: active ? 1.14 : 1,
                        y: active ? -4 : 0,
                      }}
                      transition={SPRING_BOUNCY}
                      className={`rounded-xl border px-3 py-1.5 text-center transition-colors ${
                        active
                          ? 'border-[#F97316] bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] shadow-md'
                          : 'border-[#CBD5E1] bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="font-deva-mula text-lg font-bold text-[#0F172A]">
                        {syl.syllableDeva}
                      </div>
                      <div
                        className={`font-code text-[11px] font-extrabold ${
                          syl.weight === 'G' ? 'text-[#2563EB]' : 'text-[#0D9488]'
                        }`}
                      >
                        {syl.symbol}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#475569]">{t.sutraStudio.padacchedaLabel}</p>
                <div className="flex flex-wrap gap-2">
                  {sutra.padaccheda.map((word, idx) => (
                    <motion.span
                      key={idx}
                      whileHover={{ y: -2 }}
                      transition={SPRING_SNAPPY}
                      className="rounded-xl bg-white border border-[#C7D2FE] border-b-2 px-3.5 py-1.5 font-deva-mula text-lg font-bold text-[#0F172A] shadow-2xs"
                    >
                      {word}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2: Anuvṛtti & Vibhakti Structural Map (Royal Sapphire Analytical Surface) */}
            <div className="bg-gradient-to-br from-[#F8FAFC] to-[#EEF2FF]/60 p-5 sm:p-7 space-y-5">
              <h2 className="text-xs font-extrabold text-[#2563EB]">{t.sutraStudio.step2}</h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {sutra.vibhaktiMap.map((v, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -2 }}
                    transition={SPRING_SNAPPY}
                    className="rounded-xl bg-white border border-[#93C5FD] border-b-2 p-3.5 space-y-1 shadow-2xs"
                  >
                    <p className="font-deva-mula text-2xl font-bold text-[#0F172A]">{v.wordDeva}</p>
                    <p
                      aria-hidden={!showIast}
                      className={`text-xs italic text-[#64748B] leading-4 h-4 truncate transition-opacity duration-150 ${
                        showIast ? 'opacity-100' : 'opacity-0 select-none'
                      }`}
                    >
                      {v.iast}
                    </p>
                    <p className="text-xs font-extrabold text-[#1D4ED8] pt-1">
                      {medium === 'hi' ? v.roleHi : v.roleEn}
                    </p>
                  </motion.div>
                ))}
              </div>

              {sutra.anuvritti.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#475569]">{t.sutraStudio.anuvrittiLabel}</p>
                  <div className="flex flex-wrap gap-2.5">
                    {sutra.anuvritti.map((anu, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-[#DBEAFE]/60 border border-[#93C5FD] px-3.5 py-2 text-xs space-y-0.5"
                      >
                        <span className="font-deva-mula text-base font-bold text-[#1D4ED8]">
                          {anu.termDeva}
                        </span>{' '}
                        <span className="font-code font-bold text-[#EA580C]">({anu.fromSutra})</span>
                        <p className="text-[#334155]">
                          {medium === 'hi' ? anu.meaningHi : anu.meaningEn}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-white border border-[#CBD5E1] p-4 space-y-1.5 shadow-2xs">
                <p
                  className={`text-sm leading-relaxed text-[#0F172A] ${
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
                <div className="inline-flex rounded-xl bg-[#EEF2FF] p-1 border border-[#C7D2FE]">
                  {([25, 50, 75, 100] as ClozeLevel[]).map((lvl) => {
                    const active = clozeLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          setClozeLevel(lvl);
                          setValidation(null);
                        }}
                        aria-pressed={active}
                        className={`relative rounded-lg px-2.5 py-1 font-code text-xs font-bold transition-colors ${
                          active ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="cloze-level-active"
                            layoutDependency={clozeLevel}
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] shadow-2xs"
                          />
                        )}
                        <span className="relative z-10">{lvl}%</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#FDBA74] bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7]/60 px-5 py-4 text-center">
                <p className="font-deva-mula text-2xl font-bold text-[#0F172A] tracking-wide">
                  {cloze.maskedTokens.join('   ')}
                </p>
              </div>

              <div className="space-y-2">
                {convertedPreview && convertedPreview !== recallInput && (
                  <p className="font-deva-mula text-base font-bold text-[#2563EB]">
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
                    className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 font-deva-mula text-xl text-[#0F172A] placeholder:font-ui placeholder:text-sm placeholder:text-[#94A3B8] focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/15 focus:outline-none"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={handleVerifyRecall}
                    className="rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] border-b-4 border-[#9A3412] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-105 whitespace-nowrap"
                  >
                    {t.sutraStudio.verifyRecall}
                  </motion.button>
                </div>
              </div>

              <AnimatePresence>
                {validation && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={SPRING_SNAPPY}
                    role="status"
                    className={`rounded-xl border p-4 flex items-start gap-3 ${
                      validation.exactMatch
                        ? 'border-[#6EE7B7] bg-[#ECFDF5]'
                        : 'border-[#FCA5A5] bg-[#FEF2F2]'
                    }`}
                  >
                    {validation.exactMatch ? (
                      <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p
                        className={`font-code text-xs font-extrabold ${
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
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Step 4: FSRS Interval Scheduling (Marigold Gold Mastery) */}
            <div className="bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7]/60 to-[#FFF7ED]/70 p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <h2 className="font-extrabold text-[#B45309]">{t.sutraStudio.step4}</h2>
                <span className="font-code font-bold text-[#475569] tabular-nums">
                  {t.sutraStudio.fsrsNextInterval}: {cardState.intervalDays}d · Reps {cardState.reps}{' '}
                  · S={cardState.stability.toFixed(1)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {([1, 2, 3, 4] as const).map((rating, idx) => (
                  <motion.button
                    key={rating}
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => void handleFsrsRate(rating)}
                    className={`rounded-xl border border-b-2 px-3 py-2.5 font-code text-xs font-extrabold transition-colors shadow-2xs ${FSRS_BUTTON_STYLES[idx]}`}
                  >
                    {t.sutraStudio.fsrsRatings[idx]}
                  </motion.button>
                ))}
              </div>
            </div>
        </motion.div>
      </div>
    </section>
  );
};

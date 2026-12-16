import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { KAVYA_EXERCISES } from '../data/sutrasAndKavya';
import { useMedium } from '../context/MediumContext';
import { scanChandas, validateAnvaya } from '../engine/kavyaAnalyzer';
import { playMeteredChant } from '../utils/audioChant';
import { MandalaMetreIcon } from './YantraIcons';
import { SPRING_BOUNCY, SPRING_SNAPPY } from '../utils/motionPresets';

export const KavyaChandasStudio: React.FC = () => {
  const { medium, showIast, t } = useMedium();
  const [mode, setMode] = useState<'chandas' | 'anvaya'>('chandas');
  const [selectedVerseId, setSelectedVerseId] = useState(KAVYA_EXERCISES[0].id);

  const selectedVerse =
    KAVYA_EXERCISES.find((v) => v.id === selectedVerseId) ?? KAVYA_EXERCISES[0];

  const [verseText, setVerseText] = useState(selectedVerse.shlokaDeva);
  const scan = useMemo(() => scanChandas(verseText), [verseText]);

  // Ślokānvaya state
  const [chosenIndices, setChosenIndices] = useState<number[]>([]);
  const [anvayaChecked, setAnvayaChecked] = useState(false);

  const shuffledBank = useMemo(() => {
    const tokens = selectedVerse.anvayaOrder.map((tok, origIdx) => ({ tok, origIdx }));
    return [...tokens].sort((a, b) => ((a.origIdx * 7 + 3) % 11) - ((b.origIdx * 7 + 3) % 11));
  }, [selectedVerse]);

  const handleSelectVerse = (id: string) => {
    const v = KAVYA_EXERCISES.find((x) => x.id === id) ?? KAVYA_EXERCISES[0];
    setSelectedVerseId(v.id);
    setVerseText(v.shlokaDeva);
    setChosenIndices([]);
    setAnvayaChecked(false);
  };

  const userWords = chosenIndices.map((idx) => selectedVerse.anvayaOrder[idx].wordDeva);
  const expectedWords = selectedVerse.anvayaOrder.map((tok) => tok.wordDeva);
  const anvayaRes = anvayaChecked ? validateAnvaya(expectedWords, userWords) : null;

  return (
    <section className="space-y-6">
      {/* Pāṭala Crimson-to-Royal-Plum Stage Banner */}
      <header className="rounded-2xl bg-gradient-to-r from-[#BE123C] via-[#9D174D] to-[#6D28D9] banner-yantra-pattern border-b-4 border-[#881337] p-5 sm:p-6 sm:min-h-[140px] flex flex-col justify-center text-white shadow-md">
        <p className="font-deva-mula text-sm font-semibold text-[#FCE7F3] leading-5">
          काव्यशास्त्रम् · छन्दःपरीक्षणं श्लोकान्वयश्च
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance] drop-shadow-2xs leading-tight">
          {t.kavya.heading}
        </h1>
        <p
          className={`mt-1 max-w-2xl text-xs sm:text-sm leading-snug sm:min-h-[2.5rem] text-white/90 ${
            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
          }`}
        >
          {t.kavya.subtitle}
        </p>
      </header>

      {/* Spring Mode Switcher + Verse Presets */}
      <div className="flex flex-col gap-2.5 rounded-2xl bg-white p-2.5 border border-[#FECDD3] shadow-2xs">
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              ['chandas', t.kavya.tabChandas],
              ['anvaya', t.kavya.tabAnvaya],
            ] as const
          ).map(([id, label]) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                aria-pressed={active}
                className={`relative inline-flex h-9 items-center rounded-xl px-4 text-xs font-bold leading-none transition-colors whitespace-nowrap ${
                  active ? 'text-white' : 'text-[#475569] hover:bg-[#FFF1F2] hover:text-[#BE123C]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="kavya-mode-pill"
                    layoutDependency={mode}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#DB2777] shadow-xs"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {KAVYA_EXERCISES.map((ex) => {
            const active = selectedVerse.id === ex.id;
            return (
              <motion.button
                key={ex.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSelectVerse(ex.id)}
                className={`inline-flex h-8 items-center rounded-xl border px-3 text-xs font-bold leading-none transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#7C3AED] bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white shadow-2xs'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#DDD6FE] hover:text-[#6D28D9]'
                }`}
              >
                {medium === 'hi' ? ex.sourceHi : ex.sourceEn}
              </motion.button>
            );
          })}
        </div>
      </div>

      {mode === 'chandas' ? (
        <motion.div
          key="mode-chandas"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr] items-start"
        >
            {/* Left Verse Input & Lakṣaṇa */}
            <div className="rounded-2xl bg-white border border-[#FECDD3] border-b-2 border-b-[#FDA4AF] p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="chandas-verse-input"
                  className="block text-xs font-extrabold text-[#BE123C]"
                >
                  {t.kavya.verseInputLabel}
                </label>
                <textarea
                  id="chandas-verse-input"
                  rows={4}
                  value={verseText}
                  onChange={(e) => setVerseText(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#FFF1F2]/35 p-4 font-deva-mula text-xl text-[#0F172A] focus:border-[#E11D48] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-[#DDD6FE] bg-gradient-to-br from-[#F5F3FF] via-[#EFF6FF] to-[#FFF1F2]/60 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#6D28D9]">
                    <MandalaMetreIcon className="w-4 h-4" />
                    {t.kavya.meterIdentified}
                  </span>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => {
                      const firstPadaWeights = scan.padas[0]?.map((s) => s.weight) ?? [];
                      playMeteredChant(firstPadaWeights);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0284C7] border-b-2 border-[#115E59] px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:brightness-105"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{medium === 'hi' ? 'छन्द-लय सुनें' : 'Chant Meter'}</span>
                  </motion.button>
                </div>
                <p className="text-xl font-extrabold text-[#0F172A]">
                  {medium === 'hi' ? scan.identifiedMeterHi : scan.identifiedMeter}
                </p>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                    scan.validationStatus === 'verified'
                      ? 'border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]'
                      : scan.validationStatus === 'partial'
                        ? 'border-[#FDBA74] bg-[#FFF7ED] text-[#9A3412]'
                        : 'border-[#CBD5E1] bg-white text-[#475569]'
                  }`}
                >
                  {scan.validationStatus === 'verified' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  )}
                  <span>
                    {medium === 'hi' ? scan.validationSummaryHi : scan.validationSummaryEn}
                  </span>
                </div>
                <p className="font-deva-mula text-base font-bold text-[#E11D48]">
                  {scan.lakshanaSutra}
                </p>
                <p
                  className={`text-xs min-h-[2.25rem] leading-snug text-[#475569] ${
                    medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                  }`}
                >
                  {medium === 'hi' ? scan.yatiNoteHi : scan.yatiNoteEn}
                </p>
              </div>

              {scan.ganas.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#475569]">{t.kavya.ganasLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {scan.ganas.map((g, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ y: -2 }}
                        transition={SPRING_SNAPPY}
                        className="rounded-xl border border-[#DDD6FE] bg-gradient-to-b from-white to-[#F5F3FF] px-3 py-1.5 text-center shadow-2xs"
                      >
                        <div className="font-deva-mula text-base font-bold text-[#6D28D9]">
                          {g.nameSa} ({g.code})
                        </div>
                        <div className="font-code text-xs font-extrabold text-[#0F172A]">
                          {g.pattern}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Pāda-by-Pāda Laghu (Teal-Emerald) / Guru (Royal Sapphire) Scansion Plate */}
            <div className="rounded-2xl bg-white border border-[#C7D2FE] border-b-2 border-b-[#94A3B8] p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <h2 className="text-xs font-extrabold text-[#6D28D9]">{t.kavya.syllableBreakdown}</h2>
                <div className="flex items-center gap-3 font-code text-xs font-bold">
                  <span className="text-[#0D9488]">U = Laghu (1)</span>
                  <span className="text-[#2563EB]">— = Guru (2)</span>
                </div>
              </div>

              <div className="space-y-5">
                {scan.padas.map((pada, pIdx) => {
                  const isHalfAnustup = pada.length === 16;
                  const lineLabel = isHalfAnustup
                    ? medium === 'hi'
                      ? `अर्धश्लोक ${pIdx + 1} (पाद ${pIdx * 2 + 1}–${pIdx * 2 + 2})`
                      : `Ardha-Śloka ${pIdx + 1} (Pādas ${pIdx * 2 + 1}–${pIdx * 2 + 2})`
                    : `${medium === 'hi' ? 'पाद' : 'Pāda'} ${pIdx + 1}`;
                  const lineValidations = isHalfAnustup
                    ? scan.padaValidations.slice(pIdx * 2, pIdx * 2 + 2)
                    : scan.padaValidations[pIdx]
                      ? [scan.padaValidations[pIdx]]
                      : [];
                  const lineMatched =
                    lineValidations.length > 0 && lineValidations.every((v) => v.matched);

                  return (
                    <div key={pIdx} className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-code font-bold tabular-nums">
                            {lineLabel} · {pada.length}{' '}
                            {medium === 'hi' ? 'अक्षराणि' : 'syllables'}
                          </span>
                          {lineValidations.length > 0 && (
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                                lineMatched
                                  ? 'bg-[#ECFDF5] text-[#059669]'
                                  : 'bg-[#FEF2F2] text-[#DC2626]'
                              }`}
                            >
                              {lineMatched
                                ? medium === 'hi'
                                  ? '✓ शुद्धम्'
                                  : '✓ Verified'
                                : medium === 'hi'
                                  ? lineValidations.map((v) => v.noteHi).join(' · ')
                                  : lineValidations.map((v) => v.noteEn).join(' · ')}
                            </span>
                          )}
                        </div>
                        <span className="font-code font-extrabold text-[#6D28D9]">
                          {pada.map((s) => s.symbol).join(' ')}
                        </span>
                      </div>
                      <div
                        className={
                          isHalfAnustup
                            ? 'grid grid-cols-4 sm:grid-cols-8 gap-1.5'
                            : 'flex flex-wrap gap-1.5'
                        }
                      >
                        {pada.map((syl, sIdx) => (
                          <motion.div
                            key={sIdx}
                            whileHover={{ y: -3, scale: 1.05 }}
                            transition={SPRING_SNAPPY}
                            title={medium === 'hi' ? syl.reasonHi : syl.reasonEn}
                            className={`rounded-xl border border-b-2 px-2 py-1.5 text-center min-w-[42px] ${
                              syl.weight === 'G'
                                ? 'border-[#93C5FD] border-b-[#2563EB] bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE]/70'
                                : 'border-[#99F6E4] border-b-[#0D9488] bg-gradient-to-b from-[#F0FDFA] to-[#CCFBF1]/60'
                            }`}
                          >
                            <div
                              className={`font-code text-xs font-extrabold ${
                                syl.weight === 'G' ? 'text-[#1D4ED8]' : 'text-[#0F766E]'
                              }`}
                            >
                              {syl.symbol}
                            </div>
                            <div className="font-deva-mula text-lg font-bold text-[#0F172A]">
                              {syl.syllableDeva}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : (
          /* ŚLOKĀNVAYA TAP-TO-ASSEMBLE RECONSTRUCTION WORKBENCH */
          <motion.div
            key="mode-anvaya"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr] items-start"
          >
            <div className="rounded-2xl bg-white border border-[#FECDD3] border-b-2 border-b-[#FDA4AF] p-5 sm:p-6 space-y-6 shadow-xs">
              <div className="rounded-2xl bg-gradient-to-br from-[#FFF1F2]/70 via-[#F8FAFC] to-[#EEF2FF]/70 border border-[#FECDD3] p-4 space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-code text-xs font-extrabold text-[#BE123C]">
                    {selectedVerse.sourceSa}
                  </span>
                  <span className="font-code text-xs font-extrabold text-[#6D28D9]">
                    {selectedVerse.meterName}
                  </span>
                </div>
                <p className="font-deva-mula text-2xl font-bold whitespace-pre-line text-[#0F172A]">
                  {selectedVerse.shlokaDeva}
                </p>
                {showIast && (
                  <p className="text-xs italic whitespace-pre-line text-[#475569]">
                    {selectedVerse.shlokaIast}
                  </p>
                )}
              </div>

              <p
                className={`text-sm font-medium text-[#475569] ${
                  medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                }`}
              >
                {t.kavya.anvayaInstruction}
              </p>

              {/* Constructed Prose Order Tray */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#2563EB]">{t.kavya.proseOrderTray}</p>
                <div className="min-h-[82px] rounded-2xl border-2 border-dashed border-[#93C5FD] bg-[#EFF6FF]/45 p-3 flex flex-wrap gap-2 items-center">
                  {chosenIndices.length === 0 ? (
                    <span className="text-xs text-[#64748B]">
                      {medium === 'hi'
                        ? 'नीचे दिए गए पदच्छेद शब्दों पर क्रमशः क्लिक करें…'
                        : 'Tap word tiles from the Padaccheda bank below in prose order…'}
                    </span>
                  ) : (
                    <AnimatePresence>
                      {chosenIndices.map((origIdx, pos) => {
                        const tok = selectedVerse.anvayaOrder[origIdx];
                        return (
                          <motion.button
                            key={`${origIdx}-${pos}`}
                            layout
                            initial={{ opacity: 0, scale: 0.85, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={SPRING_BOUNCY}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.94 }}
                            type="button"
                            onClick={() => {
                              setChosenIndices((prev) => prev.filter((_, i) => i !== pos));
                              setAnvayaChecked(false);
                            }}
                            className="rounded-xl border border-[#2563EB] border-b-2 bg-gradient-to-b from-white to-[#DBEAFE] px-3.5 py-2 text-left shadow-xs"
                          >
                            <div className="font-deva-mula text-lg font-bold text-[#0F172A]">
                              {tok.wordDeva}
                            </div>
                            <div className="font-code text-[10px] font-extrabold text-[#1D4ED8]">
                              {tok.roleTag}
                            </div>
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                  )}
                </div>
              </div>

              {/* Tactile Padaccheda Word Tile Bank */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#475569]">{t.kavya.padacchedaBank}</p>
                <div className="flex flex-wrap gap-2.5">
                  {shuffledBank.map(({ tok, origIdx }) => {
                    const used = chosenIndices.includes(origIdx);
                    return (
                      <motion.button
                        key={origIdx}
                        type="button"
                        disabled={used}
                        whileHover={!used ? { y: -2, scale: 1.03 } : undefined}
                        whileTap={!used ? { scale: 0.94 } : undefined}
                        transition={SPRING_SNAPPY}
                        onClick={() => {
                          setChosenIndices((prev) => [...prev, origIdx]);
                          setAnvayaChecked(false);
                        }}
                        className={`rounded-xl border border-b-2 px-4 py-2.5 text-left transition-colors ${
                          used
                            ? 'border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8] opacity-55'
                            : 'border-[#FDA4AF] border-b-[#E11D48] bg-white text-[#0F172A] shadow-2xs hover:bg-[#FFF1F2]/60'
                        }`}
                      >
                        <div className="font-deva-mula text-lg font-bold">{tok.wordDeva}</div>
                        <div className="text-[11px] text-[#475569]">
                          {medium === 'hi' ? tok.meaningHi : tok.meaningEn}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setAnvayaChecked(true)}
                  className="rounded-xl bg-gradient-to-r from-[#E11D48] to-[#DB2777] border-b-4 border-[#9F1239] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-105"
                >
                  {t.kavya.anvayaCheck}
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setChosenIndices([]);
                    setAnvayaChecked(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-bold text-[#475569] hover:text-[#0F172A]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.kavya.anvayaReset}</span>
                </motion.button>
              </div>

              <AnimatePresence>
                {anvayaRes && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={SPRING_SNAPPY}
                    role="status"
                    className={`rounded-xl border p-4 flex items-start gap-3 ${
                      anvayaRes.valid
                        ? 'border-[#6EE7B7] bg-[#ECFDF5]'
                        : 'border-[#FCA5A5] bg-[#FEF2F2]'
                    }`}
                  >
                    {anvayaRes.valid ? (
                      <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p
                        className={`text-xs font-extrabold ${
                          anvayaRes.valid ? 'text-[#059669]' : 'text-[#DC2626]'
                        }`}
                      >
                        {anvayaRes.valid ? t.desk.verifiedLabel : t.desk.diagnosticLabel} (
                        {anvayaRes.matchedPositions}/{anvayaRes.totalPositions})
                      </p>
                      <p
                        className={`text-sm font-medium ${
                          anvayaRes.valid ? 'text-[#065F46]' : 'text-[#991B1B]'
                        } ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}
                      >
                        {medium === 'hi' ? anvayaRes.feedbackHi : anvayaRes.feedbackEn}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Ṭīkā Analytical Card */}
            <aside className="rounded-2xl bg-white border border-[#DDD6FE] border-b-2 border-b-[#C4B5FD] p-5 sm:p-6 space-y-5 shadow-xs">
              <h2 className="text-xs font-extrabold text-[#6D28D9] border-b border-[#E2E8F0] pb-2">
                {t.desk.tikaHeader}
              </h2>
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#64748B]">
                  {medium === 'hi' ? 'पदच्छेदः' : 'Padaccheda'}
                </p>
                <p className="font-deva-mula text-lg font-bold text-[#0F172A]">
                  {selectedVerse.padacchedaDeva}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-[#64748B]">
                  {medium === 'hi' ? 'अलङ्कारः' : 'Alaṅkāra (Poetic Figure)'}
                </p>
                <p
                  className={`text-sm font-bold text-[#BE123C] ${
                    medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                  }`}
                >
                  {medium === 'hi' ? selectedVerse.alankaraHi : selectedVerse.alankaraEn}
                </p>
              </div>

              <div className="space-y-1 border-t border-[#E2E8F0] pt-4">
                <p className="text-xs font-bold text-[#64748B]">
                  {medium === 'hi' ? 'भावार्थः' : 'Scholarly Translation'}
                </p>
                <p
                  className={`text-sm leading-relaxed text-[#0F172A] ${
                    medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                  }`}
                >
                  {medium === 'hi' ? selectedVerse.translationHi : selectedVerse.translationEn}
                </p>
              </div>
            </aside>
        </motion.div>
      )}
    </section>
  );
};

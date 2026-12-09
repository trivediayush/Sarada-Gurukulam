import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Volume2 } from 'lucide-react';
import { KAVYA_EXERCISES } from '../data/sutrasAndKavya';
import { useMedium } from '../context/MediumContext';
import { scanChandas, validateAnvaya } from '../engine/kavyaAnalyzer';
import { playMeteredChant } from '../utils/audioChant';
import { MandalaMetreIcon } from './YantraIcons';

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
      {/* Midnight Navy Stage Banner */}
      <header className="rounded-2xl bg-[#1E293B] border-b-4 border-[#0F172A] p-5 sm:p-6 text-white">
        <p className="font-deva-mula text-sm text-[#38BDF8]">
          काव्यशास्त्रम् · छन्दःपरीक्षणं श्लोकान्वयश्च
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance]">
          {t.kavya.heading}
        </h1>
        <p
          className={`mt-1 max-w-2xl text-xs sm:text-sm text-white/80 ${
            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
          }`}
        >
          {t.kavya.subtitle}
        </p>
      </header>

      {/* Mode Switcher + Verse Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-2 border border-[#E2E8F0]">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setMode('chandas')}
            aria-pressed={mode === 'chandas'}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'chandas'
                ? 'bg-[#EA580C] text-white'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
            }`}
          >
            {t.kavya.tabChandas}
          </button>
          <button
            type="button"
            onClick={() => setMode('anvaya')}
            aria-pressed={mode === 'anvaya'}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'anvaya'
                ? 'bg-[#EA580C] text-white'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
            }`}
          >
            {t.kavya.tabAnvaya}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {KAVYA_EXERCISES.map((ex) => {
            const active = selectedVerse.id === ex.id;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleSelectVerse(ex.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#111827]'
                }`}
              >
                {medium === 'hi' ? ex.sourceHi : ex.sourceEn}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'chandas' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr] items-start">
          {/* Left Verse Input & Lakṣaṇa */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="chandas-verse-input" className="block text-xs font-bold text-[#475569]">
                {t.kavya.verseInputLabel}
              </label>
              <textarea
                id="chandas-verse-input"
                rows={4}
                value={verseText}
                onChange={(e) => setVerseText(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 font-deva-mula text-xl text-[#111827] focus:border-[#EA580C] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8]">
                  <MandalaMetreIcon className="w-4 h-4" />
                  {t.kavya.meterIdentified}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const firstPadaWeights = scan.padas[0]?.map((s) => s.weight) ?? [];
                    playMeteredChant(firstPadaWeights);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] border-b-2 border-[#115E59] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0D655E] active:translate-y-0.5 transition-all"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{medium === 'hi' ? 'छन्द-लय सुनें' : 'Chant Meter'}</span>
                </button>
              </div>
              <p className="text-xl font-extrabold text-[#111827]">
                {medium === 'hi' ? scan.identifiedMeterHi : scan.identifiedMeter}
              </p>
              <p className="font-deva-mula text-base font-bold text-[#EA580C]">
                {scan.lakshanaSutra}
              </p>
              <p
                className={`text-xs text-[#475569] ${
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
                    <div
                      key={i}
                      className="rounded-xl border border-[#BFDBFE] bg-[#F8FAFC] px-3 py-1.5 text-center"
                    >
                      <div className="font-deva-mula text-base font-bold text-[#1D4ED8]">
                        {g.nameSa} ({g.code})
                      </div>
                      <div className="font-code text-xs font-bold text-[#111827]">{g.pattern}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Pāda-by-Pāda Laghu / Guru Scansion Plate */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <h2 className="text-xs font-extrabold text-[#1D4ED8]">{t.kavya.syllableBreakdown}</h2>
              <span className="font-code text-xs font-semibold text-[#475569]">
                U = Laghu (1 mātrā) · — = Guru (2 mātrās)
              </span>
            </div>

            <div className="space-y-5">
              {scan.padas.map((pada, pIdx) => {
                const isHalfAnustup = pada.length === 16;
                const lineLabel = isHalfAnustup
                  ? medium === 'hi'
                    ? `अर्धश्लोक ${pIdx + 1} (पाद ${pIdx * 2 + 1}–${pIdx * 2 + 2})`
                    : `Ardha-Śloka ${pIdx + 1} (Pādas ${pIdx * 2 + 1}–${pIdx * 2 + 2})`
                  : `${medium === 'hi' ? 'पाद' : 'Pāda'} ${pIdx + 1}`;

                return (
                  <div key={pIdx} className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                      <span className="font-code font-bold tabular-nums">
                        {lineLabel} · {pada.length}{' '}
                        {medium === 'hi' ? 'अक्षराणि' : 'syllables'}
                      </span>
                      <span className="font-code font-bold text-[#1D4ED8]">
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
                        <div
                          key={sIdx}
                          title={medium === 'hi' ? syl.reasonHi : syl.reasonEn}
                          className={`rounded-xl border px-2 py-1.5 text-center min-w-[42px] ${
                            syl.weight === 'G'
                              ? 'border-[#1D4ED8]/40 bg-[#EFF6FF]'
                              : 'border-[#E2E8F0] bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="font-code text-xs font-bold text-[#1D4ED8]">
                            {syl.symbol}
                          </div>
                          <div className="font-deva-mula text-lg font-bold text-[#111827]">
                            {syl.syllableDeva}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* ŚLOKĀNVAYA TAP-TO-ASSEMBLE RECONSTRUCTION WORKBENCH */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr] items-start">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-6">
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-code text-xs font-bold text-[#0F766E]">
                  {selectedVerse.sourceSa}
                </span>
                <span className="font-code text-xs font-bold text-[#1D4ED8]">
                  {selectedVerse.meterName}
                </span>
              </div>
              <p className="font-deva-mula text-2xl font-bold whitespace-pre-line text-[#111827]">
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
              <p className="text-xs font-extrabold text-[#1D4ED8]">{t.kavya.proseOrderTray}</p>
              <div className="min-h-[76px] rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3 flex flex-wrap gap-2 items-center">
                {chosenIndices.length === 0 ? (
                  <span className="text-xs text-[#64748B]">
                    {medium === 'hi'
                      ? 'नीचे दिए गए पदच्छेद शब्दों पर क्रमशः क्लिक करें…'
                      : 'Tap word tiles from the Padaccheda bank below in prose order…'}
                  </span>
                ) : (
                  chosenIndices.map((origIdx, pos) => {
                    const tok = selectedVerse.anvayaOrder[origIdx];
                    return (
                      <button
                        key={`${origIdx}-${pos}`}
                        type="button"
                        onClick={() => {
                          setChosenIndices((prev) => prev.filter((_, i) => i !== pos));
                          setAnvayaChecked(false);
                        }}
                        className="rounded-xl border border-[#1D4ED8] border-b-2 bg-[#EFF6FF] px-3.5 py-2 text-left active:translate-y-0.5 transition-all"
                      >
                        <div className="font-deva-mula text-lg font-bold text-[#111827]">
                          {tok.wordDeva}
                        </div>
                        <div className="font-code text-[10px] font-bold text-[#1D4ED8]">
                          {tok.roleTag}
                        </div>
                      </button>
                    );
                  })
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
                    <button
                      key={origIdx}
                      type="button"
                      disabled={used}
                      onClick={() => {
                        setChosenIndices((prev) => [...prev, origIdx]);
                        setAnvayaChecked(false);
                      }}
                      className={`rounded-xl border border-b-2 px-4 py-2.5 text-left transition-all ${
                        used
                          ? 'border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8] opacity-55'
                          : 'border-slate-300 bg-white text-[#111827] shadow-2xs hover:bg-slate-50 active:translate-y-0.5'
                      }`}
                    >
                      <div className="font-deva-mula text-lg font-bold">{tok.wordDeva}</div>
                      <div className="text-[11px] text-[#475569]">
                        {medium === 'hi' ? tok.meaningHi : tok.meaningEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setAnvayaChecked(true)}
                className="rounded-xl bg-[#EA580C] border-b-4 border-[#9A3412] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C] active:translate-y-0.5 transition-all"
              >
                {t.kavya.anvayaCheck}
              </button>
              <button
                type="button"
                onClick={() => {
                  setChosenIndices([]);
                  setAnvayaChecked(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-bold text-[#475569] hover:text-[#111827]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.kavya.anvayaReset}</span>
              </button>
            </div>

            {anvayaRes && (
              <div
                role="status"
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  anvayaRes.valid
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                    : 'border-[#FECACA] bg-[#FEF2F2]'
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
              </div>
            )}
          </div>

          {/* Right Ṭīkā Analytical Card */}
          <aside className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
            <h2 className="text-xs font-extrabold text-[#1D4ED8] border-b border-[#E2E8F0] pb-2">
              {t.desk.tikaHeader}
            </h2>
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#64748B]">
                {medium === 'hi' ? 'पदच्छेदः' : 'Padaccheda'}
              </p>
              <p className="font-deva-mula text-lg font-bold text-[#111827]">
                {selectedVerse.padacchedaDeva}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-[#64748B]">
                {medium === 'hi' ? 'अलङ्कारः' : 'Alaṅkāra (Poetic Figure)'}
              </p>
              <p
                className={`text-sm font-semibold text-[#0F766E] ${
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
                className={`text-sm leading-relaxed text-[#111827] ${
                  medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                }`}
              >
                {medium === 'hi' ? selectedVerse.translationHi : selectedVerse.translationEn}
              </p>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};

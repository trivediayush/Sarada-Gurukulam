import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useMedium } from '../context/MediumContext';
import { MAHESHVARA_SUTRAS, computePratyahara } from '../engine/shiksha';
import {
  SAMASA_CATALOG,
  applySandhi,
  conjugateTinanta,
  declineSubanta,
  deriveNicCausative,
  splitSandhi,
  validateSamasaVigraha,
  type LakaraKey,
  type PadaKey,
  type SubantaParadigm,
} from '../engine/vyakarana';
import { phoneticToDevanagari } from '../engine/transliterate';

type LabTab = 'maheshvara' | 'sandhi' | 'subanta' | 'samasa';

export const VyakaranaWorkbench: React.FC = () => {
  const { medium, showIast, t } = useMedium();
  const [labTab, setLabTab] = useState<LabTab>('maheshvara');

  // Pratyāhāra state
  const [pratInput, setPratInput] = useState('अच्');
  const pratResult = computePratyahara(pratInput);

  // Sandhi Joiner & Splitter state
  const [sandhiFirst, setSandhiFirst] = useState('देव');
  const [sandhiSecond, setSandhiSecond] = useState('इन्द्रः');
  const sandhiRes = applySandhi(
    phoneticToDevanagari(sandhiFirst),
    phoneticToDevanagari(sandhiSecond),
  );
  const [splitWord, setSplitWord] = useState('देवेन्द्रः');
  const splitCandidates = splitSandhi(phoneticToDevanagari(splitWord));

  // Subanta, Tiṅanta & Ṇic state
  const [subStem, setSubStem] = useState('राम');
  const [subParadigm, setSubParadigm] = useState<SubantaParadigm>('masculine_a');
  const subantaRows = declineSubanta(phoneticToDevanagari(subStem) || 'राम', subParadigm);

  const [tinStem, setTinStem] = useState('पठ');
  const [tinLakara, setTinLakara] = useState<LakaraKey>('lat');
  const [tinPada, setTinPada] = useState<PadaKey>('parasmaipada');
  const tinantaRows = conjugateTinanta(phoneticToDevanagari(tinStem) || 'पठ', tinLakara, tinPada);

  const [nicRoot, setNicRoot] = useState('पठ्');
  const nicResult = deriveNicCausative(phoneticToDevanagari(nicRoot) || 'पठ्');

  // Samāsa state + Tactile Vigraha-vākya Word Tiles
  const [selectedSamasa, setSelectedSamasa] = useState(SAMASA_CATALOG[0].compound);
  const [vigrahaInput, setVigrahaInput] = useState('');
  const [samasaResult, setSamasaResult] = useState<{ valid: boolean; expected: string } | null>(
    null,
  );

  const activeSamasaItem =
    SAMASA_CATALOG.find((s) => s.compound === selectedSamasa) ?? SAMASA_CATALOG[0];

  const vigrahaWordTiles = useMemo(() => {
    const words = activeSamasaItem.vigraha.split(/\s+/).filter(Boolean);
    return [...words].sort((a, b) => a.localeCompare(b));
  }, [activeSamasaItem]);

  const tabs: Array<{ id: LabTab; labelEn: string; labelHi: string }> = [
    { id: 'maheshvara', labelEn: 'Māheśvara & Pratyāhāra', labelHi: 'माहेश्वर व प्रत्याहार' },
    { id: 'sandhi', labelEn: 'Sandhi Engine', labelHi: 'सन्धि यन्त्र' },
    { id: 'subanta', labelEn: 'Subanta, Tiṅanta & Ṇic', labelHi: 'सुबन्त, तिङन्त व णिच्' },
    { id: 'samasa', labelEn: 'Samāsa Vigraha', labelHi: 'समास विग्रह' },
  ];

  return (
    <section className="space-y-6">
      {/* Deep Peacock Teal Banner */}
      <header className="rounded-2xl bg-[#0F766E] border-b-4 border-[#115E59] p-5 sm:p-6 text-white">
        <p className="font-deva-mula text-sm text-white/85">
          व्याकरणशास्त्रम् · निश्चयात्मक-पाणिनीय-प्रक्रियायन्त्रम्
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance]">
          {t.vyakarana.heading}
        </h1>
        <p
          className={`mt-1 max-w-2xl text-xs sm:text-sm text-white/85 ${
            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
          }`}
        >
          {t.vyakarana.subtitle}
        </p>
      </header>

      {/* Clean Segmented Sub-lab Switcher */}
      <nav
        aria-label="Vyākaraṇa workbench modules"
        className="flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 border border-[#E2E8F0]"
      >
        {tabs.map((tab) => {
          const active = labTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLabTab(tab.id)}
              aria-pressed={active}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#EA580C] text-white shadow-2xs'
                  : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
              }`}
            >
              {medium === 'hi' ? tab.labelHi : tab.labelEn}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: MĀHEŚVARA SŪTRAS & PRATYĀHĀRA ENGINE */}
      {labTab === 'maheshvara' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr] items-start">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="pratyahara-input" className="block text-xs font-extrabold text-[#1D4ED8]">
                {t.vyakarana.pratyaharaPrompt}
              </label>
              <input
                id="pratyahara-input"
                type="text"
                value={pratInput}
                onChange={(e) => setPratInput(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 font-deva-mula text-2xl text-[#111827] focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['अच्', 'हल्', 'इक्', 'यण्', 'एच्', 'अक्', 'जश्', 'खर्', 'झल्', 'शल्'].map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPratInput(preset)}
                    className={`rounded-xl border px-3 py-1 font-deva-mula text-base font-bold transition-all ${
                      pratInput === preset
                        ? 'border-[#EA580C] border-b-2 border-b-[#9A3412] bg-[#EA580C] text-white'
                        : 'border-[#CBD5E1] border-b-2 bg-white text-[#111827] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {preset}
                  </button>
                ),
              )}
            </div>

            {pratResult.valid ? (
              <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/70 p-4 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#BFDBFE] pb-2">
                  <span className="font-deva-mula text-2xl font-bold text-[#EA580C]">
                    {pratResult.pratyaharaDeva}
                  </span>
                  <span className="font-code text-xs font-bold text-[#1D4ED8] tabular-nums">
                    {pratResult.phonemesDeva.length}{' '}
                    {medium === 'hi' ? 'वर्णाः' : 'phonemes'} · Sūtras{' '}
                    {pratResult.sutraSpan[0]}–
                    {pratResult.sutraSpan[pratResult.sutraSpan.length - 1]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {pratResult.phonemesDeva.map((ph, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-3 py-1.5 text-center"
                    >
                      <div className="font-deva-mula text-xl font-bold text-[#111827]">{ph}</div>
                      {showIast && (
                        <div className="font-code text-[11px] text-[#475569]">
                          {pratResult.phonemesIast[idx]}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs font-medium text-[#991B1B]">
                {medium === 'hi'
                  ? 'यह मान्य पाणिनीय प्रत्याहार नहीं है। आदि वर्ण तथा परवर्ती इत्-संज्ञक हल् (जैसे अच्, यण्, जश्) प्रविष्ट करें।'
                  : 'Not a valid Māheśvara Pratyāhāra. Combine an initial phoneme with a subsequent It-marker (e.g., अच्, हल्, यण्, जश्).'}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-3">
            <h2 className="text-xs font-extrabold text-[#0F766E] border-b border-[#E2E8F0] pb-2">
              चतुर्दश माहेश्वरसूत्राणि · 14 Māheśvara Sūtras
            </h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {MAHESHVARA_SUTRAS.map((s) => {
                const highlighted = pratResult.valid && pratResult.sutraSpan.includes(s.index);
                return (
                  <div
                    key={s.index}
                    className={`flex items-baseline justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                      highlighted
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="font-code text-xs font-bold text-[#64748B] tabular-nums">
                      {String(s.index).padStart(2, '0')}.
                    </span>
                    <span className="font-deva-mula text-xl font-bold text-[#111827] flex-1">
                      {s.devanagari}
                    </span>
                    <span className="font-code text-[11px] font-bold text-[#EA580C]">
                      इत् {s.itMarkerDeva}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SANDHI JOINER & RULE-TAGGED SPLITTER */}
      {labTab === 'sandhi' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
            <h2 className="text-xs font-extrabold text-[#0F766E] border-b border-[#E2E8F0] pb-2">
              सन्धि-योजनम् · Deterministic Pāṇinian Sandhi Joiner
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="sandhi-first" className="text-xs font-bold text-[#475569]">
                  {t.vyakarana.sandhiFirst}
                </label>
                <input
                  id="sandhi-first"
                  type="text"
                  value={sandhiFirst}
                  onChange={(e) => setSandhiFirst(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-deva-mula text-xl text-[#111827] focus:border-[#EA580C] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="sandhi-second" className="text-xs font-bold text-[#475569]">
                  {t.vyakarana.sandhiSecond}
                </label>
                <input
                  id="sandhi-second"
                  type="text"
                  value={sandhiSecond}
                  onChange={(e) => setSandhiSecond(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-deva-mula text-xl text-[#111827] focus:border-[#EA580C] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                ['देव', 'इन्द्रः'],
                ['इति', 'आदि'],
                ['विद्या', 'आलयः'],
                ['सदा', 'एव'],
                ['वाक्', 'ईशः'],
                ['सत्', 'चित्'],
                ['रामः', 'अपि'],
              ].map(([a, b]) => (
                <button
                  key={`${a}+${b}`}
                  type="button"
                  onClick={() => {
                    setSandhiFirst(a);
                    setSandhiSecond(b);
                  }}
                  className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-2.5 py-1 font-deva-mula text-sm font-bold text-[#111827] hover:bg-[#F8FAFC] active:translate-y-0.5 transition-all"
                >
                  {a} + {b}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-5 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-deva-mula text-3xl font-bold text-[#111827]">
                  {sandhiRes.joinedDeva}
                </p>
                <span className="font-code text-xs font-bold text-[#1D4ED8]">
                  {sandhiRes.sandhiType}
                </span>
              </div>
              {showIast && <p className="text-sm italic text-[#475569]">{sandhiRes.joinedIast}</p>}
              <p className="font-deva-mula text-base font-bold text-[#EA580C]">
                [{sandhiRes.sutraId}] {sandhiRes.sutraDeva}
              </p>
              <p
                className={`text-sm text-[#111827] ${
                  medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                }`}
              >
                {medium === 'hi' ? sandhiRes.ruleHi : sandhiRes.ruleEn}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
            <h2 className="text-xs font-extrabold text-[#1D4ED8] border-b border-[#E2E8F0] pb-2">
              सन्धिविच्छेदः · Rule-Tagged Padaccheda Analyzer
            </h2>

            <div className="space-y-1">
              <label htmlFor="sandhi-split-input" className="text-xs font-bold text-[#475569]">
                {t.vyakarana.sandhiSplitPrompt}
              </label>
              <input
                id="sandhi-split-input"
                type="text"
                value={splitWord}
                onChange={(e) => setSplitWord(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-deva-mula text-xl text-[#111827] focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['देवेन्द्रः', 'इत्यादि', 'विद्यालयः', 'सदैव', 'वागीशः', 'रामोऽपि', 'सच्चित्', 'स्वागतम्'].map(
                (w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSplitWord(w)}
                    className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-2.5 py-1 font-deva-mula text-sm font-bold text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    {w}
                  </button>
                ),
              )}
            </div>

            <div className="space-y-2.5">
              {splitCandidates.length > 0 ? (
                splitCandidates.map((cand, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-deva-mula text-2xl font-bold text-[#111827]">
                        {cand.firstDeva} + {cand.secondDeva}
                      </span>
                      <span className="font-code text-xs font-bold text-[#1D4ED8]">
                        {cand.sandhiType}
                      </span>
                    </div>
                    <p className="font-deva-mula text-sm font-bold text-[#EA580C]">
                      [{cand.sutraId}] {cand.sutraDeva}
                    </p>
                    <p
                      className={`text-xs text-[#475569] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      {medium === 'hi' ? cand.explanationHi : cand.explanationEn}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#64748B]">
                  {medium === 'hi'
                    ? 'कोई सन्धि-विच्छेद विकल्प नहीं मिला।'
                    : 'No standard Sandhi junction detected in this word.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SUBANTA (AJANTA + HALANTA), TIṄANTA & ṆIC CAUSATIVE */}
      {labTab === 'subanta' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
          {/* Subanta Decliner */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-4">
            <div className="space-y-3 border-b border-[#E2E8F0] pb-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                  <label htmlFor="subanta-stem" className="text-xs font-extrabold text-[#0F766E]">
                    {t.vyakarana.subantaStem} (अजन्त-हलन्त-सुबन्तम्)
                  </label>
                  <input
                    id="subanta-stem"
                    type="text"
                    value={subStem}
                    onChange={(e) => setSubStem(e.target.value)}
                    className="w-40 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-deva-mula text-xl text-[#111827]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['masculine_a', 'राम (अ-पुँ.)', 'राम'],
                    ['feminine_aa', 'लता (आ-स्त्री.)', 'लता'],
                    ['neuter_a', 'फल (अ-नपुं.)', 'फल'],
                    ['masculine_i', 'हरि (इ-पुँ.)', 'हरि'],
                    ['masculine_u', 'गुरु (उ-पुँ.)', 'गुरु'],
                    ['halanta_an', 'राजन् (अन्)', 'राजन्'],
                    ['halanta_at', 'भवत् (अत्)', 'भवत्'],
                    ['halanta_as', 'मनस् (अस्)', 'मनस्'],
                    ['halanta_c', 'वाच् (च्)', 'वाच्'],
                  ] as const
                ).map(([key, label, sample]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSubParadigm(key);
                      setSubStem(sample);
                    }}
                    className={`rounded-xl border px-2.5 py-1 text-xs font-bold transition-all ${
                      subParadigm === key
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#111827]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-bold text-[#475569]">
                    <th className="px-3 py-2.5">विभक्तिः</th>
                    <th className="px-3 py-2.5">एकवचनम्</th>
                    <th className="px-3 py-2.5">द्विवचनम्</th>
                    <th className="px-3 py-2.5">बहुवचनम्</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {subantaRows.map((row) => (
                    <tr key={row.vibhakti} className="hover:bg-[#F8FAFC]/80">
                      <td className="px-3 py-2">
                        <div className="font-deva-mula text-sm font-bold text-[#1D4ED8]">
                          {row.nameSa}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {medium === 'hi' ? row.roleHi : row.roleEn}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-deva-mula text-lg text-[#111827]">
                        {row.ekavacana}
                      </td>
                      <td className="px-3 py-2 font-deva-mula text-lg text-[#111827]">
                        {row.dvivacana}
                      </td>
                      <td className="px-3 py-2 font-deva-mula text-lg text-[#111827]">
                        {row.bahuvacana}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tiṅanta Conjugator + Ṇic Causative */}
          <div className="space-y-6">
            <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div className="space-y-1">
                  <label htmlFor="tinanta-stem" className="text-xs font-extrabold text-[#0F766E]">
                    {t.vyakarana.tinantaStem} (तिङन्तम्)
                  </label>
                  <input
                    id="tinanta-stem"
                    type="text"
                    value={tinStem}
                    onChange={(e) => setTinStem(e.target.value)}
                    className="w-36 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-deva-mula text-xl text-[#111827]"
                  />
                </div>

                <div className="flex gap-1.5">
                  {(
                    [
                      ['parasmaipada', 'परस्मैपदम्', 'पठ'],
                      ['atmanepada', 'आत्मनेपदम्', 'सेव'],
                    ] as const
                  ).map(([pada, lbl, sample]) => (
                    <button
                      key={pada}
                      type="button"
                      onClick={() => {
                        setTinPada(pada);
                        setTinStem(sample);
                      }}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                        tinPada === pada
                          ? 'border-[#EA580C] bg-[#EA580C] text-white'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['lat', 'लट् (Present)'],
                    ['lrt', 'लृट् (Future)'],
                    ['lan', 'लङ् (Past)'],
                    ['lot', 'लोट् (Imperative)'],
                    ['vidhilin', 'विधिलिङ् (Optative)'],
                    ['lit', 'लिट् (Perfect)'],
                  ] as const
                ).map(([lak, lbl]) => (
                  <button
                    key={lak}
                    type="button"
                    onClick={() => setTinLakara(lak)}
                    className={`rounded-xl border px-2.5 py-1 text-xs font-bold transition-colors ${
                      tinLakara === lak
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-bold text-[#475569]">
                      <th className="px-3 py-2.5">पुरुषः</th>
                      <th className="px-3 py-2.5">एकवचनम्</th>
                      <th className="px-3 py-2.5">द्विवचनम्</th>
                      <th className="px-3 py-2.5">बहुवचनम्</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {tinantaRows.map((row) => (
                      <tr key={row.purushaSa}>
                        <td className="px-3 py-2.5">
                          <div className="font-deva-mula text-sm font-bold text-[#1D4ED8]">
                            {row.purushaSa}
                          </div>
                          <div className="text-[11px] text-[#64748B]">
                            {medium === 'hi' ? row.purushaHi : row.purushaEn}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-deva-mula text-lg text-[#111827]">
                          {row.ekavacana}
                        </td>
                        <td className="px-3 py-2.5 font-deva-mula text-lg text-[#111827]">
                          {row.dvivacana}
                        </td>
                        <td className="px-3 py-2.5 font-deva-mula text-lg text-[#111827]">
                          {row.bahuvacana}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ṇic Causative Derivation Card */}
            <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-2">
                <h3 className="text-xs font-extrabold text-[#EA580C]">
                  णिजन्त-प्रक्रिया · Ṇic Causative Engine (3.1.26)
                </h3>
                <span className="font-code text-[11px] font-bold text-[#1D4ED8]">
                  {nicResult.sutraRef}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="nic-root-input" className="text-xs font-bold text-[#475569]">
                  {medium === 'hi' ? 'धातुः:' : 'Dhātu:'}
                </label>
                <input
                  id="nic-root-input"
                  type="text"
                  value={nicRoot}
                  onChange={(e) => setNicRoot(e.target.value)}
                  className="w-28 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1 font-deva-mula text-lg text-[#111827]"
                />
                {['पठ्', 'कृ', 'गम्', 'भू', 'लिख्', 'दृश्', 'श्रु'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNicRoot(r)}
                    className={`rounded-xl border px-2.5 py-1 font-deva-mula text-sm font-bold ${
                      nicRoot === r
                        ? 'border-[#EA580C] bg-[#EA580C] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 px-4 py-3 flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-deva-mula text-2xl font-bold text-[#111827]">
                    {nicResult.causativeDeva}
                  </span>
                  {showIast && (
                    <span className="text-sm italic text-[#475569]">
                      ({nicResult.causativeIast})
                    </span>
                  )}
                </div>
                <p
                  className={`text-xs text-[#475569] ${
                    medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                  }`}
                >
                  {medium === 'hi' ? nicResult.noteHi : nicResult.noteEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SAMĀSA VIGRAHA-VĀKYA BUILDER WITH TACTILE TILES */}
      {labTab === 'samasa' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.25fr] items-start">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] overflow-hidden divide-y divide-[#E2E8F0]">
            {SAMASA_CATALOG.map((item) => {
              const active = item.compound === selectedSamasa;
              return (
                <button
                  key={item.compound}
                  type="button"
                  onClick={() => {
                    setSelectedSamasa(item.compound);
                    setVigrahaInput('');
                    setSamasaResult(null);
                  }}
                  className={`w-full px-5 py-3.5 text-left transition-colors ${
                    active ? 'bg-[#FFF7ED]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-deva-mula text-2xl font-bold text-[#111827]">
                      {item.compound}
                    </span>
                    <span className="font-code text-xs font-bold text-[#1D4ED8]">
                      {item.sutraId}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#0F766E]">{item.samasaType}</p>
                  <p
                    className={`mt-0.5 text-xs text-[#475569] ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
                    {medium === 'hi' ? item.meaningHi : item.meaningEn}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-5">
            <div className="border-b border-[#E2E8F0] pb-4 space-y-1">
              <span className="font-code text-xs font-bold text-[#1D4ED8]">
                [{activeSamasaItem.sutraId}] {activeSamasaItem.sutraDeva}
              </span>
              <h2 className="font-deva-mula text-3xl sm:text-4xl font-bold text-[#111827]">
                {activeSamasaItem.compound}
              </h2>
              {showIast && <p className="text-sm italic text-[#475569]">{activeSamasaItem.iast}</p>}
            </div>

            {/* Tactile Tap-to-Assemble Vigraha Word Tiles */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#475569]">
                  {medium === 'hi'
                    ? 'विग्रह-पद स्पर्श कर जोड़ें:'
                    : 'Tap tiles to construct Vigraha-vākya:'}
                </span>
                {vigrahaInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setVigrahaInput('');
                      setSamasaResult(null);
                    }}
                    className="inline-flex items-center gap-1 font-bold text-[#64748B] hover:text-[#111827]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{medium === 'hi' ? 'पुनः' : 'Clear'}</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {vigrahaWordTiles.map((tok, idx) => (
                  <button
                    key={`${tok}-${idx}`}
                    type="button"
                    onClick={() => {
                      setVigrahaInput((prev) => (prev ? `${prev} ${tok}` : tok));
                      setSamasaResult(null);
                    }}
                    className="rounded-xl bg-white border border-slate-300 border-b-2 px-4 py-2 font-deva-mula text-lg font-bold text-[#111827] shadow-2xs hover:bg-slate-50 active:translate-y-0.5 transition-all"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="vigraha-input" className="block text-xs font-bold text-[#475569]">
                {t.vyakarana.samasaPrompt}
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="vigraha-input"
                  type="text"
                  value={vigrahaInput}
                  onChange={(e) => {
                    setVigrahaInput(e.target.value);
                    setSamasaResult(null);
                  }}
                  placeholder={activeSamasaItem.vigraha}
                  className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 font-deva-mula text-xl text-[#111827] focus:border-[#EA580C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = validateSamasaVigraha(
                      activeSamasaItem.compound,
                      phoneticToDevanagari(vigrahaInput),
                    );
                    setSamasaResult({
                      valid: res.valid,
                      expected: activeSamasaItem.vigraha,
                    });
                  }}
                  className="rounded-xl bg-[#EA580C] border-b-4 border-[#9A3412] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C] active:translate-y-0.5 transition-all whitespace-nowrap"
                >
                  {t.vyakarana.samasaCheckBtn}
                </button>
              </div>
            </div>

            {samasaResult && (
              <div
                role="status"
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  samasaResult.valid
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                    : 'border-[#FECACA] bg-[#FEF2F2]'
                }`}
              >
                {samasaResult.valid ? (
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p
                    className={`text-xs font-extrabold ${
                      samasaResult.valid ? 'text-[#059669]' : 'text-[#DC2626]'
                    }`}
                  >
                    {samasaResult.valid ? t.desk.verifiedLabel : t.desk.diagnosticLabel}
                  </p>
                  <p className="font-deva-mula text-xl font-bold text-[#111827]">
                    {medium === 'hi' ? 'मानक विग्रहः:' : 'Canonical Vigraha:'}{' '}
                    {samasaResult.expected}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useMedium } from '../context/MediumContext';
import { UCCARANA_STHANAS, diagnoseHindiInterference } from '../engine/shiksha';
import { phoneticToDevanagari, transliterate } from '../engine/transliterate';
import { DevanagariWritingLab } from './DevanagariWritingLab';
import { PronunciationLab } from './PronunciationLab';

interface TractPoint {
  id: string;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
  shortSa: string;
  shortEn: string;
}

const TRACT_POINTS: TractPoint[] = [
  { id: 'dantoshtha', cx: 112, cy: 110, labelX: 28, labelY: 96, shortSa: 'नासिका / दन्तोष्ठ', shortEn: 'Nasal / Labiodental' },
  { id: 'murdhan', cx: 192, cy: 132, labelX: 222, labelY: 108, shortSa: 'मूर्धा', shortEn: 'Mūrdhā (Retroflex)' },
  { id: 'talu', cx: 226, cy: 156, labelX: 254, labelY: 148, shortSa: 'तालु', shortEn: 'Tālu (Palatal)' },
  { id: 'danta', cx: 138, cy: 162, labelX: 24, labelY: 158, shortSa: 'दन्त', shortEn: 'Danta (Dental)' },
  { id: 'oshtha', cx: 108, cy: 184, labelX: 24, labelY: 204, shortSa: 'ओष्ठ', shortEn: 'Oṣṭha (Labial)' },
  { id: 'kantha', cx: 244, cy: 232, labelX: 266, labelY: 238, shortSa: 'कण्ठः', shortEn: 'Kaṇṭha (Velar/Throat)' },
];

export const SikshaLipiStudio: React.FC = () => {
  const { medium, t } = useMedium();
  const [selectedSthanaId, setSelectedSthanaId] = useState<string>('kantha');

  const [imeRaw, setImeRaw] = useState('shaaradaa gurukulam · satyaM vada dharmaM cara');
  const imeDeva = phoneticToDevanagari(imeRaw);
  const imeIast = transliterate(imeDeva, 'devanagari', 'iast');
  const imeSlp1 = transliterate(imeDeva, 'devanagari', 'slp1');

  const [hiTarget, setHiTarget] = useState('रामः');
  const [hiTyped, setHiTyped] = useState('राम');
  const hiDiags = diagnoseHindiInterference(hiTarget, phoneticToDevanagari(hiTyped));

  const activeSthana =
    UCCARANA_STHANAS.find((s) => s.id === selectedSthanaId) ?? UCCARANA_STHANAS[0];

  return (
    <section className="space-y-6">
      {/* Studio Banner */}
      <header className="rounded-2xl bg-[#0F766E] border-b-4 border-[#115E59] p-5 sm:p-6 text-white">
        <p className="font-deva-mula text-sm text-white/85">
          पाणिनीय-शिक्षा · उच्चारण-स्थान एवं देवनागरी-लिपि प्रयोगशाला
        </p>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-white [text-wrap:balance]">
          {medium === 'hi'
            ? 'शिक्षा एवं लिपि · उच्चारण-स्थान व लेखन शाला'
            : 'Śikṣā & Lipi · Vocal-Tract Articulation & Devanāgarī Lab'}
        </h1>
        <p className="mt-1 max-w-2xl text-xs sm:text-sm text-white/85">
          {medium === 'hi'
            ? 'मुख-विवर के सभी उच्चारण-स्थानों का संवादात्मक मानचित्र, सजीव रेखाक्रम लेखन-फलक तथा मात्रा-काल उच्चारण परीक्षण।'
            : 'Interactive midsagittal vocal-tract articulation explorer, HTML5 Canvas Devanāgarī stroke-order lab, Web Audio mātrā cadence analyzer, and phonetic IME.'}
        </p>
      </header>

      {/* Interactive SVG Vocal-Tract Articulation Diagram + Active Phoneme Card */}
      <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-base font-extrabold text-[#111827]">
              {medium === 'hi'
                ? 'उच्चारण-स्थान मानचित्र (पाणिनीय शिक्षा)'
                : 'Interactive Vocal-Tract Articulation Diagram (Uccāraṇa-Sthāna)'}
            </h2>
            <p className="text-xs text-[#475569]">
              {medium === 'hi'
                ? 'किसी भी उच्चारण-बिन्दु या वर्ण-समूह पर क्लिक कर शुद्ध स्थान व प्रयत्न देखें।'
                : 'Click any anatomical articulation zone or sthana button to inspect its Pāṇinīya Śikṣā sūtra and phoneme class.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {UCCARANA_STHANAS.map((st) => {
              const active = st.id === activeSthana.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedSthanaId(st.id)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'border-[#EA580C] border-b-2 border-b-[#9A3412] bg-[#EA580C] text-white'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#111827]'
                  }`}
                >
                  {st.sthanaSa}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr] items-center">
          {/* Interactive Midsagittal SVG Vocal-Tract Diagram */}
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center justify-center">
            <svg
              viewBox="0 0 420 300"
              data-testid="vocal-tract-svg"
              role="img"
              aria-label="Interactive midsagittal vocal tract showing Sanskrit places of articulation"
              className="w-full max-w-[420px] h-auto"
            >
              {/* Head profile silhouette */}
              <path
                d="M150 34 C235 34 300 84 306 160 C310 212 292 254 276 284 L196 284 C198 258 196 238 176 232 C148 224 126 226 114 214 C106 205 110 194 118 188 C104 182 100 174 114 166 C98 158 96 146 112 132 C120 116 112 96 122 72 C130 50 138 34 150 34 Z"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="2"
                pointerEvents="none"
              />

              {/* Nasal Cavity (Nāsikā) */}
              <path
                d="M116 122 C136 92 188 86 226 106 C248 118 256 142 254 168"
                fill="none"
                stroke={selectedSthanaId === 'dantoshtha' ? '#EA580C' : '#0F766E'}
                strokeWidth={selectedSthanaId === 'dantoshtha' ? '3.5' : '2'}
                strokeDasharray="4 3"
                pointerEvents="none"
              />

              {/* Palate Roof: Teeth -> Alveolar/Mūrdhā -> Hard Palate (Tālu) -> Velum -> Pharynx/Kaṇṭha */}
              <path
                d="M114 176 L138 164 C162 140 192 130 224 146 C246 156 254 180 250 220 L246 276"
                fill="none"
                stroke="#0F766E"
                strokeWidth="3"
                strokeLinecap="round"
                pointerEvents="none"
              />

              {/* Tongue Body Silhouette */}
              <path
                d="M126 196 C152 178 186 172 216 184 C232 192 232 216 226 244 L218 276"
                fill="#EFF6FF"
                stroke="#1D4ED8"
                strokeWidth="2.5"
                strokeLinecap="round"
                pointerEvents="none"
              />

              {/* Upper & Lower Teeth markers */}
              <rect x="132" y="158" width="9" height="12" rx="2" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" pointerEvents="none" />
              <rect x="132" y="182" width="9" height="11" rx="2" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" pointerEvents="none" />

              {/* Interactive Articulation Nodes */}
              {TRACT_POINTS.map((pt) => {
                const active = selectedSthanaId === pt.id;
                return (
                  <g
                    key={pt.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${pt.shortSa} (${pt.shortEn})`}
                    onClick={() => setSelectedSthanaId(pt.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSthanaId(pt.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {/* Generous transparent hit target */}
                    <circle cx={pt.cx} cy={pt.cy} r="18" fill="transparent" />
                    {active && (
                      <circle
                        cx={pt.cx}
                        cy={pt.cy}
                        r="16"
                        fill="#EA580C"
                        fillOpacity="0.16"
                      />
                    )}
                    <circle
                      cx={pt.cx}
                      cy={pt.cy}
                      r={active ? '8.5' : '6'}
                      fill={active ? '#EA580C' : '#FFFFFF'}
                      stroke={active ? '#9A3412' : '#0F766E'}
                      strokeWidth="2.5"
                    />
                    <text
                      x={pt.labelX}
                      y={pt.labelY}
                      fontSize="11"
                      fontWeight={active ? '700' : '600'}
                      fill={active ? '#EA580C' : '#334155'}
                      className="select-none"
                    >
                      {medium === 'hi' ? pt.shortSa : pt.shortEn}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Active Sthāna Analytical Detail Card */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="font-deva-mula text-2xl font-bold text-[#111827]">
                  {activeSthana.sthanaSa}
                </h3>
                <p className="text-xs font-semibold text-[#475569]">
                  {medium === 'hi' ? activeSthana.sthanaHi : activeSthana.sthanaIast}
                </p>
              </div>
              <span className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
                {activeSthana.abhyantara}
              </span>
            </div>

            <div className="rounded-xl bg-white border border-[#E2E8F0] px-4 py-3">
              <p className="text-[11px] font-bold text-[#0F766E]">
                {medium === 'hi' ? 'पाणिनीय शिक्षा सूत्रम्' : 'Pāṇinīya Śikṣā Sūtra'}
              </p>
              <p className="mt-0.5 font-deva-mula text-xl font-bold text-[#EA580C]">
                {activeSthana.sutraSa}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#475569]">
                {medium === 'hi' ? 'इस स्थान के वर्णाः' : 'Articulated Phonemes'}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeSthana.phonemes.map((ph) => (
                  <span
                    key={ph}
                    className="rounded-xl bg-white border border-[#CBD5E1] border-b-2 px-3 py-1.5 font-deva-mula text-xl font-bold text-[#111827]"
                  >
                    {ph}
                  </span>
                ))}
              </div>
            </div>

            <p
              className={`text-sm leading-relaxed text-[#475569] ${
                medium === 'hi' ? 'font-deva-tika' : 'font-ui'
              }`}
            >
              {medium === 'hi' ? activeSthana.bahyaNoteHi : activeSthana.bahyaNoteEn}
            </p>
          </div>
        </div>
      </div>

      {/* HTML5 Canvas Devanāgarī Stroke-Order Lab + Web Audio Pronunciation Lab */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 items-start">
        <DevanagariWritingLab />
        <PronunciationLab />
      </div>

      {/* Phonetic Devanāgarī IME + Hindi-Interference Phonetic Diagnostic Tester */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-extrabold text-[#111827] border-b border-[#E2E8F0] pb-2.5">
            {t.vyakarana.lekhanaImeTitle}
          </h2>
          <textarea
            aria-label="Phonetic Devanagari transliteration input"
            rows={3}
            value={imeRaw}
            onChange={(e) => setImeRaw(e.target.value)}
            className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 font-code text-sm text-[#111827] focus:border-[#EA580C] focus:bg-white focus:outline-none"
          />
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
            <p className="font-deva-mula text-2xl text-[#111827]">{imeDeva}</p>
            <p className="text-xs italic text-[#475569]">IAST: {imeIast}</p>
            <p className="font-code text-xs font-semibold text-[#1D4ED8]">SLP1: {imeSlp1}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-extrabold text-[#111827] border-b border-[#E2E8F0] pb-2.5">
            {t.vyakarana.hindiInterferenceTitle}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Visarga (रामः → राम)', target: 'रामः', typed: 'राम' },
              { label: 'Schwa (राम → राम्)', target: 'राम', typed: 'राम्' },
              { label: 'Sibilants (विषयः → विसयः)', target: 'विषयः', typed: 'विसयः' },
              { label: 'व/ब (वनम् → बनम्)', target: 'वनम्', typed: 'बनम्' },
              { label: 'Halanta (रामम् → रामम)', target: 'रामम्', typed: 'रामम' },
            ].map((caseItem) => (
              <button
                key={caseItem.label}
                type="button"
                onClick={() => {
                  setHiTarget(caseItem.target);
                  setHiTyped(caseItem.typed);
                }}
                className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC] active:translate-y-0.5 transition-all"
              >
                {caseItem.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="hi-target" className="block text-xs font-bold text-[#475569]">
                {medium === 'hi' ? 'शुद्ध संस्कृत लक्ष्य पद' : 'Target Sanskrit Word'}
              </label>
              <input
                id="hi-target"
                type="text"
                value={hiTarget}
                onChange={(e) => setHiTarget(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-deva-mula text-xl text-[#111827]"
              />
            </div>
            <div>
              <label htmlFor="hi-typed" className="block text-xs font-bold text-[#475569]">
                {medium === 'hi' ? 'छात्र द्वारा लिखित रूप' : 'Learner Input'}
              </label>
              <input
                id="hi-typed"
                type="text"
                value={hiTyped}
                onChange={(e) => setHiTyped(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 font-deva-mula text-xl text-[#111827]"
              />
            </div>
          </div>

          {hiDiags.map((d, idx) => {
            const exact = d.code === 'EXACT_MATCH';
            return (
              <div
                key={idx}
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  exact
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                    : 'border-[#FECACA] bg-[#FEF2F2]'
                }`}
              >
                {exact ? (
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="font-code text-xs font-bold text-[#1D4ED8]">
                    {d.code} · {d.sutraId}
                  </p>
                  <p
                    className={`text-sm font-medium ${
                      exact ? 'text-[#065F46]' : 'text-[#991B1B]'
                    } ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}
                  >
                    {medium === 'hi' ? d.messageHi : d.messageEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

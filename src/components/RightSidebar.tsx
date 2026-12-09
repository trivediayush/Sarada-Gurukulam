import React, { useMemo } from 'react';
import { Award, Check, Flame, RotateCw } from 'lucide-react';
import { useMedium } from '../context/MediumContext';
import { useStudyStore, type DinacharyaState } from '../context/AuthContext';
import { type CurriculumWeek } from '../data/curriculum52';
import { AMARAKOSHA_ENTRIES, STUDY_SUTRAS } from '../data/sutrasAndKavya';

interface RightSidebarProps {
  weeks: CurriculumWeek[];
  onStartRecitationReview: () => void;
}

const DINACHARYA_KEYS: Array<keyof Omit<DinacharyaState, 'dateIso'>> = [
  'pratahParayanam',
  'sambhashanaAbhyasa',
  'vyakaranaShastram',
  'pathanamAnvaya',
  'lekhanam',
];

export const RightSidebar: React.FC<RightSidebarProps> = ({
  weeks,
  onStartRecitationReview,
}) => {
  const { medium, t } = useMedium();
  const { dinacharya, toggleDinacharyaBlock, weekProgress, srsCards } = useStudyStore();

  const completedBlocks = DINACHARYA_KEYS.filter((k) => dinacharya[k]).length;
  const dinaPct = Math.round((completedBlocks / 5) * 100);

  const sealedWeeks = useMemo(
    () => weeks.filter((w) => weekProgress[w.weekNumber]?.kanthasthaSealed).length,
    [weeks, weekProgress],
  );
  const yearPct = Math.round((sealedWeeks / 52) * 100);

  // Live FSRS due queue counts across Māheśvara, Kaumudī sūtras, and Amarakośa
  const dueStats = useMemo(() => {
    const now = Date.now();
    const isDue = (id: string) => {
      const card = srsCards[id];
      if (!card) return true;
      return new Date(card.dueAt).getTime() <= now;
    };
    const sutrasDue = STUDY_SUTRAS.filter((s) => isDue(s.id)).length;
    const amaraDue = AMARAKOSHA_ENTRIES.filter((a) => isDue(a.id)).length;
    return {
      total: sutrasDue + amaraDue,
      sutrasDue,
      amaraDue,
    };
  }, [srsCards]);

  // SVG Ring Math
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (yearPct / 100) * circumference;

  return (
    <aside
      aria-label="Daily Dinacharyā and Mastery Sidebar"
      className="w-full xl:w-[320px] shrink-0 space-y-5 xl:sticky xl:top-6 xl:self-start"
    >
      {/* Card 1 — Daily Dinacharyā (0/5 Gurukul Blocks) */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#111827]">
                {medium === 'hi' ? 'दैनिक दिनचर्या' : 'Daily Dinacharyā'}
              </h2>
              <p className="text-[11px] text-[#475569]">
                {medium === 'hi' ? '५ पारम्परिक स्वाध्याय खण्ड' : '5 Gurukul Discipline Blocks'}
              </p>
            </div>
          </div>
          <span className="font-code text-sm font-bold text-[#EA580C] tabular-nums">
            {completedBlocks}/5
          </span>
        </div>

        {/* Crisp Saffron Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={completedBlocks}
          aria-valuemin={0}
          aria-valuemax={5}
          aria-label="Daily Dinacharyā completion"
          className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
        >
          <div
            className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
            style={{ width: `${dinaPct}%` }}
          />
        </div>

        <ul className="space-y-1.5">
          {DINACHARYA_KEYS.map((key) => {
            const done = dinacharya[key];
            const meta = t.blocks[key];
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => void toggleDinacharyaBlock(key)}
                  aria-pressed={done}
                  className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                    done
                      ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#111827] hover:border-[#CBD5E1] hover:bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-bold truncate">
                      {meta.label}{' '}
                      <span className="font-deva-tika font-normal text-[11px] opacity-80">
                        · {meta.sa}
                      </span>
                    </span>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] transition-colors ${
                      done
                        ? 'border-[#059669] bg-[#059669] text-white'
                        : 'border-[#CBD5E1] bg-white text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Card 2 — Kaṇṭhastha Due Reviews (Live FSRS Queue) */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <RotateCw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#111827]">
                {medium === 'hi' ? 'कण्ठस्थ पुनरावृत्ति' : 'Kaṇṭhastha Reviews'}
              </h2>
              <p className="text-[11px] text-[#475569]">
                {medium === 'hi' ? 'सक्रिय FSRS स्मरण पंक्ति' : 'Live FSRS Retention Queue'}
              </p>
            </div>
          </div>
          <span className="font-code text-base font-bold text-[#1D4ED8] tabular-nums">
            {dueStats.total}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
            <span className="block font-code text-base font-bold text-[#0F766E] tabular-nums">
              {dueStats.sutrasDue}
            </span>
            <span className="text-[11px] font-medium text-[#475569]">
              {medium === 'hi' ? 'कौमुदी / माहेश्वर सूत्र' : 'Kaumudī Sūtras'}
            </span>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
            <span className="block font-code text-base font-bold text-[#D97706] tabular-nums">
              {dueStats.amaraDue}
            </span>
            <span className="text-[11px] font-medium text-[#475569]">
              {medium === 'hi' ? 'अमरकोश श्लोक' : 'Amarakośa Verses'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartRecitationReview}
          className="w-full rounded-xl bg-[#0F766E] border-b-4 border-[#115E59] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0D655E] active:translate-y-0.5 transition-all"
        >
          {medium === 'hi' ? 'सस्वर पुनरावृत्ति आरम्भ करें' : 'Begin Recitation Review'}
        </button>
      </section>

      {/* Card 3 — Year Mastery Ledger (X / 52 Weeks Sealed) */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-5 space-y-3">
        <div className="flex items-center gap-3.5">
          <div className="relative h-20 w-20 shrink-0">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-code text-base font-bold text-[#111827] tabular-nums leading-none">
                {sealedWeeks}
              </span>
              <span className="font-code text-[10px] text-[#64748B] tabular-nums">/52</span>
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#D97706]">
              <Award className="w-4 h-4 shrink-0" />
              <span>{medium === 'hi' ? 'वार्षिक सिद्धि-पञ्जिका' : 'Year Mastery Ledger'}</span>
            </div>
            <p className="text-sm font-bold text-[#111827] tabular-nums">
              {sealedWeeks} / 52 {medium === 'hi' ? 'सप्ताह कण्ठस्थ' : 'Weeks Sealed'}
            </p>
            <p className="text-[11px] leading-snug text-[#475569]">
              {medium === 'hi'
                ? '५१२ परीक्षा-प्रश्न · १००% कण्ठस्थ · १-प्रयास अनुशासन'
                : '512 Exam Qs · 100% Kaṇṭhastha · 1-Attempt Lock'}
            </p>
          </div>
        </div>
      </section>
    </aside>
  );
};

import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Check, Flame, RotateCw } from 'lucide-react';
import { useMedium } from '../context/MediumContext';
import { useStudyStore, type DinacharyaState } from '../context/AuthContext';
import { type CurriculumWeek } from '../data/curriculum52';
import { AMARAKOSHA_ENTRIES, STUDY_SUTRAS } from '../data/sutrasAndKavya';
import { SPRING_BOUNCY, SPRING_SNAPPY } from '../utils/motionPresets';
import { MangalaStarIcon } from './YantraIcons';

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
      className="w-full xl:w-[324px] shrink-0 space-y-5 xl:sticky xl:top-6 xl:self-start"
    >
      {/* Card 1 — Daily Dinacharyā (0/5 Gurukul Blocks) */}
      <motion.section
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="rounded-2xl bg-white/95 border border-[#FED7AA] border-b-3 border-b-[#FB923C]/70 p-5 space-y-4 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={completedBlocks === 5 ? { rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.45 }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF7A18] via-[#F97316] to-[#EF4444] text-white shadow-sm shadow-[#EA580C]/25"
            >
              <Flame className="w-4.5 h-4.5" />
            </motion.div>
            <div>
              <h2 className="text-sm font-extrabold text-[#0F172A]">
                {medium === 'hi' ? 'दैनिक दिनचर्या' : 'Daily Dinacharyā'}
              </h2>
              <p className="text-[11px] font-medium text-[#475569]">
                {medium === 'hi' ? '५ पारम्परिक स्वाध्याय खण्ड' : '5 Gurukul Discipline Blocks'}
              </p>
            </div>
          </div>
          <motion.span
            key={completedBlocks}
            initial={{ scale: 1.25 }}
            animate={{ scale: 1 }}
            transition={SPRING_BOUNCY}
            className="font-code text-sm font-extrabold text-[#EA580C] tabular-nums"
          >
            {completedBlocks}/5
          </motion.span>
        </div>

        {/* Vibrant Saffron-to-Gold Animated Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={completedBlocks}
          aria-valuemin={0}
          aria-valuemax={5}
          aria-label="Daily Dinacharyā completion"
          className="relative h-3 w-full overflow-hidden rounded-full bg-[#FFEDD5]"
        >
          <motion.div
            initial={false}
            animate={{ scaleX: dinaPct / 100 }}
            transition={SPRING_SNAPPY}
            style={{ transformOrigin: 'left center' }}
            className="relative h-full w-full rounded-full bg-gradient-to-r from-[#FF7A18] via-[#F59E0B] to-[#10B981]"
          >
            {dinaPct > 0 && (
              <span
                aria-hidden="true"
                className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-white/35"
              />
            )}
          </motion.div>
        </div>

        <ul className="space-y-2">
          {DINACHARYA_KEYS.map((key) => {
            const done = dinacharya[key];
            const meta = t.blocks[key];
            return (
              <li key={key}>
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => void toggleDinacharyaBlock(key)}
                  aria-pressed={done}
                  className={`w-full h-10 flex items-center justify-between gap-2.5 rounded-xl border px-3 text-left transition-colors ${
                    done
                      ? 'border-[#34D399] bg-gradient-to-r from-[#ECFDF5] to-[#D1FAE5]/70 text-[#065F46] shadow-2xs'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#FDBA74] hover:bg-[#FFF7ED]/40'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-bold leading-none truncate">
                      {meta.label}{' '}
                      <span className="font-deva-tika font-normal text-[11px] leading-none opacity-80">
                        · {meta.sa}
                      </span>
                    </span>
                  </div>
                  <motion.span
                    animate={done ? { scale: [0.75, 1.15, 1], rotate: [0, -8, 0] } : { scale: 1 }}
                    transition={SPRING_BOUNCY}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] transition-colors ${
                      done
                        ? 'border-[#059669] bg-gradient-to-br from-[#10B981] to-[#059669] text-white shadow-2xs'
                        : 'border-[#CBD5E1] bg-white text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </motion.span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </motion.section>

      {/* Card 2 — Kaṇṭhastha Due Reviews (Live FSRS Queue) */}
      <motion.section
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="rounded-2xl bg-white/95 border border-[#BFDBFE] border-b-3 border-b-[#60A5FA]/80 p-5 space-y-4 shadow-sm"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#4F46E5] text-white shadow-sm shadow-[#2563EB]/25">
              <RotateCw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#0F172A]">
                {medium === 'hi' ? 'कण्ठस्थ पुनरावृत्ति' : 'Kaṇṭhastha Reviews'}
              </h2>
              <p className="text-[11px] font-medium text-[#475569]">
                {medium === 'hi' ? 'सक्रिय FSRS स्मरण पंक्ति' : 'Live FSRS Retention Queue'}
              </p>
            </div>
          </div>
          <span className="font-code text-base font-extrabold text-[#2563EB] tabular-nums">
            {dueStats.total}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="min-h-[68px] flex flex-col justify-center rounded-xl bg-gradient-to-br from-[#F0FDFA] to-[#CCFBF1]/60 border border-[#99F6E4] p-2.5">
            <span className="block font-code text-lg font-extrabold text-[#0F766E] tabular-nums leading-tight">
              {dueStats.sutrasDue}
            </span>
            <span className="text-[11px] font-semibold leading-snug text-[#115E59] truncate">
              {medium === 'hi' ? 'कौमुदी / माहेश्वर सूत्र' : 'Kaumudī Sūtras'}
            </span>
          </div>
          <div className="min-h-[68px] flex flex-col justify-center rounded-xl bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/70 border border-[#FDE68A] p-2.5">
            <span className="block font-code text-lg font-extrabold text-[#D97706] tabular-nums leading-tight">
              {dueStats.amaraDue}
            </span>
            <span className="text-[11px] font-semibold leading-snug text-[#92400E] truncate">
              {medium === 'hi' ? 'अमरकोश श्लोक' : 'Amarakośa Verses'}
            </span>
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1, scale: 1.015 }}
          whileTap={{ scale: 0.97, y: 1 }}
          transition={SPRING_SNAPPY}
          onClick={onStartRecitationReview}
          className="w-full h-10 flex items-center justify-center rounded-xl bg-gradient-to-r from-[#0D9488] via-[#0F766E] to-[#0891B2] border-b-4 border-[#115E59] px-4 text-xs font-extrabold text-white shadow-sm shadow-[#0F766E]/25 hover:brightness-105"
        >
          {medium === 'hi' ? 'सस्वर पुनरावृत्ति आरम्भ करें' : 'Begin Recitation Review'}
        </motion.button>
      </motion.section>

      {/* Card 3 — Year Mastery Ledger (X / 52 Weeks Sealed) */}
      <motion.section
        whileHover={{ y: -2 }}
        transition={SPRING_SNAPPY}
        className="rounded-2xl bg-gradient-to-br from-white via-[#FFFBEB]/60 to-[#FEF3C7]/45 border border-[#FDE68A] border-b-3 border-b-[#F59E0B]/80 p-5 space-y-3 shadow-sm"
      >
        <div className="flex items-center gap-3.5">
          <div className="relative h-20 w-20 shrink-0">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <defs>
                <linearGradient id="masteryRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF7A18" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#FEF3C7"
                strokeWidth="7.5"
              />
              <motion.circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="url(#masteryRingGrad)"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-code text-base font-extrabold text-[#0F172A] tabular-nums leading-none">
                {sealedWeeks}
              </span>
              <span className="font-code text-[10px] font-bold text-[#B45309] tabular-nums">/52</span>
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#B45309]">
              <MangalaStarIcon className="w-4 h-4 shrink-0 text-[#D9381E]" />
              <span>{medium === 'hi' ? 'वार्षिक सिद्धि-पञ्जिका' : 'Year Mastery Ledger'}</span>
            </div>
            <p className="text-sm font-extrabold leading-snug text-[#111827] tabular-nums">
              {sealedWeeks} / 52 {medium === 'hi' ? 'सप्ताह कण्ठस्थ' : 'Weeks Sealed'}
            </p>
            <p className="text-[11px] font-medium leading-snug text-[#475569] min-h-[2.1rem]">
              {medium === 'hi'
                ? '५१२ परीक्षा-प्रश्न · १००% कण्ठस्थ · १-प्रयास अनुशासन'
                : '512 Exam Qs · 100% Kaṇṭhastha · 1-Attempt Lock'}
            </p>
          </div>
        </div>
      </motion.section>
    </aside>
  );
};

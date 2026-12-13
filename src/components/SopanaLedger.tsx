import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, BookOpen, Check, Lock, Play, ShieldAlert, Sparkles, X } from 'lucide-react';
import { SOPANAS, type CurriculumWeek } from '../data/curriculum52';
import { toDevanagariNumber } from '../data/classicalCorpus';
import { useMedium } from '../context/MediumContext';
import { useStudyStore } from '../context/AuthContext';
import {
  getBlockingPrerequisiteWeek,
  getExamSpecForWeek,
  isWeekStrictlyUnlocked,
} from '../engine/examEngine';
import { SPRING_BOUNCY, SPRING_SNAPPY } from '../utils/motionPresets';

interface SopanaLedgerProps {
  weeks: CurriculumWeek[];
  onOpenWeek: (weekNumber: number, mode?: 'pathasara' | 'abhyasa') => void;
}

interface SopanaPalette {
  bannerGradient: string;
  bannerBorder: string;
  filterGradient: string;
  spineGradient: string;
  accentText: string;
  cardHoverBorder: string;
  lockedNodeBg: string;
  lockedNodeBorder: string;
  lockedText: string;
  ctaBg: string;
}

const SOPANA_PALETTES: Record<number, SopanaPalette> = {
  1: {
    bannerGradient: 'bg-gradient-to-br from-[#FF6B1A] via-[#F97316] to-[#EA580C]',
    bannerBorder: 'border-[#C2410C]',
    filterGradient: 'bg-gradient-to-r from-[#FF6B1A] to-[#EA580C]',
    spineGradient: 'from-[#FB923C] via-[#FDBA74] to-[#FED7AA]',
    accentText: 'text-[#EA580C]',
    cardHoverBorder: 'hover:border-[#FB923C]',
    lockedNodeBg: 'bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5]',
    lockedNodeBorder: 'border-[#FDBA74] border-b-[#FB923C]',
    lockedText: 'text-[#C2410C]/75',
    ctaBg: 'bg-[#9A3412]/45 hover:bg-[#9A3412]/65',
  },
  2: {
    bannerGradient: 'bg-gradient-to-br from-[#14B8A6] via-[#0D9488] to-[#0891B2]',
    bannerBorder: 'border-[#115E59]',
    filterGradient: 'bg-gradient-to-r from-[#14B8A6] to-[#0891B2]',
    spineGradient: 'from-[#2DD4BF] via-[#5EEAD4] to-[#99F6E4]',
    accentText: 'text-[#0F766E]',
    cardHoverBorder: 'hover:border-[#14B8A6]',
    lockedNodeBg: 'bg-gradient-to-b from-[#F0FDFA] to-[#CCFBF1]',
    lockedNodeBorder: 'border-[#5EEAD4] border-b-[#14B8A6]',
    lockedText: 'text-[#0F766E]/75',
    ctaBg: 'bg-[#115E59]/45 hover:bg-[#115E59]/65',
  },
  3: {
    bannerGradient: 'bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#4F46E5]',
    bannerBorder: 'border-[#1E3A8A]',
    filterGradient: 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5]',
    spineGradient: 'from-[#60A5FA] via-[#93C5FD] to-[#C7D2FE]',
    accentText: 'text-[#1D4ED8]',
    cardHoverBorder: 'hover:border-[#3B82F6]',
    lockedNodeBg: 'bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE]',
    lockedNodeBorder: 'border-[#93C5FD] border-b-[#3B82F6]',
    lockedText: 'text-[#1D4ED8]/75',
    ctaBg: 'bg-[#1E3A8A]/45 hover:bg-[#1E3A8A]/65',
  },
  4: {
    bannerGradient: 'bg-gradient-to-br from-[#F43F5E] via-[#DB2777] to-[#BE185D]',
    bannerBorder: 'border-[#9D174D]',
    filterGradient: 'bg-gradient-to-r from-[#F43F5E] to-[#DB2777]',
    spineGradient: 'from-[#FB7185] via-[#F9A8D4] to-[#FBCFE8]',
    accentText: 'text-[#BE185D]',
    cardHoverBorder: 'hover:border-[#EC4899]',
    lockedNodeBg: 'bg-gradient-to-b from-[#FDF2F8] to-[#FCE7F3]',
    lockedNodeBorder: 'border-[#F9A8D4] border-b-[#EC4899]',
    lockedText: 'text-[#BE185D]/75',
    ctaBg: 'bg-[#831843]/45 hover:bg-[#831843]/65',
  },
  5: {
    bannerGradient: 'bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#4338CA]',
    bannerBorder: 'border-[#4C1D95]',
    filterGradient: 'bg-gradient-to-r from-[#8B5CF6] to-[#4F46E5]',
    spineGradient: 'from-[#A78BFA] via-[#C4B5FD] to-[#DDD6FE]',
    accentText: 'text-[#6D28D9]',
    cardHoverBorder: 'hover:border-[#8B5CF6]',
    lockedNodeBg: 'bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE]',
    lockedNodeBorder: 'border-[#C4B5FD] border-b-[#8B5CF6]',
    lockedText: 'text-[#6D28D9]/75',
    ctaBg: 'bg-[#4C1D95]/45 hover:bg-[#4C1D95]/65',
  },
};

const STAGE_FILTER_TABS: Array<{ num: number; en: string; hi: string; activeBg: string }> = [
  {
    num: 0,
    en: 'All 5 Sopānas',
    hi: 'समस्त ५ सोपान',
    activeBg: 'bg-gradient-to-r from-[#0D9488] via-[#2563EB] to-[#7C3AED]',
  },
  { num: 1, en: 'I. Śikṣā', hi: '१. शिक्षा', activeBg: SOPANA_PALETTES[1].filterGradient },
  { num: 2, en: 'II. Amarakośa', hi: '२. अमरकोशः', activeBg: SOPANA_PALETTES[2].filterGradient },
  { num: 3, en: 'III. Kaumudī', hi: '३. कौमुदी', activeBg: SOPANA_PALETTES[3].filterGradient },
  { num: 4, en: 'IV. Kāvya', hi: '४. काव्यम्', activeBg: SOPANA_PALETTES[4].filterGradient },
  { num: 5, en: 'V. Aṣṭādhyāyī', hi: '५. अष्टाध्यायी', activeBg: SOPANA_PALETTES[5].filterGradient },
];

const SOPANA_ORDINALS: Record<number, { sa: string; iast: string }> = {
  1: { sa: 'प्रथमः सोपानः', iast: 'Sopāna I' },
  2: { sa: 'द्वितीयः सोपानः', iast: 'Sopāna II' },
  3: { sa: 'तृतीयः सोपानः', iast: 'Sopāna III' },
  4: { sa: 'चतुर्थः सोपानः', iast: 'Sopāna IV' },
  5: { sa: 'पञ्चमः सोपानः', iast: 'Sopāna V' },
};

const WINDING_OFFSETS = [0, 56, 86, 48, 0, -56, -86, -48, 0, 52, 80, 44];

export const SopanaLedger: React.FC<SopanaLedgerProps> = ({ weeks, onOpenWeek }) => {
  const { medium, showIast } = useMedium();
  const { weekProgress } = useStudyStore();
  const [selectedSopana, setSelectedSopana] = useState<number>(0);
  const [shakenWeek, setShakenWeek] = useState<number | null>(null);
  const [lockedNotice, setLockedNotice] = useState<{
    attemptedWeek: number;
    prerequisiteWeek: number;
  } | null>(null);

  // Identify the single current active unlocked week along the 52-week strict Gurukul path
  const currentActiveWeekNumber = useMemo(() => {
    const firstOpen = weeks.find((w) => {
      const unlocked = isWeekStrictlyUnlocked(w.weekNumber, weekProgress);
      const sealed = Boolean(weekProgress[w.weekNumber]?.kanthasthaSealed);
      return unlocked && !sealed;
    });
    return firstOpen?.weekNumber ?? 52;
  }, [weeks, weekProgress]);

  const handleWeekClick = (weekNumber: number) => {
    if (!isWeekStrictlyUnlocked(weekNumber, weekProgress)) {
      const prereq = getBlockingPrerequisiteWeek(weekNumber, weekProgress) ?? weekNumber - 1;
      setLockedNotice({ attemptedWeek: weekNumber, prerequisiteWeek: prereq });
      setShakenWeek(weekNumber);
      window.setTimeout(() => {
        setShakenWeek((curr) => (curr === weekNumber ? null : curr));
      }, 420);
      return;
    }
    setLockedNotice(null);
    // Always enter Phase 1 (Pāṭha-Sāra) first; learner enters Phase 2 (Parīkṣā) via confirmation modal
    onOpenWeek(weekNumber, 'pathasara');
  };

  const visibleSopanas =
    selectedSopana === 0
      ? SOPANAS
      : SOPANAS.filter((s) => s.sopanaNumber === selectedSopana);

  const prereqSpec = lockedNotice ? getExamSpecForWeek(lockedNotice.prerequisiteWeek) : null;
  const canOpenPrereqDirectly =
    lockedNotice !== null && isWeekStrictlyUnlocked(lockedNotice.prerequisiteWeek, weekProgress);

  return (
    <section className="space-y-6">
      {/* Clean Top Stage Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] [text-wrap:balance]">
            {medium === 'hi'
              ? 'पञ्च-सोपान गुरुकुल-पाठ्यक्रमः'
              : '52-Week Gurukul Sopāna Path'}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm font-medium text-[#475569]">
            {medium === 'hi'
              ? 'क्रमबद्ध कण्ठस्थ परीक्षा-प्रणाली · ५१२ प्रामाणिक प्रश्न · प्रत्येक सप्ताह १००% अनिवार्य'
              : 'Strict sequential Gurukul mastery · 512 exam questions · 100% pass unlocks next week'}
          </p>
        </div>

        <nav
          aria-label="Filter by Sopāna stage"
          className="flex flex-wrap items-center gap-1 rounded-2xl bg-white/95 p-1.5 border border-[#E2E8F0] shadow-xs"
        >
          {STAGE_FILTER_TABS.map((tab) => {
            const active = selectedSopana === tab.num;
            return (
              <button
                key={tab.num}
                type="button"
                onClick={() => setSelectedSopana(tab.num)}
                aria-pressed={active}
                className={`relative z-10 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                } ${active ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'}`}
              >
                {active && (
                  <motion.span
                    layoutId="sopana-filter-active"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className={`absolute inset-0 -z-10 rounded-xl ${tab.activeBg} shadow-xs`}
                  />
                )}
                {medium === 'hi' ? tab.hi : tab.en}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Strict Prerequisite Lock Notice Banner (shown when clicking any locked week) */}
      <AnimatePresence>
        {lockedNotice && prereqSpec && (
          <motion.div
            key={`lock-${lockedNotice.attemptedWeek}`}
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={SPRING_SNAPPY}
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#F59E0B]/60 border-b-3 border-b-[#D97706] bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7]/75 to-[#FFF7ED] px-4 py-3.5 text-[#92400E] shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white shadow-xs">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-extrabold text-[#78350F]">
                  {medium === 'hi'
                    ? `सप्ताह ${toDevanagariNumber(lockedNotice.attemptedWeek, true)} अवरुद्ध है (पूर्व-परीक्षा अनिवार्य)`
                    : `Week ${String(lockedNotice.attemptedWeek).padStart(2, '0')} is Strictly Locked`}
                </p>
                <p className={`text-xs leading-relaxed ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}>
                  {medium === 'hi'
                    ? `सप्ताह ${toDevanagariNumber(lockedNotice.attemptedWeek, true)} खोलने के लिए पहले सप्ताह ${toDevanagariNumber(lockedNotice.prerequisiteWeek, true)} की ${prereqSpec.titleHi} (${prereqSpec.requiredCount}/${prereqSpec.requiredCount} · १००% कण्ठस्थ) बिना किसी त्रुटि के उत्तीर्ण करें।`
                    : `Pass Week ${String(lockedNotice.prerequisiteWeek).padStart(2, '0')} — ${prereqSpec.titleEn} (${prereqSpec.requiredCount}/${prereqSpec.requiredCount} · 100% Kaṇṭhastha, zero mistakes) to unlock Week ${String(lockedNotice.attemptedWeek).padStart(2, '0')}.`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canOpenPrereqDirectly && (
                <motion.button
                  type="button"
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleWeekClick(lockedNotice.prerequisiteWeek)}
                  className="rounded-xl bg-gradient-to-r from-[#FF7A18] to-[#EA580C] border-b-2 border-[#C2410C] px-3.5 py-2 text-xs font-bold text-white shadow-xs whitespace-nowrap"
                >
                  {medium === 'hi'
                    ? `सप्ताह ${toDevanagariNumber(lockedNotice.prerequisiteWeek, true)} खोलें`
                    : `Open Week ${String(lockedNotice.prerequisiteWeek).padStart(2, '0')}`}
                </motion.button>
              )}
              <button
                type="button"
                onClick={() => setLockedNotice(null)}
                aria-label="Dismiss lock notice"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F59E0B]/40 bg-white text-[#92400E] hover:bg-[#FEF3C7] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5 Sopāna Vibrant Jewel Stage Banners + Winding Stepping-Stone Medallions */}
      <motion.div
        key={`stage-filter-${selectedSopana}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-12"
      >
          {visibleSopanas.map((stage) => {
            const stageWeeks = weeks.filter((w) => w.sopanaNumber === stage.sopanaNumber);
            const ord = SOPANA_ORDINALS[stage.sopanaNumber];
            const palette = SOPANA_PALETTES[stage.sopanaNumber] ?? SOPANA_PALETTES[1];
            const totalStageQuestions = stageWeeks.reduce((acc, w) => acc + w.drills.length, 0);
            const stageCompleted = stageWeeks.filter(
              (w) => weekProgress[w.weekNumber]?.kanthasthaSealed,
            ).length;
            const firstUnlockedInStage = stageWeeks.find((w) =>
              isWeekStrictlyUnlocked(w.weekNumber, weekProgress),
            );
            const guidebookWeek =
              stageWeeks.find(
                (w) =>
                  w.weekNumber === currentActiveWeekNumber &&
                  isWeekStrictlyUnlocked(w.weekNumber, weekProgress),
              ) ??
              firstUnlockedInStage ??
              stageWeeks[0];
            const isStageUnlocked = Boolean(firstUnlockedInStage);

            return (
              <div key={stage.sopanaNumber} className="space-y-8">
                {/* Vibrant Jewel-Tone Stage Banner */}
                <motion.header
                  whileHover={{ y: -2 }}
                  transition={SPRING_SNAPPY}
                  className={`relative overflow-hidden rounded-2xl p-5 sm:p-6 text-white shadow-lg border-b-4 banner-yantra-pattern ${palette.bannerGradient} ${palette.bannerBorder}`}
                >
                  <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-white/90">
                        <span>{ord.iast}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {medium === 'hi' ? `सप्ताह ${stage.weeksRange}` : `Weeks ${stage.weeksRange}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {totalStageQuestions} {medium === 'hi' ? 'परीक्षा-प्रश्न' : 'exam Qs'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {stageCompleted}/{stageWeeks.length}{' '}
                          {medium === 'hi' ? 'कण्ठस्थ' : 'sealed'}
                        </span>
                      </div>

                      <h2 className="font-deva-mula text-xl sm:text-[23px] font-bold text-white leading-snug drop-shadow-2xs">
                        {ord.sa} ·{' '}
                        <span className="font-ui text-base sm:text-lg font-extrabold">
                          {medium === 'hi' ? stage.titleHi : stage.titleEn}
                        </span>
                      </h2>

                      <p
                        className={`max-w-2xl text-xs sm:text-sm text-white/90 leading-relaxed ${
                          medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                        }`}
                      >
                        {medium === 'hi' ? stage.descriptionHi : stage.descriptionEn}
                      </p>
                    </div>

                    {/* Strict Gate Guidebook CTA: opens unlocked week or shows lock notice */}
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.96, y: 1 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => handleWeekClick(guidebookWeek.weekNumber)}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 border-b-2 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 shadow-sm ${
                        !isStageUnlocked ? 'bg-black/25 hover:bg-black/35' : palette.ctaBg
                      }`}
                    >
                      {isStageUnlocked ? (
                        <BookOpen className="w-4 h-4 shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {isStageUnlocked
                          ? medium === 'hi'
                            ? 'पाठ-सार मार्गदर्शिका'
                            : 'Pāṭha-Sāra Guidebook'
                          : medium === 'hi'
                            ? `सोपान ${stage.sopanaNumber} अवरुद्ध`
                            : `Sopāna ${stage.sopanaNumber} Locked`}
                      </span>
                    </motion.button>
                  </div>
                </motion.header>

                {/* Winding Stepping-Stone Medallion Path */}
                <div className="relative py-2">
                  {/* Chromatic Gradient Vertical Path Spine */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-6 bottom-6 -translate-x-1/2 w-1 rounded-full bg-gradient-to-b opacity-65 hidden sm:block ${palette.spineGradient}`}
                  />

                  <div className="flex flex-col items-center gap-7">
                    {stageWeeks.map((week, idx) => {
                      const prog = weekProgress[week.weekNumber];
                      const mastered = Boolean(prog?.kanthasthaSealed && prog.masteryPercent >= 100);
                      const unlocked = isWeekStrictlyUnlocked(week.weekNumber, weekProgress);
                      const isCurrent = unlocked && week.weekNumber === currentActiveWeekNumber;
                      const inProgress = Boolean(
                        unlocked && prog && !mastered && (prog.masteryPercent > 0 || prog.guidebookRead),
                      );
                      const examSpec = getExamSpecForWeek(week.weekNumber);
                      const isCapstone = week.weekNumber === 52;
                      const isStageExam = examSpec.examKind === 'sopana';

                      const offsetPx = WINDING_OFFSETS[idx % WINDING_OFFSETS.length];
                      const labelOnLeft = offsetPx > 0;
                      const masteryPct = unlocked ? (prog?.masteryPercent ?? 0) : 0;

                      const ringR = 40;
                      const ringC = 2 * Math.PI * ringR;
                      const ringOffset = ringC - ((mastered ? 100 : masteryPct) / 100) * ringC;

                      const windingClass =
                        offsetPx >= 70
                          ? 'sm:translate-x-14'
                          : offsetPx > 0
                            ? 'sm:translate-x-8'
                            : offsetPx <= -70
                              ? 'sm:-translate-x-14'
                              : offsetPx < 0
                                ? 'sm:-translate-x-8'
                                : 'sm:translate-x-0';

                      const isShaking = shakenWeek === week.weekNumber;

                      return (
                        <motion.div
                          key={week.weekNumber}
                          animate={isShaking ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
                          transition={{ duration: 0.36 }}
                          className="relative flex flex-col sm:flex-row items-center justify-center w-full max-w-[660px]"
                        >
                          <div className="relative flex flex-col sm:flex-row items-center gap-3.5 sm:gap-5 w-full sm:w-auto justify-center">
                            <div
                              className={`flex flex-col items-center gap-2.5 sm:gap-4 transition-transform ${
                                labelOnLeft ? 'sm:flex-row-reverse' : 'sm:flex-row'
                              } ${windingClass}`}
                            >
                              {/* Tactile 76px Stepping-Stone Medallion */}
                              <div className="relative flex flex-col items-center shrink-0">
                                {isCurrent && (
                                  <span className="animate-float-callout mb-2 inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#FF7A18] to-[#F59E0B] px-3 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-md shadow-[#EA580C]/25">
                                    <Sparkles className="w-3 h-3" />
                                    {medium === 'hi' ? 'आरम्भः · START' : 'START · आरम्भः'}
                                  </span>
                                )}

                                <div className="relative flex items-center justify-center">
                                  {/* Concentric Expanding Ripple Aura on Active Current Medallion */}
                                  {isCurrent && (
                                    <span
                                      aria-hidden="true"
                                      className="animate-medallion-aura pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-[#FF7A18] to-[#F59E0B]"
                                    />
                                  )}

                                  <motion.button
                                    type="button"
                                    whileHover={
                                      unlocked ? { scale: 1.09, y: -3 } : { scale: 1.03 }
                                    }
                                    whileTap={{ scale: 0.93, y: 2 }}
                                    transition={SPRING_BOUNCY}
                                    onClick={() => handleWeekClick(week.weekNumber)}
                                    aria-label={
                                      unlocked
                                        ? `Week ${week.weekNumber}: ${week.titleEn}`
                                        : `Week ${week.weekNumber} locked: pass Week ${week.weekNumber - 1} exam first`
                                    }
                                    className={`group relative flex h-[76px] w-[76px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C] ${
                                      mastered
                                        ? 'bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#D97706] text-white border-b-4 border-[#B45309] shadow-lg shadow-[#F59E0B]/30'
                                        : isCurrent
                                          ? 'bg-gradient-to-br from-[#FF7A18] via-[#F97316] to-[#EA580C] text-white border-b-4 border-[#9A3412] shadow-lg shadow-[#EA580C]/35'
                                          : unlocked
                                            ? `bg-white text-[#0F172A] border-2 border-[#CBD5E1] border-b-4 ${palette.cardHoverBorder} shadow-sm`
                                            : `${palette.lockedNodeBg} ${palette.lockedText} border-2 ${palette.lockedNodeBorder} border-b-4 cursor-not-allowed`
                                    }`}
                                  >
                                    {(mastered || inProgress) && (
                                      <svg
                                        className="pointer-events-none absolute -inset-2 h-[92px] w-[92px] -rotate-90"
                                        viewBox="0 0 90 90"
                                        aria-hidden="true"
                                      >
                                        <circle
                                          cx="45"
                                          cy="45"
                                          r={ringR}
                                          fill="none"
                                          stroke="#E2E8F0"
                                          strokeWidth="4.5"
                                        />
                                        <circle
                                          cx="45"
                                          cy="45"
                                          r={ringR}
                                          fill="none"
                                          stroke={mastered ? '#F59E0B' : '#EA580C'}
                                          strokeWidth="4.5"
                                          strokeLinecap="round"
                                          strokeDasharray={ringC}
                                          strokeDashoffset={ringOffset}
                                        />
                                      </svg>
                                    )}

                                    <div className="flex flex-col items-center justify-center leading-none">
                                      {mastered ? (
                                        <Award className="w-7 h-7 text-white drop-shadow-2xs" />
                                      ) : isCurrent ? (
                                        <Play className="w-6 h-6 fill-white text-white ml-0.5 drop-shadow-2xs" />
                                      ) : unlocked ? (
                                        <span className={`font-deva-mula text-2xl font-bold ${palette.accentText}`}>
                                          {toDevanagariNumber(week.weekNumber, true)}
                                        </span>
                                      ) : (
                                        <Lock className="w-5 h-5" />
                                      )}
                                      <span
                                        className={`mt-1 font-code text-[10px] font-bold tabular-nums ${
                                          mastered || isCurrent ? 'text-white/95' : 'opacity-85'
                                        }`}
                                      >
                                        W{String(week.weekNumber).padStart(2, '0')}
                                      </span>
                                    </div>
                                  </motion.button>
                                </div>
                              </div>

                              {/* Vibrant Floating Devanagari + English/Hindi Unit Label Card */}
                              <motion.button
                                type="button"
                                whileHover={
                                  unlocked ? { y: -3, scale: 1.015 } : { y: -1 }
                                }
                                whileTap={{ scale: 0.985 }}
                                transition={SPRING_SNAPPY}
                                onClick={() => handleWeekClick(week.weekNumber)}
                                className={`w-[274px] sm:w-[308px] rounded-2xl border p-3.5 text-left transition-shadow ${
                                  mastered
                                    ? 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/70 border-[#F59E0B]/60 border-b-3 border-b-[#D97706] shadow-sm hover:shadow-md'
                                    : isCurrent
                                      ? 'bg-gradient-to-br from-white via-[#FFF7ED]/70 to-[#FFEDD5]/45 border-[#FB923C] border-b-3 border-b-[#EA580C] shadow-md shadow-[#EA580C]/10 hover:shadow-lg hover:shadow-[#EA580C]/15'
                                      : unlocked
                                        ? `bg-white border-[#CBD5E1] border-b-2 ${palette.cardHoverBorder} shadow-xs hover:shadow-md`
                                        : 'bg-white/85 border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] hover:border-[#94A3B8] cursor-not-allowed'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                                  <span
                                    className={`tabular-nums ${
                                      mastered
                                        ? 'text-[#D97706]'
                                        : isCurrent
                                          ? 'text-[#EA580C]'
                                          : unlocked
                                            ? palette.accentText
                                            : palette.lockedText
                                    }`}
                                  >
                                    {medium === 'hi'
                                      ? `सप्ताह ${toDevanagariNumber(week.weekNumber, true)}`
                                      : `Week ${String(week.weekNumber).padStart(2, '0')}`}
                                    {' · '}
                                    {medium === 'hi' ? examSpec.shortBadgeHi : examSpec.shortBadgeEn}
                                  </span>

                                  {mastered ? (
                                    <span className="inline-flex items-center gap-1 text-[#D97706] font-extrabold">
                                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                      {medium === 'hi' ? 'कण्ठस्थ' : 'Kaṇṭhastha'}
                                    </span>
                                  ) : !unlocked ? (
                                    <span className="inline-flex items-center gap-1 text-[#64748B] font-semibold">
                                      <Lock className="w-3 h-3" />
                                      {medium === 'hi'
                                        ? `स.${week.weekNumber - 1} आवश्यक`
                                        : `Pass W${String(week.weekNumber - 1).padStart(2, '0')}`}
                                    </span>
                                  ) : isCapstone || isStageExam ? (
                                    <span className="text-[#4F46E5] font-extrabold">
                                      {medium === 'hi' ? 'महापरीक्षा' : 'Milestone'}
                                    </span>
                                  ) : null}
                                </div>

                                <h3
                                  className={`mt-1 font-deva-mula text-[17px] font-bold leading-snug ${
                                    unlocked ? 'text-[#0F172A]' : 'text-[#475569]'
                                  }`}
                                >
                                  {week.sanskritTitle}
                                </h3>
                                {showIast && (
                                  <p className="text-[11px] italic text-[#64748B] truncate">
                                    {week.iastTitle}
                                  </p>
                                )}
                                <p
                                  className={`mt-0.5 text-xs font-medium text-[#475569] line-clamp-2 ${
                                    medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                                  }`}
                                >
                                  {medium === 'hi' ? week.titleHi : week.titleEn}
                                </p>
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
    </section>
  );
};

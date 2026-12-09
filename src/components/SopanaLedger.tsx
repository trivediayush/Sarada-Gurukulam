import React, { useMemo, useState } from 'react';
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

interface SopanaLedgerProps {
  weeks: CurriculumWeek[];
  onOpenWeek: (weekNumber: number, mode?: 'pathasara' | 'abhyasa') => void;
}

const STAGE_FILTER_TABS: Array<{ num: number; en: string; hi: string }> = [
  { num: 0, en: 'All 5 Sopānas', hi: 'समस्त ५ सोपान' },
  { num: 1, en: 'I. Śikṣā', hi: '१. शिक्षा' },
  { num: 2, en: 'II. Amarakośa', hi: '२. अमरकोशः' },
  { num: 3, en: 'III. Kaumudī', hi: '३. कौमुदी' },
  { num: 4, en: 'IV. Kāvya', hi: '४. काव्यम्' },
  { num: 5, en: 'V. Aṣṭādhyāyī', hi: '५. अष्टाध्यायी' },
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
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111827] [text-wrap:balance]">
            {medium === 'hi'
              ? 'पञ्च-सोपान गुरुकुल-पाठ्यक्रमः'
              : '52-Week Gurukul Sopāna Path'}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#475569]">
            {medium === 'hi'
              ? 'क्रमबद्ध कण्ठस्थ परीक्षा-प्रणाली · ५१२ प्रामाणिक प्रश्न · प्रत्येक सप्ताह १००% अनिवार्य'
              : 'Strict sequential Gurukul mastery · 512 exam questions · 100% pass unlocks next week'}
          </p>
        </div>

        <nav
          aria-label="Filter by Sopāna stage"
          className="flex flex-wrap items-center gap-1 rounded-xl bg-white p-1 border border-[#E2E8F0]"
        >
          {STAGE_FILTER_TABS.map((tab) => {
            const active = selectedSopana === tab.num;
            return (
              <button
                key={tab.num}
                type="button"
                onClick={() => setSelectedSopana(tab.num)}
                aria-pressed={active}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                } ${
                  active
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
                }`}
              >
                {medium === 'hi' ? tab.hi : tab.en}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Strict Prerequisite Lock Notice Banner (shown when clicking any locked week) */}
      {lockedNotice && prereqSpec && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#F59E0B]/50 border-b-2 border-b-[#D97706] bg-[#FFFBEB] px-4 py-3.5 text-[#92400E] shadow-2xs"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 text-[#D97706] mt-0.5" />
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
              <button
                type="button"
                onClick={() => handleWeekClick(lockedNotice.prerequisiteWeek)}
                className="rounded-xl bg-[#EA580C] border-b-2 border-[#9A3412] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C2410C] whitespace-nowrap"
              >
                {medium === 'hi'
                  ? `सप्ताह ${toDevanagariNumber(lockedNotice.prerequisiteWeek, true)} खोलें`
                  : `Open Week ${String(lockedNotice.prerequisiteWeek).padStart(2, '0')}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLockedNotice(null)}
              aria-label="Dismiss lock notice"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F59E0B]/40 bg-white text-[#92400E] hover:bg-[#FEF3C7]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 5 Sopāna Stage Banners + Winding Stepping-Stone Medallions */}
      <div className="space-y-12">
        {visibleSopanas.map((stage) => {
          const stageWeeks = weeks.filter((w) => w.sopanaNumber === stage.sopanaNumber);
          const ord = SOPANA_ORDINALS[stage.sopanaNumber];
          const isTealBanner = stage.sopanaNumber % 2 === 1;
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
              {/* Deep Peacock Teal (#0F766E) or Midnight Navy (#1E293B) Stage Banner */}
              <header
                className={`rounded-2xl p-5 sm:p-6 text-white shadow-xs border-b-4 ${
                  isTealBanner
                    ? 'bg-[#0F766E] border-[#115E59]'
                    : 'bg-[#1E293B] border-[#0F172A]'
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/80">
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

                    <h2 className="font-deva-mula text-xl sm:text-[22px] font-bold text-white leading-snug">
                      {ord.sa} ·{' '}
                      <span className="font-ui text-base sm:text-lg font-bold">
                        {medium === 'hi' ? stage.titleHi : stage.titleEn}
                      </span>
                    </h2>

                    <p
                      className={`max-w-2xl text-xs sm:text-sm text-white/85 leading-relaxed ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      {medium === 'hi' ? stage.descriptionHi : stage.descriptionEn}
                    </p>
                  </div>

                  {/* Strict Gate Guidebook CTA: opens unlocked week or shows lock notice */}
                  <button
                    type="button"
                    onClick={() => handleWeekClick(guidebookWeek.weekNumber)}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 border-b-2 px-4 py-2.5 text-xs font-bold text-white transition-all whitespace-nowrap shrink-0 active:translate-y-0.5 ${
                      !isStageUnlocked
                        ? 'bg-black/25 opacity-85 hover:bg-black/35'
                        : isTealBanner
                          ? 'bg-[#115E59]/70 hover:bg-[#115E59]'
                          : 'bg-[#0F172A]/70 hover:bg-[#0F172A]'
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
                  </button>
                </div>
              </header>

              {/* Winding Stepping-Stone Medallion Path */}
              <div className="relative py-2">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-6 bottom-6 -translate-x-1/2 border-l-2 border-dashed border-[#CBD5E1] hidden sm:block"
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

                    return (
                      <div
                        key={week.weekNumber}
                        className="relative flex flex-col sm:flex-row items-center justify-center w-full max-w-[660px]"
                      >
                        <div className="relative flex flex-col sm:flex-row items-center gap-3.5 sm:gap-5 w-full sm:w-auto justify-center">
                          <div
                            className={`flex flex-col items-center gap-2.5 sm:gap-4 transition-transform ${
                              labelOnLeft ? 'sm:flex-row-reverse' : 'sm:flex-row'
                            } ${windingClass}`}
                          >
                            {/* Tactile 74px Stepping-Stone Medallion */}
                            <div className="relative flex flex-col items-center shrink-0">
                              {isCurrent && (
                                <span className="mb-2 inline-flex items-center gap-1 rounded-lg bg-white border border-[#EA580C]/30 border-b-2 border-b-[#EA580C]/40 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-[#EA580C] shadow-2xs">
                                  <Sparkles className="w-3 h-3" />
                                  {medium === 'hi' ? 'आरम्भः · START' : 'START · आरम्भः'}
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={() => handleWeekClick(week.weekNumber)}
                                aria-label={
                                  unlocked
                                    ? `Week ${week.weekNumber}: ${week.titleEn}`
                                    : `Week ${week.weekNumber} locked: pass Week ${week.weekNumber - 1} exam first`
                                }
                                className={`group relative flex h-[74px] w-[74px] items-center justify-center rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C] active:translate-y-0.5 ${
                                  mastered
                                    ? 'bg-[#F59E0B] text-white border-b-4 border-[#B45309] shadow-sm hover:bg-[#D97706]'
                                    : isCurrent
                                      ? 'bg-[#EA580C] text-white border-b-4 border-[#9A3412] shadow-md hover:bg-[#C2410C]'
                                      : unlocked
                                        ? 'bg-white text-[#111827] border-2 border-[#CBD5E1] border-b-4 hover:-translate-y-0.5 hover:border-[#0F766E]'
                                        : 'bg-[#E2E8F0]/75 text-[#64748B] border-2 border-[#CBD5E1] border-b-4 border-b-[#94A3B8] cursor-not-allowed'
                                }`}
                              >
                                {(mastered || inProgress) && (
                                  <svg
                                    className="pointer-events-none absolute -inset-2 h-[90px] w-[90px] -rotate-90"
                                    viewBox="0 0 90 90"
                                    aria-hidden="true"
                                  >
                                    <circle
                                      cx="45"
                                      cy="45"
                                      r={ringR}
                                      fill="none"
                                      stroke="#E2E8F0"
                                      strokeWidth="4"
                                    />
                                    <circle
                                      cx="45"
                                      cy="45"
                                      r={ringR}
                                      fill="none"
                                      stroke={mastered ? '#F59E0B' : '#EA580C'}
                                      strokeWidth="4"
                                      strokeLinecap="round"
                                      strokeDasharray={ringC}
                                      strokeDashoffset={ringOffset}
                                    />
                                  </svg>
                                )}

                                <div className="flex flex-col items-center justify-center leading-none">
                                  {mastered ? (
                                    <Award className="w-7 h-7 text-white" />
                                  ) : isCurrent ? (
                                    <Play className="w-6 h-6 fill-white text-white ml-0.5" />
                                  ) : unlocked ? (
                                    <span className="font-deva-mula text-2xl font-bold text-[#0F766E]">
                                      {toDevanagariNumber(week.weekNumber, true)}
                                    </span>
                                  ) : (
                                    <Lock className="w-5 h-5 text-[#64748B]" />
                                  )}
                                  <span
                                    className={`mt-1 font-code text-[10px] font-bold tabular-nums ${
                                      mastered || isCurrent ? 'text-white/90' : 'text-[#64748B]'
                                    }`}
                                  >
                                    W{String(week.weekNumber).padStart(2, '0')}
                                  </span>
                                </div>
                              </button>
                            </div>

                            {/* Floating Devanagari + English/Hindi Unit Label Card */}
                            <button
                              type="button"
                              onClick={() => handleWeekClick(week.weekNumber)}
                              className={`w-[274px] sm:w-[300px] rounded-2xl border p-3.5 text-left transition-all ${
                                mastered
                                  ? 'bg-[#FFFBEB]/70 border-[#F59E0B]/50 border-b-2 border-b-[#F59E0B]/60 hover:border-[#D97706]'
                                  : isCurrent
                                    ? 'bg-white border-[#EA580C]/40 border-b-2 border-b-[#EA580C]/50 shadow-xs hover:border-[#EA580C]'
                                    : unlocked
                                      ? 'bg-white border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] hover:border-[#0F766E]/60 hover:shadow-xs'
                                      : 'bg-[#F8FAFC] border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] opacity-80 cursor-not-allowed'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                <span
                                  className={`tabular-nums ${
                                    mastered
                                      ? 'text-[#D97706]'
                                      : isCurrent
                                        ? 'text-[#EA580C]'
                                        : unlocked
                                          ? 'text-[#0F766E]'
                                          : 'text-[#64748B]'
                                  }`}
                                >
                                  {medium === 'hi'
                                    ? `सप्ताह ${toDevanagariNumber(week.weekNumber, true)}`
                                    : `Week ${String(week.weekNumber).padStart(2, '0')}`}
                                  {' · '}
                                  {medium === 'hi' ? examSpec.shortBadgeHi : examSpec.shortBadgeEn}
                                </span>

                                {mastered ? (
                                  <span className="inline-flex items-center gap-1 text-[#D97706] font-bold">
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
                                  <span className="text-[#1D4ED8] font-bold">
                                    {medium === 'hi' ? 'महापरीक्षा' : 'Milestone'}
                                  </span>
                                ) : null}
                              </div>

                              <h3
                                className={`mt-1 font-deva-mula text-[17px] font-bold leading-snug ${
                                  unlocked ? 'text-[#111827]' : 'text-[#475569]'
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
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

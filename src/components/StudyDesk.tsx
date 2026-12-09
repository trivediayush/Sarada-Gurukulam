import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Lock,
  RotateCcw,
  ShieldAlert,
  Volume2,
  X,
} from 'lucide-react';
import { type CurriculumDrill, type CurriculumWeek } from '../data/curriculum52';
import { toDevanagariNumber } from '../data/classicalCorpus';
import { useMedium } from '../context/MediumContext';
import { useStudyStore } from '../context/AuthContext';
import {
  evaluateStrictExamAnswer,
  getExamSpecForWeek,
  PANCHANGA_LIMBS,
  prepareExamSession,
  SHALAKA_METADATA,
  type StrictExamVerdict,
} from '../engine/examEngine';
import { phoneticToDevanagari } from '../engine/transliterate';
import { playMeteredChant } from '../utils/audioChant';

interface StudyDeskProps {
  week: CurriculumWeek;
  initialMode?: 'pathasara' | 'abhyasa';
  onBack: () => void;
}

type DeskPhase = 'pathasara' | 'exam_active' | 'exam_failed' | 'exam_passed';

export const StudyDesk: React.FC<StudyDeskProps> = ({
  week,
  initialMode = 'pathasara',
  onBack,
}) => {
  const { medium, setMedium, showIast, t } = useMedium();
  const { weekProgress, saveWeekProgress, resetWeekProgress } = useStudyStore();

  const examSpec = useMemo(() => getExamSpecForWeek(week.weekNumber), [week.weekNumber]);

  const [phase, setPhase] = useState<DeskPhase>('pathasara');
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(initialMode === 'abhyasa');
  const [attemptSeed, setAttemptSeed] = useState<number>(0);
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [rawInput, setRawInput] = useState<string>('');
  const [activeVerdict, setActiveVerdict] = useState<StrictExamVerdict | null>(null);
  const [failedSnapshot, setFailedSnapshot] = useState<{
    questionNumber: number;
    totalQuestions: number;
    drill: CurriculumDrill;
    verdict: StrictExamVerdict;
  } | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const currentProgress = weekProgress[week.weekNumber] ?? {
    weekNumber: week.weekNumber,
    guidebookRead: false,
    completedDrills: [],
    masteryPercent: 0,
    kanthasthaSealed: false,
    lastStudiedAt: new Date().toISOString(),
  };

  // Deterministic shuffled question & option order (re-shuffles whenever attemptSeed increments)
  const sessionQuestions = useMemo(
    () => prepareExamSession(week, attemptSeed),
    [week, attemptSeed],
  );

  const activeQuestion = sessionQuestions[questionIdx] ?? sessionQuestions[0];
  const totalQuestions = sessionQuestions.length;

  const convertedPreview = useMemo(
    () => (rawInput.trim() ? phoneticToDevanagari(rawInput) : ''),
    [rawInput],
  );

  const markGuidebookRead = useCallback(async () => {
    if (currentProgress.guidebookRead) return;
    await saveWeekProgress({
      ...currentProgress,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    });
  }, [currentProgress, saveWeekProgress]);

  const beginStrictExam = useCallback(() => {
    void markGuidebookRead();
    setShowConfirmModal(false);
    setQuestionIdx(0);
    setPassedIds([]);
    setRawInput('');
    setActiveVerdict(null);
    setFailedSnapshot(null);
    setPhase('exam_active');
  }, [markGuidebookRead]);

  const advanceAfterExactMatch = useCallback(() => {
    if (!activeVerdict?.passed) return;
    if (questionIdx >= totalQuestions - 1) {
      setPhase('exam_passed');
      return;
    }
    setQuestionIdx((idx) => idx + 1);
    setRawInput('');
    setActiveVerdict(null);
  }, [activeVerdict, questionIdx, totalQuestions]);

  const handleSubmitSingleAttempt = useCallback(async () => {
    if (!activeQuestion || submitting || activeVerdict) return;
    const candidate = rawInput.trim();
    if (!candidate) return;

    setSubmitting(true);
    try {
      const verdict = evaluateStrictExamAnswer(activeQuestion, candidate);

      if (verdict.passed) {
        const nextPassed = Array.from(new Set([...passedIds, activeQuestion.id]));
        setPassedIds(nextPassed);
        setActiveVerdict(verdict);

        const isFinal = questionIdx >= totalQuestions - 1;
        const pct = isFinal
          ? 100
          : Math.min(99, Math.round((nextPassed.length / Math.max(totalQuestions, 1)) * 100));

        await saveWeekProgress({
          ...currentProgress,
          guidebookRead: true,
          completedDrills: nextPassed,
          masteryPercent: pct,
          kanthasthaSealed: isFinal,
          lastStudiedAt: new Date().toISOString(),
        });
      } else {
        // ZERO-TOLERANCE 1-ATTEMPT RESET: Immediately terminate exam and reset week to 0%
        await resetWeekProgress(week.weekNumber);
        setPassedIds([]);
        setFailedSnapshot({
          questionNumber: questionIdx + 1,
          totalQuestions,
          drill: activeQuestion,
          verdict,
        });
        setActiveVerdict(verdict);
        setPhase('exam_failed');
      }
    } finally {
      setSubmitting(false);
    }
  }, [
    activeQuestion,
    submitting,
    activeVerdict,
    rawInput,
    passedIds,
    questionIdx,
    totalQuestions,
    saveWeekProgress,
    currentProgress,
    resetWeekProgress,
    week.weekNumber,
  ]);

  const handleReturnToPathasaraAfterReset = () => {
    setAttemptSeed((seed) => seed + 1);
    setQuestionIdx(0);
    setPassedIds([]);
    setRawInput('');
    setActiveVerdict(null);
    setFailedSnapshot(null);
    setPhase('pathasara');
  };

  // Keyboard shortcuts during active exam: 1-4 pick choice (when not locked by verdict), Enter submits/advances
  useEffect(() => {
    if (phase !== 'exam_active') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextField =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (
        !isTextField &&
        !activeVerdict &&
        activeQuestion?.choices &&
        ['1', '2', '3', '4'].includes(e.key)
      ) {
        const idx = Number(e.key) - 1;
        if (activeQuestion.choices[idx]) {
          e.preventDefault();
          setRawInput(activeQuestion.choices[idx]);
        }
      } else if (e.key === 'Enter' && !e.shiftKey) {
        if (activeVerdict?.passed) {
          e.preventDefault();
          advanceAfterExactMatch();
        } else if (!activeVerdict && rawInput.trim()) {
          e.preventDefault();
          void handleSubmitSingleAttempt();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    activeVerdict,
    activeQuestion,
    rawInput,
    advanceAfterExactMatch,
    handleSubmitSingleAttempt,
  ]);

  const activeLimbMeta = activeQuestion?.limb ? PANCHANGA_LIMBS[activeQuestion.limb] : null;
  const activeShalakaMeta = activeQuestion?.shalaka ? SHALAKA_METADATA[activeQuestion.shalaka] : null;
  const examPct =
    phase === 'exam_passed'
      ? 100
      : phase === 'exam_failed'
        ? 0
        : totalQuestions > 0
          ? Math.round((passedIds.length / totalQuestions) * 100)
          : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Week ${week.weekNumber} Gurukul Study & Examination Desk`}
      className="fixed inset-0 z-50 flex flex-col bg-[#F6F7FB] text-[#111827]"
    >
      {/* Top Distraction-Free Focused Bar */}
      <header className="shrink-0 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-3 sm:gap-5">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Close workspace and return to Sopāna Path"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#111827] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="hidden sm:block leading-tight">
              <span className="block text-[11px] font-bold text-[#0F766E]">
                {medium === 'hi'
                  ? `सोपान ${toDevanagariNumber(week.sopanaNumber, true)} · सप्ताह ${toDevanagariNumber(week.weekNumber, true)}`
                  : `Sopāna ${week.sopanaNumber} · Week ${String(week.weekNumber).padStart(2, '0')}`}
              </span>
              <span className="block font-deva-mula text-sm font-bold text-[#111827] truncate max-w-[210px]">
                {week.sanskritTitle}
              </span>
            </div>
          </div>

          {/* Center Progress Indicator */}
          {phase === 'exam_active' ? (
            <div className="flex-1 max-w-md flex items-center gap-3">
              <div
                role="progressbar"
                aria-valuenow={passedIds.length}
                aria-valuemin={0}
                aria-valuemax={totalQuestions}
                aria-label="Strict examination progress"
                className="flex-1 flex items-center gap-1"
              >
                {sessionQuestions.map((q, idx) => {
                  const done = passedIds.includes(q.id);
                  const current = idx === questionIdx && !done;
                  return (
                    <span
                      key={q.id}
                      className={`h-2.5 flex-1 rounded-full transition-colors ${
                        done ? 'bg-[#059669]' : current ? 'bg-[#EA580C]' : 'bg-[#E2E8F0]'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="font-code text-xs font-bold text-[#111827] tabular-nums shrink-0">
                {questionIdx + 1}/{totalQuestions}
              </span>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-xs font-bold text-[#475569]">
              <span className="rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] px-2.5 py-1 text-[#0F766E]">
                {medium === 'hi' ? examSpec.shortBadgeHi : examSpec.shortBadgeEn}
              </span>
              <span className="font-code tabular-nums text-[#64748B]">
                {currentProgress.kanthasthaSealed
                  ? '100% Kaṇṭhastha'
                  : `${currentProgress.masteryPercent}%`}
              </span>
            </div>
          )}

          {/* Right Controls: Strict Badge (during exam) + Medium Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            {phase === 'exam_active' && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-extrabold text-[#DC2626] whitespace-nowrap">
                <ShieldAlert className="w-3.5 h-3.5" />
                {medium === 'hi' ? '१-प्रयास · ०% रीसेट' : '1-Attempt · 0% Reset'}
              </span>
            )}

            <div
              role="group"
              aria-label="In-desk medium switcher"
              className="inline-flex rounded-xl bg-[#F1F5F9] p-1 border border-[#E2E8F0]"
            >
              <button
                type="button"
                onClick={() => setMedium('en')}
                aria-pressed={medium === 'en'}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                  medium === 'en' ? 'bg-white text-[#EA580C] shadow-2xs' : 'text-[#475569]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setMedium('hi')}
                aria-pressed={medium === 'hi'}
                className={`rounded-lg px-2.5 py-1 font-deva-tika text-xs font-bold whitespace-nowrap ${
                  medium === 'hi' ? 'bg-white text-[#EA580C] shadow-2xs' : 'text-[#475569]'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Scrollable Stage */}
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-[920px]">
          {/* Sealed Banner on Pāṭha-Sāra */}
          {phase === 'pathasara' && currentProgress.kanthasthaSealed && (
            <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-xs font-bold text-[#B45309]">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#D97706]" />
              <span>{t.desk.unitMasteredBanner}</span>
            </div>
          )}

          {/* ========================================================== */}
          {/* PHASE 1: PĀṬHA-SĀRA (UNSCORED SCHOLARLY STUDY GUIDEBOOK)   */}
          {/* ========================================================== */}
          {phase === 'pathasara' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
                      <BookOpen className="w-3.5 h-3.5" />
                      {medium === 'hi' ? 'चरण १ · पाठ-सार (अमूल्याङ्कित अध्ययन)' : 'Phase 1 · Pāṭha-Sāra (Unscored Study)'}
                      {' · '}
                      {week.keyTextSource}
                    </span>
                    <h1 className="font-deva-mula text-2xl sm:text-3xl font-bold text-[#111827]">
                      {week.sanskritTitle}
                    </h1>
                    {showIast && (
                      <p className="text-sm italic text-[#475569]">{week.iastTitle}</p>
                    )}
                    <p
                      className={`text-sm font-semibold text-[#1D4ED8] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      {medium === 'hi' ? week.titleHi : week.titleEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => playMeteredChant(['G', 'L', 'G', 'G', 'L', 'G'])}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] border-b-2 bg-[#F8FAFC] px-3.5 py-2 text-xs font-bold text-[#0F766E] hover:bg-white active:translate-y-0.5 transition-all"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{medium === 'hi' ? 'सस्वर श्रवण' : 'Recite Cadence'}</span>
                  </button>
                </div>

                {/* Guidebook Mūla + Bilingual Commentary */}
                <div className="space-y-4">
                  <p
                    className={`text-[15px] leading-relaxed text-[#111827] ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
                    {medium === 'hi' ? week.summaryHi : week.summaryEn}
                  </p>

                  <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4 sm:p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-extrabold tracking-wide text-[#1D4ED8]">
                        {medium === 'hi'
                          ? 'पाठ-सार एवं पाणिनीय सिद्धान्त'
                          : 'Pāṭha-Sāra & Pāṇinian Commentary'}
                      </h2>
                      <span className="font-code text-[11px] font-semibold text-[#0F766E]">
                        {week.keyTextSource}
                      </span>
                    </div>
                    <p
                      className={`text-sm leading-relaxed text-[#111827] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      {medium === 'hi' ? week.pathasaraHi : week.pathasaraEn}
                    </p>
                  </div>
                </div>

                {/* Paradigm Reference Table */}
                {week.paradigmTable.length > 0 && (
                  <div className="space-y-2.5">
                    <h2 className="text-sm font-bold text-[#111827]">
                      {t.desk.paradigmTitle}
                    </h2>
                    <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-bold text-[#475569]">
                            <th className="px-4 py-2.5">
                              {medium === 'hi' ? 'विभाग / विभक्ति' : 'Category / Case'}
                            </th>
                            <th className="px-4 py-2.5">
                              {medium === 'hi' ? 'संस्कृत रूपाणि' : 'Sanskrit Forms'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                          {week.paradigmTable.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#F8FAFC]/80">
                              <td className="px-4 py-2.5 align-top">
                                <span className="block font-deva-tika text-sm font-semibold text-[#1D4ED8]">
                                  {row.labelSa}
                                </span>
                                <span
                                  className={`block text-xs text-[#475569] ${
                                    medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                                  }`}
                                >
                                  {medium === 'hi' ? row.labelHi : row.labelEn}
                                </span>
                              </td>
                              <td className="px-4 py-2.5">
                                <div className="flex flex-wrap gap-2">
                                  {row.forms.map((form, fIdx) => (
                                    <span
                                      key={fIdx}
                                      className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 font-deva-mula text-base text-[#111827]"
                                    >
                                      {form}
                                    </span>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Phase 2 Examination Blueprint Notice */}
                <div className="rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-[#9A3412]">
                      <ShieldAlert className="w-4 h-4 text-[#EA580C]" />
                      <span>{medium === 'hi' ? examSpec.titleHi : examSpec.titleEn}</span>
                    </h2>
                    <span className="font-code text-xs font-bold text-[#DC2626]">
                      {medium === 'hi' ? '१-प्रयास · ०% रीसेट नियम' : '1-Attempt · 0% Reset Rule'}
                    </span>
                  </div>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed text-[#7C2D12] ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
                    {medium === 'hi'
                      ? `इस परीक्षा में कुल ${totalQuestions} प्रामाणिक प्रश्न हैं (पञ्चाङ्ग: मूल-शुद्धि, पदच्छेद-सन्धि, प्रक्रिया/रूप-सिद्धि, अन्वय-कारक, अर्थ-कोश)। परीक्षा के समय टीका व अनुवृत्ति संकेत छिपे रहेंगे। किसी एक भी उत्तर की त्रुटि पर परीक्षा तत्काल समाप्त होकर इस सप्ताह की प्रगति ०% हो जाएगी।`
                      : `This examination tests ${totalQuestions} classical questions across all 5 Pañcāṅga Limbs (Mūla-Śuddhi, Padaccheda & Sandhi, Prakriyā, Anvaya & Kāraka, Artha & Kośa). During the exam, Ṭīkā hints are hidden, retries are disabled, and any single wrong answer immediately ends the exam and resets this week's progress to 0%.`}
                  </p>
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => void markGuidebookRead()}
                    className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-4 py-2.5 text-xs font-bold text-[#475569] hover:text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    {currentProgress.guidebookRead ? `✓ ${t.desk.guidebookRead}` : t.desk.markRead}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowConfirmModal(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] border-b-4 border-[#9A3412] px-6 py-3 text-sm font-bold text-white hover:bg-[#C2410C] active:translate-y-0.5 transition-all"
                  >
                    <span>
                      {medium === 'hi'
                        ? `परीक्षा आरम्भ करें (${totalQuestions} प्रश्न)`
                        : `Enter Examination (${totalQuestions} Qs)`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* PHASE 2: STRICT 1-ATTEMPT ACTIVE EXAMINATION               */}
          {/* ========================================================== */}
          {phase === 'exam_active' && activeQuestion && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] p-6 sm:p-8 space-y-6">
                {/* Active Question Header: Pañcāṅga Limb + Śalākā (if Week 52) + Audio */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-lg bg-[#0F766E] px-2.5 py-1 font-code font-bold text-white tabular-nums">
                      {medium === 'hi'
                        ? `प्रश्न ${questionIdx + 1} / ${totalQuestions}`
                        : `Question ${questionIdx + 1} / ${totalQuestions}`}
                    </span>

                    {activeShalakaMeta && (
                      <span className="rounded-lg bg-[#FFFBEB] border border-[#F59E0B]/40 px-2.5 py-1 font-bold text-[#B45309]">
                        {medium === 'hi' ? activeShalakaMeta.hi : activeShalakaMeta.en}
                      </span>
                    )}

                    {activeLimbMeta && (
                      <span className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 font-bold text-[#1D4ED8]">
                        {medium === 'hi' ? activeLimbMeta.titleHi : activeLimbMeta.titleEn}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => playMeteredChant(['G', 'L', 'G', 'G', 'L', 'G'])}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] border-b-2 bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#0F766E] hover:bg-white active:translate-y-0.5 transition-all"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{medium === 'hi' ? 'सस्वर श्रवण' : 'Recite Cadence'}</span>
                  </button>
                </div>

                {/* Large Devanagari Examination Prompt (ZERO Ṭīkā / Anuvṛtti leaks!) */}
                <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] px-5 py-6 text-center space-y-2">
                  <p className="font-deva-mula text-[24px] sm:text-[28px] leading-[1.7] text-[#111827]">
                    {activeQuestion.promptSa}
                  </p>
                  {showIast && (
                    <p className="text-sm italic text-[#475569]">{activeQuestion.promptIast}</p>
                  )}
                </div>

                {/* Bilingual Instruction */}
                <p
                  className={`text-base font-semibold text-[#111827] ${
                    medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                  }`}
                >
                  {medium === 'hi' ? activeQuestion.promptHi : activeQuestion.promptEn}
                </p>

                {/* Shuffled Multiple-Choice Tiles (Keys 1-4) */}
                {activeQuestion.choices && activeQuestion.choices.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeQuestion.choices.map((choice, cIdx) => {
                      const selected = rawInput.trim() === choice;
                      const isLocked = Boolean(activeVerdict);
                      return (
                        <button
                          key={`${activeQuestion.id}-${cIdx}`}
                          type="button"
                          disabled={isLocked}
                          onClick={() => setRawInput(choice)}
                          className={`flex items-center justify-between gap-3 rounded-xl border border-b-2 px-4 py-3 text-left transition-all active:translate-y-0.5 disabled:cursor-default ${
                            selected && activeVerdict?.passed
                              ? 'border-[#059669] border-b-[#047857] bg-[#ECFDF5] text-[#065F46]'
                              : selected
                                ? 'border-[#EA580C] border-b-[#9A3412] bg-[#FFF7ED] text-[#9A3412] shadow-xs'
                                : 'border-[#CBD5E1] bg-white text-[#111827] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <span className="font-deva-mula text-lg sm:text-xl font-medium leading-snug">
                            {choice}
                          </span>
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-code text-xs font-bold ${
                              selected && activeVerdict?.passed
                                ? 'border-[#059669] bg-[#059669] text-white'
                                : selected
                                  ? 'border-[#EA580C] bg-[#EA580C] text-white'
                                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]'
                            }`}
                          >
                            {cIdx + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Direct Phonetic Devanagari IME Input (for strict Halanta / Visarga / Anusvāra typing) */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                    <span>{t.desk.imeHint}</span>
                    {convertedPreview && convertedPreview !== rawInput && (
                      <span className="font-deva-mula text-base font-bold text-[#1D4ED8]">
                        → {convertedPreview}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={Boolean(activeVerdict)}
                    value={rawInput}
                    onChange={(e) => setRawInput(e.target.value)}
                    placeholder={t.desk.inputPlaceholder}
                    aria-label="Enter exact Sanskrit answer in Devanagari or phonetic Roman"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 font-deva-mula text-xl text-[#111827] placeholder:font-ui placeholder:text-sm placeholder:text-[#94A3B8] focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/15 focus:outline-none disabled:bg-[#F8FAFC] disabled:text-[#475569]"
                  />
                </div>

                {/* Strict Exam Notice (replaces Ṭīkā hints while question is unanswered) */}
                {!activeVerdict && (
                  <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs text-[#475569]">
                    <Lock className="w-3.5 h-3.5 shrink-0 text-[#64748B]" />
                    <span>
                      {medium === 'hi'
                        ? 'परीक्षा काल में व्याकरणिक टीका व अनुवृत्ति संकेत बन्द हैं · प्रत्येक प्रश्न पर केवल १ प्रयास।'
                        : 'Ṭīkā commentary and Anuvṛtti hints are locked during examination · Strictly 1 attempt per question.'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* PHASE 2B: CRIMSON PĀṆINIAN FAILURE DIAGNOSTIC (0% RESET)   */}
          {/* ========================================================== */}
          {phase === 'exam_failed' && failedSnapshot && (
            <div
              role="alert"
              className="rounded-2xl bg-white border-2 border-[#FECACA] border-b-4 border-b-[#DC2626] overflow-hidden shadow-sm"
            >
              <div className="bg-[#FEF2F2] border-b border-[#FECACA] px-6 py-5 flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DC2626] text-white">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-code text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                    {medium === 'hi'
                      ? `परीक्षा समाप्त · प्रश्न ${failedSnapshot.questionNumber} / ${failedSnapshot.totalQuestions}`
                      : `Examination Terminated · Question ${failedSnapshot.questionNumber} / ${failedSnapshot.totalQuestions}`}
                  </p>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#991B1B]">
                    {medium === 'hi'
                      ? `सप्ताह ${toDevanagariNumber(week.weekNumber, true)} की प्रगति ०% पर पुनर्स्थापित की गई`
                      : `Week ${String(week.weekNumber).padStart(2, '0')} Progress Reset to 0%`}
                  </h2>
                  <p className={`text-xs sm:text-sm text-[#7F1D1D] ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}>
                    {medium === 'hi'
                      ? 'गुरुकुल १-प्रयास अनुशासन के अनुसार किसी एक अशुद्धि पर परीक्षा रुक जाती है। पाठ-सार का पुनः अध्ययन कर नवीन प्रश्न-क्रम से प्रयास करें।'
                      : 'Under Gurukul 1-attempt discipline, any single inaccuracy terminates the examination and resets week progress to 0%. Re-study Pāṭha-Sāra and attempt again with freshly shuffled questions.'}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {/* Missed Prompt */}
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
                  <span className="text-[11px] font-bold text-[#64748B]">
                    {medium === 'hi' ? 'अशुद्ध प्रश्नः' : 'Missed Prompt'}
                  </span>
                  <p className="font-deva-mula text-xl font-bold text-[#111827]">
                    {failedSnapshot.drill.promptSa}
                  </p>
                  <p className="text-xs text-[#475569]">
                    {medium === 'hi' ? failedSnapshot.drill.promptHi : failedSnapshot.drill.promptEn}
                  </p>
                </div>

                {/* Side-by-side Submitted vs Expected */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/70 p-4 space-y-1">
                    <span className="text-[11px] font-bold text-[#DC2626]">
                      {medium === 'hi' ? 'आपका प्रदत्त उत्तर' : 'Your Submitted Form'}
                    </span>
                    <p className="font-deva-mula text-2xl font-bold text-[#991B1B]">
                      {failedSnapshot.verdict.candidateDeva || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/70 p-4 space-y-1">
                    <span className="text-[11px] font-bold text-[#059669]">
                      {medium === 'hi' ? 'शुद्ध शास्त्रीय रूप' : 'Expected Classical Form'}
                    </span>
                    <p className="font-deva-mula text-2xl font-bold text-[#065F46]">
                      {failedSnapshot.verdict.expectedDeva}
                    </p>
                  </div>
                </div>

                {/* Pāṇinian Rule Violated + Diagnostics */}
                <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1D4ED8]">
                      {medium === 'hi' ? 'पाणिनीय दोष-निदानम् (उल्लङ्घित सूत्रम्)' : 'Pāṇinian Failure Diagnostic (Rule Violated)'}
                    </span>
                    <span className="font-code text-xs font-bold text-[#0F766E]">
                      {failedSnapshot.drill.sutraRef}
                    </span>
                  </div>

                  {failedSnapshot.verdict.diagnostics.map((d, i) => (
                    <div key={i} className="space-y-0.5 text-xs sm:text-sm">
                      <p className="font-code text-[11px] font-bold text-[#DC2626]">
                        {d.code} · {d.sutraId}
                        {d.hindiInterference
                          ? medium === 'hi'
                            ? ' · हिन्दी-प्रभाव अशुद्धि'
                            : ' · Hindi-Interference Detected'
                          : ''}
                      </p>
                      <p className={`text-[#111827] font-medium ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}>
                        {medium === 'hi' ? d.messageHi : d.messageEn}
                      </p>
                    </div>
                  ))}

                  <div className="border-t border-[#BFDBFE]/80 pt-3 text-xs sm:text-sm text-[#1E3A8A]">
                    <span className="font-bold">
                      {medium === 'hi' ? 'शास्त्रीय टीका: ' : 'Classical Ṭīkā: '}
                    </span>
                    <span className={medium === 'hi' ? 'font-deva-tika' : 'font-ui'}>
                      {medium === 'hi' ? failedSnapshot.drill.tikaHi : failedSnapshot.drill.tikaEn}
                    </span>
                  </div>
                </div>

                {/* Single Required Recovery Action */}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleReturnToPathasaraAfterReset}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] border-b-4 border-[#9A3412] px-6 py-3 text-sm font-bold text-white hover:bg-[#C2410C] active:translate-y-0.5 transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>
                      {medium === 'hi'
                        ? 'पाठ-सार पर लौटें एवं पुनः अध्ययन करें'
                        : 'Return to Pāṭha-Sāra & Re-Study'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* PHASE 2C: MARIGOLD GOLD 100% KAṆṬHASTHA COMPLETION SEAL    */}
          {/* ========================================================== */}
          {phase === 'exam_passed' && (
            <div className="rounded-2xl bg-white border-2 border-[#F59E0B]/60 border-b-4 border-b-[#D97706] p-8 text-center space-y-6 shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F59E0B] text-white border-b-4 border-[#B45309] shadow-md">
                <Award className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="inline-block rounded-lg bg-[#FFFBEB] border border-[#F59E0B]/40 px-3 py-1 font-code text-xs font-extrabold text-[#B45309]">
                  {totalQuestions} / {totalQuestions} · 100% KAṆṬHASTHA SEALED
                </span>
                <h2 className="font-deva-mula text-2xl sm:text-3xl font-bold text-[#111827]">
                  {medium === 'hi'
                    ? `सप्ताह ${toDevanagariNumber(week.weekNumber, true)} कण्ठस्थ-मुद्रितः!`
                    : `Week ${String(week.weekNumber).padStart(2, '0')} Sealed at 100% Kaṇṭhastha!`}
                </h2>
                <p className={`mx-auto max-w-xl text-sm text-[#475569] ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}>
                  {week.weekNumber < 52
                    ? medium === 'hi'
                      ? `आपने बिना किसी त्रुटि के समस्त ${totalQuestions} प्रश्न उत्तीर्ण किए। अब सप्ताह ${toDevanagariNumber(week.weekNumber + 1, true)} सोपान-पथ पर खुल गया है।`
                      : `You passed all ${totalQuestions}/${totalQuestions} classical questions with zero mistakes. Week ${String(week.weekNumber + 1).padStart(2, '0')} is now unlocked on your Sopāna Path.`
                    : medium === 'hi'
                      ? 'अभिनन्दनम्! आपने समस्त पञ्च-शलाका महापरीक्षा (२५/२५) उत्तीर्ण कर शारदा गुरुकुलम् का ५२-सप्ताह पाठ्यक्रम पूर्ण किया।'
                      : 'Congratulations! You have passed the 25/25 Pañca-Śalākā Graduation Capstone and completed the full 52-week Śāradā Gurukulam mastery ledger.'}
                </p>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] border-b-4 border-[#115E59] px-7 py-3 text-sm font-bold text-white hover:bg-[#0D655E] active:translate-y-0.5 transition-all"
                >
                  <span>
                    {medium === 'hi'
                      ? 'सोपान-पथ पर लौटें'
                      : week.weekNumber < 52
                        ? `Return to Sopāna Path (Week ${String(week.weekNumber + 1).padStart(2, '0')} Unlocked)`
                        : 'Return to Sopāna Path'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Sticky Footer Bar during Active Examination */}
      {phase === 'exam_active' && (
        <footer
          role="status"
          aria-live="polite"
          className={`shrink-0 border-t transition-colors ${
            activeVerdict?.passed
              ? 'border-[#A7F3D0] bg-[#ECFDF5]'
              : 'border-[#E2E8F0] bg-white'
          }`}
        >
          <div className="mx-auto flex max-w-[920px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            {activeVerdict?.passed ? (
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0 text-[#059669] mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-sm font-extrabold text-[#059669]">
                    {medium === 'hi' ? 'शुद्धम्! अचूक उत्तरम्' : 'Exact Match! Verified'}
                    {' · '}
                    <span className="font-code text-xs text-[#1D4ED8]">
                      {activeQuestion.sutraRef}
                    </span>
                  </p>
                  <p
                    className={`text-xs sm:text-sm font-medium text-[#065F46] ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
                    {medium === 'hi' ? activeQuestion.tikaHi : activeQuestion.tikaEn}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span className="font-code font-bold text-[#111827] tabular-nums">
                  {examPct}%
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {medium === 'hi'
                    ? 'कुञ्जी १–४ चुनें या देवनागरी लिखें · Enter से जाँचें'
                    : 'Press 1–4 or type Devanagari · Enter submits single attempt'}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2.5 sm:shrink-0">
              {activeVerdict?.passed ? (
                <button
                  type="button"
                  onClick={advanceAfterExactMatch}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#059669] border-b-4 border-[#047857] px-7 py-3 text-sm font-bold text-white hover:bg-[#047857] active:translate-y-0.5 transition-all"
                >
                  <span>
                    {questionIdx < totalQuestions - 1
                      ? medium === 'hi'
                        ? `अगला प्रश्न (${questionIdx + 2}/${totalQuestions})`
                        : `Next Question (${questionIdx + 2}/${totalQuestions})`
                      : medium === 'hi'
                        ? 'सप्ताह १००% कण्ठस्थ मुद्रित करें'
                        : 'Seal Week at 100% Kaṇṭhastha'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!rawInput.trim() || submitting}
                  onClick={() => void handleSubmitSingleAttempt()}
                  className="w-full sm:w-auto rounded-xl bg-[#EA580C] border-b-4 border-[#9A3412] px-7 py-3 text-sm font-bold text-white hover:bg-[#C2410C] disabled:bg-[#CBD5E1] disabled:border-[#94A3B8] disabled:text-[#64748B] active:translate-y-0.5 transition-all"
                >
                  {medium === 'hi' ? 'उत्तर प्रस्तुत करें (१ प्रयास)' : 'Submit Answer (1 Attempt)'}
                </button>
              )}
            </div>
          </div>
        </footer>
      )}

      {/* Pre-Exam Confirmation Modal */}
      {showConfirmModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="exam-confirm-title"
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E2E8F0] border-b-4 border-b-[#CBD5E1] p-6 sm:p-7 space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="font-code text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C]">
                  {medium === 'hi' ? examSpec.shortBadgeHi : examSpec.shortBadgeEn}
                </span>
                <h2 id="exam-confirm-title" className="text-lg font-extrabold text-[#111827]">
                  {medium === 'hi'
                    ? 'कठोर गुरुकुल परीक्षा-नियम पुष्टिः'
                    : 'Confirm Strict Examination Rules'}
                </h2>
              </div>
            </div>

            <ul
              className={`space-y-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs sm:text-sm text-[#334155] ${
                medium === 'hi' ? 'font-deva-tika' : 'font-ui'
              }`}
            >
              <li className="flex items-start gap-2">
                <span className="font-code font-bold text-[#0F766E]">01.</span>
                <span>
                  {medium === 'hi'
                    ? `कुल ${totalQuestions} प्रश्न (${examSpec.titleHi}) — १००% (${totalQuestions}/${totalQuestions}) शुद्ध उत्तर अनिवार्य।`
                    : `${totalQuestions} questions (${examSpec.titleEn}) — 100% (${totalQuestions}/${totalQuestions}) accuracy required to seal this week.`}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-code font-bold text-[#1D4ED8]">02.</span>
                <span>
                  {medium === 'hi'
                    ? 'परीक्षा के दौरान व्याकरणिक टीका व अनुवृत्ति संकेत छिपे रहेंगे तथा प्रश्न छोड़ना या पीछे जाना वर्जित है।'
                    : 'Ṭīkā commentaries and Anuvṛtti hints are hidden during the exam; retries, skipping, and going back are disabled.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-code font-bold text-[#DC2626]">03.</span>
                <span className="font-semibold text-[#991B1B]">
                  {medium === 'hi'
                    ? `किसी एक भी अशुद्ध उत्तर पर परीक्षा तत्काल समाप्त हो जाएगी और सप्ताह ${toDevanagariNumber(week.weekNumber, true)} की प्रगति ०% हो जाएगी।`
                    : `Any single wrong answer immediately terminates the examination and resets Week ${String(week.weekNumber).padStart(2, '0')} progress to 0%.`}
                </span>
              </li>
            </ul>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#475569] hover:text-[#111827] hover:bg-[#F8FAFC]"
              >
                {medium === 'hi' ? 'पाठ-सार पर लौटें' : 'Return to Pāṭha-Sāra'}
              </button>
              <button
                type="button"
                onClick={beginStrictExam}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] border-b-4 border-[#9A3412] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#C2410C] active:translate-y-0.5 transition-all"
              >
                <span>
                  {medium === 'hi' ? 'कठोर परीक्षा आरम्भ करें' : 'Begin Strict Examination'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

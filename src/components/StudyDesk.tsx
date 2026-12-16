import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
import { useStudyStore, type SanitizedExamQuestion } from '../context/AuthContext';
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
import { MediumSwitchPill } from './MediumSwitchPill';
import { MangalaStarIcon } from './YantraIcons';
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_CARD_VARIANTS,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
} from '../utils/motionPresets';

interface StudyDeskProps {
  week: CurriculumWeek;
  initialMode?: 'pathasara' | 'abhyasa';
  onBack: () => void;
}

type DeskPhase = 'pathasara' | 'exam_active' | 'exam_failed' | 'exam_passed';

const SOPANA_HEADER_STYLES: Record<
  number,
  { banner: string; border: string; kicker: string; accentText: string }
> = {
  1: {
    banner: 'bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#D97706]',
    border: 'border-b-[#9A3412]',
    kicker: 'text-[#FEF3C7]',
    accentText: 'text-[#C2410C]',
  },
  2: {
    banner: 'bg-gradient-to-r from-[#0D9488] via-[#0F766E] to-[#0284C7]',
    border: 'border-b-[#115E59]',
    kicker: 'text-[#CCFBF1]',
    accentText: 'text-[#0F766E]',
  },
  3: {
    banner: 'bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#4F46E5]',
    border: 'border-b-[#1E3A8A]',
    kicker: 'text-[#DBEAFE]',
    accentText: 'text-[#1D4ED8]',
  },
  4: {
    banner: 'bg-gradient-to-r from-[#E11D48] via-[#DB2777] to-[#9333EA]',
    border: 'border-b-[#9F1239]',
    kicker: 'text-[#FCE7F3]',
    accentText: 'text-[#BE123C]',
  },
  5: {
    banner: 'bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#4338CA]',
    border: 'border-b-[#4C1D95]',
    kicker: 'text-[#EDE9FE]',
    accentText: 'text-[#6D28D9]',
  },
};

const CELEBRATION_PETALS = [
  { x: -120, y: -56, color: '#F59E0B', rotate: -35, delay: 0.05 },
  { x: -72, y: -88, color: '#F97316', rotate: 24, delay: 0.1 },
  { x: 0, y: -102, color: '#10B981', rotate: -15, delay: 0.14 },
  { x: 74, y: -86, color: '#2563EB', rotate: 30, delay: 0.08 },
  { x: 122, y: -52, color: '#E11D48', rotate: -25, delay: 0.12 },
  { x: -96, y: 12, color: '#8B5CF6', rotate: 45, delay: 0.16 },
  { x: 98, y: 16, color: '#0D9488', rotate: -40, delay: 0.18 },
];

export const StudyDesk: React.FC<StudyDeskProps> = ({
  week,
  initialMode = 'pathasara',
  onBack,
}) => {
  const { medium, isSwitching, showIast, t } = useMedium();
  const {
    isAuthenticated,
    weekProgress,
    saveWeekProgress,
    markWeekGuidebookRead,
    resetWeekProgress,
    startAuthoritativeExam,
    submitAuthoritativeExamAnswer,
  } = useStudyStore();

  const examSpec = useMemo(() => getExamSpecForWeek(week.weekNumber), [week.weekNumber]);
  const stageStyle = SOPANA_HEADER_STYLES[week.sopanaNumber] ?? SOPANA_HEADER_STYLES[1];

  const [phase, setPhase] = useState<DeskPhase>('pathasara');
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(initialMode === 'abhyasa');
  const [showCascadeConfirm, setShowCascadeConfirm] = useState<boolean>(false);
  const [attemptSeed, setAttemptSeed] = useState<number>(0);
  const [serverSessionId, setServerSessionId] = useState<string | null>(null);
  const [serverQuestions, setServerQuestions] = useState<SanitizedExamQuestion[] | null>(null);
  const [examError, setExamError] = useState<string | null>(null);
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [rawInput, setRawInput] = useState<string>('');
  const [activeVerdict, setActiveVerdict] = useState<StrictExamVerdict | null>(null);
  const [passedFeedbackTika, setPassedFeedbackTika] = useState<{
    tikaEn: string;
    tikaHi: string;
  } | null>(null);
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

  // Guest Desk local deterministic shuffled questions; authenticated sessions receive sanitized questions from server
  const guestSessionQuestions = useMemo(
    () => prepareExamSession(week, attemptSeed),
    [week, attemptSeed],
  );

  const sessionQuestions: Array<CurriculumDrill | SanitizedExamQuestion> =
    isAuthenticated && serverQuestions ? serverQuestions : guestSessionQuestions;

  const activeQuestion = sessionQuestions[questionIdx] ?? sessionQuestions[0];
  const totalQuestions = sessionQuestions.length;

  const convertedPreview = useMemo(
    () => (rawInput.trim() ? phoneticToDevanagari(rawInput) : ''),
    [rawInput],
  );

  const markGuidebookRead = useCallback(async () => {
    if (currentProgress.guidebookRead) return;
    await markWeekGuidebookRead(week.weekNumber);
  }, [currentProgress.guidebookRead, markWeekGuidebookRead, week.weekNumber]);

  const beginStrictExam = useCallback(async () => {
    setExamError(null);
    setSubmitting(true);
    try {
      void markGuidebookRead();
      if (isAuthenticated) {
        const started = await startAuthoritativeExam(week.weekNumber);
        setServerSessionId(started.sessionId);
        setServerQuestions(started.questions);
        setAttemptSeed(started.attemptSeed);
      } else {
        setServerSessionId(null);
        setServerQuestions(null);
      }
      setShowConfirmModal(false);
      setQuestionIdx(0);
      setPassedIds([]);
      setRawInput('');
      setActiveVerdict(null);
      setPassedFeedbackTika(null);
      setFailedSnapshot(null);
      setPhase('exam_active');
    } catch (err) {
      setExamError(
        err instanceof Error
          ? err.message
          : medium === 'hi'
            ? 'परीक्षा आरम्भ नहीं हो सकी। कृपया पुनः प्रयास करें।'
            : 'Unable to start examination. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }, [isAuthenticated, markGuidebookRead, medium, startAuthoritativeExam, week.weekNumber]);

  const advanceAfterExactMatch = useCallback(() => {
    if (!activeVerdict?.passed) return;
    if (questionIdx >= totalQuestions - 1) {
      setPhase('exam_passed');
      return;
    }
    setQuestionIdx((idx) => idx + 1);
    setRawInput('');
    setActiveVerdict(null);
    setPassedFeedbackTika(null);
  }, [activeVerdict, questionIdx, totalQuestions]);

  const handleSubmitSingleAttempt = useCallback(async () => {
    if (!activeQuestion || submitting || activeVerdict) return;
    const candidate = rawInput.trim();
    if (!candidate) return;

    setSubmitting(true);
    setExamError(null);
    try {
      if (isAuthenticated && serverSessionId) {
        const resp = await submitAuthoritativeExamAnswer(
          week.weekNumber,
          serverSessionId,
          activeQuestion.id,
          candidate,
        );

        if (resp.passed) {
          const nextPassed = Array.from(new Set([...passedIds, activeQuestion.id]));
          setPassedIds(nextPassed);
          setActiveVerdict(resp.verdict);
          setPassedFeedbackTika({
            tikaEn: resp.tikaEn ?? '',
            tikaHi: resp.tikaHi ?? '',
          });
        } else {
          setServerSessionId(null);
          setPassedIds([]);
          setFailedSnapshot({
            questionNumber: questionIdx + 1,
            totalQuestions,
            drill: resp.question ?? (activeQuestion as CurriculumDrill),
            verdict: resp.verdict,
          });
          setActiveVerdict(resp.verdict);
          setPhase('exam_failed');
        }
        return;
      }

      // Guest Desk local deterministic grading
      const localDrill = activeQuestion as CurriculumDrill;
      const verdict = evaluateStrictExamAnswer(localDrill, candidate);

      if (verdict.passed) {
        const nextPassed = Array.from(new Set([...passedIds, localDrill.id]));
        setPassedIds(nextPassed);
        setActiveVerdict(verdict);
        setPassedFeedbackTika({
          tikaEn: localDrill.tikaEn,
          tikaHi: localDrill.tikaHi,
        });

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
        await resetWeekProgress(week.weekNumber, false);
        setPassedIds([]);
        setFailedSnapshot({
          questionNumber: questionIdx + 1,
          totalQuestions,
          drill: localDrill,
          verdict,
        });
        setActiveVerdict(verdict);
        setPhase('exam_failed');
      }
    } catch (err) {
      setExamError(
        err instanceof Error
          ? err.message
          : medium === 'hi'
            ? 'उत्तर सत्यापन में त्रुटि आई।'
            : 'Answer verification failed.',
      );
    } finally {
      setSubmitting(false);
    }
  }, [
    activeQuestion,
    submitting,
    activeVerdict,
    rawInput,
    isAuthenticated,
    serverSessionId,
    submitAuthoritativeExamAnswer,
    week.weekNumber,
    passedIds,
    questionIdx,
    totalQuestions,
    saveWeekProgress,
    currentProgress,
    resetWeekProgress,
    medium,
  ]);

  const handleReturnToPathasaraAfterReset = () => {
    setAttemptSeed((seed) => seed + 1);
    setServerSessionId(null);
    setServerQuestions(null);
    setExamError(null);
    setQuestionIdx(0);
    setPassedIds([]);
    setRawInput('');
    setActiveVerdict(null);
    setPassedFeedbackTika(null);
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
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Week ${week.weekNumber} Gurukul Study & Examination Desk`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col bg-[#F4F6FF] text-[#0F172A]"
    >
      {/* Top Distraction-Free Focused Bar */}
      <header className="shrink-0 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs px-4 py-3 sm:px-6 shadow-2xs">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-3 sm:gap-5">
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={onBack}
              aria-label="Close workspace and return to Sopāna Path"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A] transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>
            <div className="hidden sm:block leading-tight">
              <span className={`block text-[11px] font-extrabold ${stageStyle.accentText}`}>
                {medium === 'hi'
                  ? `सोपान ${toDevanagariNumber(week.sopanaNumber, true)} · सप्ताह ${toDevanagariNumber(week.weekNumber, true)}`
                  : `Sopāna ${week.sopanaNumber} · Week ${String(week.weekNumber).padStart(2, '0')}`}
              </span>
              <span className="block font-deva-mula text-sm font-bold text-[#0F172A] truncate max-w-[220px]">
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
                    <motion.span
                      key={q.id}
                      animate={{
                        scaleY: current ? 1.35 : 1,
                      }}
                      transition={SPRING_SNAPPY}
                      className={`h-2.5 flex-1 rounded-full transition-colors ${
                        done
                          ? 'bg-gradient-to-r from-[#10B981] to-[#059669]'
                          : current
                            ? 'bg-gradient-to-r from-[#F97316] to-[#EA580C]'
                            : 'bg-[#E2E8F0]'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="font-code text-xs font-extrabold text-[#0F172A] tabular-nums shrink-0">
                {questionIdx + 1}/{totalQuestions}
              </span>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-xs font-bold text-[#475569]">
              <span className="rounded-lg bg-[#F0FDFA] border border-[#99F6E4] px-2.5 py-1 text-[#0F766E]">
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
              <span className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-extrabold text-[#DC2626] whitespace-nowrap">
                <ShieldAlert className="w-3.5 h-3.5" />
                {medium === 'hi' ? '१-प्रयास · ०% रीसेट' : '1-Attempt · 0% Reset'}
              </span>
            )}

            <MediumSwitchPill variant="compact" ariaLabel="In-desk medium switcher" />
          </div>
        </div>
      </header>

      {/* Main Scrollable Stage */}
      <main
        data-switching={isSwitching ? 'true' : 'false'}
        className="medium-smooth-surface flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8"
      >
        <div className="mx-auto max-w-[920px]">
            {/* ========================================================== */}
            {/* PHASE 1: PĀṬHA-SĀRA (UNSCORED SCHOLARLY STUDY GUIDEBOOK)   */}
            {/* ========================================================== */}
            {phase === 'pathasara' && (
              <motion.div
                key="phase-pathasara"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {currentProgress.kanthasthaSealed && (
                  <div className="space-y-3 rounded-2xl border border-[#FCD34D] bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] px-4 py-3 text-xs font-extrabold text-[#B45309] shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#D97706]" />
                        <span>{t.desk.unitMasteredBanner}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCascadeConfirm((v) => !v)}
                        className="rounded-lg border border-[#F59E0B]/60 bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#92400E] hover:bg-white transition-colors"
                      >
                        {medium === 'hi'
                          ? `सप्ताह ${toDevanagariNumber(week.weekNumber, true)} से सोपान रीसेट करें`
                          : `Reset from Week ${String(week.weekNumber).padStart(2, '0')}`}
                      </button>
                    </div>

                    {showCascadeConfirm && (
                      <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-[#991B1B] space-y-2">
                        <p className={medium === 'hi' ? 'font-deva-tika font-semibold' : 'font-ui font-semibold'}>
                          {medium === 'hi'
                            ? `चेतावनी: सप्ताह ${toDevanagariNumber(week.weekNumber, true)} को ०% करने पर आगे के आश्रित सप्ताह (${toDevanagariNumber(week.weekNumber + 1, true)}–५२) भी रीसेट होकर अवरुद्ध हो जाएँगे।`
                            : `Warning: Resetting Week ${String(week.weekNumber).padStart(2, '0')} to 0% will cascade and invalidate dependent later weeks (W${String(week.weekNumber + 1).padStart(2, '0')}–52) so sequential prerequisites remain valid.`}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await resetWeekProgress(week.weekNumber, true);
                              setShowCascadeConfirm(false);
                            }}
                            className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#B91C1C]"
                          >
                            {medium === 'hi' ? 'निश्चित रीसेट करें' : 'Confirm Cascade Reset'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowCascadeConfirm(false)}
                            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[11px] font-bold text-[#475569]"
                          >
                            {medium === 'hi' ? 'रद्द करें' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] border-b-4 border-b-[#CBD5E1] shadow-sm">
                  {/* Vivid Sopāna-Colored Study Banner */}
                  <div
                    className={`${stageStyle.banner} banner-yantra-pattern border-b-4 ${stageStyle.border} px-6 py-5 sm:px-8 sm:py-6 text-white`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${stageStyle.kicker}`}
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          {medium === 'hi'
                            ? 'चरण १ · पाठ-सार (अमूल्याङ्कित अध्ययन)'
                            : 'Phase 1 · Pāṭha-Sāra (Unscored Study)'}
                          {' · '}
                          {week.keyTextSource}
                        </span>
                        <h1 className="font-deva-mula text-2xl sm:text-3xl font-bold text-white drop-shadow-2xs">
                          {week.sanskritTitle}
                        </h1>
                        {showIast && (
                          <p className="text-sm italic text-white/90">{week.iastTitle}</p>
                        )}
                        <p
                          className={`text-sm font-bold text-white/95 ${
                            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                          }`}
                        >
                          {medium === 'hi' ? week.titleHi : week.titleEn}
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04, y: -1 }}
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => playMeteredChant(['G', 'L', 'G', 'G', 'L', 'G'])}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3.5 py-2 text-xs font-extrabold text-white backdrop-blur-2xs hover:bg-white/25 transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>{medium === 'hi' ? 'सस्वर श्रवण' : 'Recite Cadence'}</span>
                      </motion.button>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    {/* Guidebook Mūla + Bilingual Commentary */}
                    <div className="space-y-4">
                      <p
                        className={`text-[15px] leading-relaxed text-[#0F172A] ${
                          medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                        }`}
                      >
                        {medium === 'hi' ? week.summaryHi : week.summaryEn}
                      </p>

                      <div className="rounded-xl border border-[#93C5FD] bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]/55 p-4 sm:p-5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-xs font-extrabold tracking-wide text-[#1D4ED8]">
                            {medium === 'hi'
                              ? 'पाठ-सार एवं पाणिनीय सिद्धान्त'
                              : 'Pāṭha-Sāra & Pāṇinian Commentary'}
                          </h2>
                          <span className="font-code text-[11px] font-bold text-[#0F766E]">
                            {week.keyTextSource}
                          </span>
                        </div>
                        <p
                          className={`text-sm leading-relaxed text-[#0F172A] ${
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
                        <h2 className="text-sm font-extrabold text-[#0F172A]">
                          {t.desk.paradigmTitle}
                        </h2>
                        <div className="overflow-x-auto rounded-xl border border-[#CBD5E1]">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-gradient-to-r from-[#F8FAFC] to-[#EEF2FF] border-b border-[#CBD5E1] text-xs font-extrabold text-[#334155]">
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
                                <tr key={rIdx} className="hover:bg-[#F8FAFC]/80 transition-colors">
                                  <td className="px-4 py-2.5 align-top">
                                    <span className="block font-deva-tika text-sm font-bold text-[#1D4ED8]">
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
                                          className="rounded-lg bg-[#F8FAFC] border border-[#CBD5E1] px-2.5 py-1 font-deva-mula text-base font-medium text-[#0F172A]"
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
                    <div className="rounded-2xl border border-[#FDBA74] bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7]/75 p-4 sm:p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-[#9A3412]">
                          <ShieldAlert className="w-4 h-4 text-[#EA580C]" />
                          <span>{medium === 'hi' ? examSpec.titleHi : examSpec.titleEn}</span>
                        </h2>
                        <span className="font-code text-xs font-extrabold text-[#DC2626]">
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
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => void markGuidebookRead()}
                        className={`rounded-xl border border-b-2 px-4 py-2.5 text-xs font-bold transition-colors ${
                          currentProgress.guidebookRead
                            ? 'border-[#6EE7B7] border-b-[#10B981] bg-[#ECFDF5] text-[#065F46]'
                            : 'border-[#CBD5E1] bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {currentProgress.guidebookRead ? `✓ ${t.desk.guidebookRead}` : t.desk.markRead}
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03, y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => setShowConfirmModal(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] border-b-4 border-[#9A3412] px-6 py-3 text-sm font-bold text-white shadow-sm hover:brightness-105"
                      >
                        <span>
                          {medium === 'hi'
                            ? `परीक्षा आरम्भ करें (${totalQuestions} प्रश्न)`
                            : `Enter Examination (${totalQuestions} Qs)`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ========================================================== */}
            {/* PHASE 2: STRICT 1-ATTEMPT ACTIVE EXAMINATION               */}
            {/* ========================================================== */}
            {phase === 'exam_active' && activeQuestion && (
              <motion.div
                key={`exam-q-${activeQuestion.id}`}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="rounded-2xl bg-white border border-[#C7D2FE] border-b-4 border-b-[#94A3B8] p-6 sm:p-8 space-y-6 shadow-sm">
                  {/* Active Question Header: Pañcāṅga Limb + Śalākā (if Week 52) + Audio */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-lg bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-2.5 py-1 font-code font-bold text-white tabular-nums shadow-2xs">
                        {medium === 'hi'
                          ? `प्रश्न ${questionIdx + 1} / ${totalQuestions}`
                          : `Question ${questionIdx + 1} / ${totalQuestions}`}
                      </span>

                      {activeShalakaMeta && (
                        <span className="rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/50 px-2.5 py-1 font-extrabold text-[#B45309]">
                          {medium === 'hi' ? activeShalakaMeta.hi : activeShalakaMeta.en}
                        </span>
                      )}

                      {activeLimbMeta && (
                        <span className="rounded-lg bg-[#DBEAFE] border border-[#93C5FD] px-2.5 py-1 font-extrabold text-[#1D4ED8]">
                          {medium === 'hi' ? activeLimbMeta.titleHi : activeLimbMeta.titleEn}
                        </span>
                      )}
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => playMeteredChant(['G', 'L', 'G', 'G', 'L', 'G'])}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#99F6E4] border-b-2 bg-[#F0FDFA] px-3 py-1.5 text-xs font-extrabold text-[#0F766E] hover:bg-[#CCFBF1]/60 transition-colors"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{medium === 'hi' ? 'सस्वर श्रवण' : 'Recite Cadence'}</span>
                    </motion.button>
                  </div>

                  {/* Large Devanagari Examination Prompt (ZERO Ṭīkā / Anuvṛtti leaks!) */}
                  <div className="rounded-2xl bg-gradient-to-br from-[#F8FAFC] via-[#EEF2FF]/65 to-[#FFF7ED]/50 border border-[#C7D2FE] px-5 py-6 text-center space-y-2">
                    <p className="font-deva-mula text-[24px] sm:text-[28px] leading-[1.7] text-[#0F172A]">
                      {activeQuestion.promptSa}
                    </p>
                    {showIast && (
                      <p className="text-sm italic text-[#475569]">{activeQuestion.promptIast}</p>
                    )}
                  </div>

                  {/* Bilingual Instruction */}
                  <p
                    className={`text-base font-bold text-[#0F172A] ${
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
                          <motion.button
                            key={`${activeQuestion.id}-${cIdx}`}
                            type="button"
                            disabled={isLocked}
                            whileHover={!isLocked ? { y: -2, scale: 1.01 } : undefined}
                            whileTap={!isLocked ? { scale: 0.98 } : undefined}
                            transition={SPRING_SNAPPY}
                            onClick={() => setRawInput(choice)}
                            className={`flex items-center justify-between gap-3 rounded-xl border border-b-2 px-4 py-3 text-left transition-colors disabled:cursor-default ${
                              selected && activeVerdict?.passed
                                ? 'border-[#10B981] border-b-[#047857] bg-gradient-to-r from-[#ECFDF5] to-[#D1FAE5] text-[#065F46]'
                                : selected
                                  ? 'border-[#F97316] border-b-[#C2410C] bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5] text-[#9A3412] shadow-xs'
                                  : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#93C5FD] hover:bg-[#F8FAFC]'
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
                                    : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]'
                              }`}
                            >
                              {cIdx + 1}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                  {/* Direct Phonetic Devanagari IME Input (for strict Halanta / Visarga / Anusvāra typing) */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                      <span>{t.desk.imeHint}</span>
                      {convertedPreview && convertedPreview !== rawInput && (
                        <span className="font-deva-mula text-base font-bold text-[#2563EB]">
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
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 font-deva-mula text-xl text-[#0F172A] placeholder:font-ui placeholder:text-sm placeholder:text-[#94A3B8] focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/20 focus:outline-none disabled:bg-[#F8FAFC] disabled:text-[#475569]"
                    />
                  </div>

                  {/* Strict Exam Notice (replaces Ṭīkā hints while question is unanswered) */}
                  {!activeVerdict && (
                    <div className="flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 text-xs text-[#475569]">
                      <Lock className="w-3.5 h-3.5 shrink-0 text-[#64748B]" />
                      <span>
                        {medium === 'hi'
                          ? 'परीक्षा काल में व्याकरणिक टीका व अनुवृत्ति संकेत बन्द हैं · प्रत्येक प्रश्न पर केवल १ प्रयास।'
                          : 'Ṭīkā commentary and Anuvṛtti hints are locked during examination · Strictly 1 attempt per question.'}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ========================================================== */}
            {/* PHASE 2B: CRIMSON PĀṆINIAN FAILURE DIAGNOSTIC (0% RESET)   */}
            {/* ========================================================== */}
            {phase === 'exam_failed' && failedSnapshot && (
              <motion.div
                key="phase-exam-failed"
                role="alert"
                initial={{ opacity: 0, x: -12, scale: 0.98 }}
                animate={{ opacity: 1, x: [0, -8, 8, -5, 5, 0], scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl bg-white border-2 border-[#FCA5A5] border-b-4 border-b-[#DC2626] overflow-hidden shadow-md"
              >
                <div className="bg-gradient-to-r from-[#FEF2F2] to-[#FFE4E6] border-b border-[#FCA5A5] px-6 py-5 flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EF4444] to-[#DC2626] text-white shadow-sm">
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
                    <p
                      className={`text-xs sm:text-sm text-[#7F1D1D] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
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
                    <p className="font-deva-mula text-xl font-bold text-[#0F172A]">
                      {failedSnapshot.drill.promptSa}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {medium === 'hi' ? failedSnapshot.drill.promptHi : failedSnapshot.drill.promptEn}
                    </p>
                  </div>

                  {/* Side-by-side Submitted vs Expected */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2]/80 p-4 space-y-1">
                      <span className="text-[11px] font-extrabold text-[#DC2626]">
                        {medium === 'hi' ? 'आपका प्रदत्त उत्तर' : 'Your Submitted Form'}
                      </span>
                      <p className="font-deva-mula text-2xl font-bold text-[#991B1B]">
                        {failedSnapshot.verdict.candidateDeva || '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#6EE7B7] bg-[#ECFDF5]/80 p-4 space-y-1">
                      <span className="text-[11px] font-extrabold text-[#059669]">
                        {medium === 'hi' ? 'शुद्ध शास्त्रीय रूप' : 'Expected Classical Form'}
                      </span>
                      <p className="font-deva-mula text-2xl font-bold text-[#065F46]">
                        {failedSnapshot.verdict.expectedDeva}
                      </p>
                    </div>
                  </div>

                  {/* Pāṇinian Rule Violated + Diagnostics */}
                  <div className="rounded-xl border border-[#93C5FD] bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]/55 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1D4ED8]">
                        {medium === 'hi'
                          ? 'पाणिनीय दोष-निदानम् (उल्लङ्घित सूत्रम्)'
                          : 'Pāṇinian Failure Diagnostic (Rule Violated)'}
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
                        <p
                          className={`text-[#0F172A] font-medium ${
                            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                          }`}
                        >
                          {medium === 'hi' ? d.messageHi : d.messageEn}
                        </p>
                      </div>
                    ))}

                    <div className="border-t border-[#93C5FD]/80 pt-3 text-xs sm:text-sm text-[#1E3A8A]">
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
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      onClick={handleReturnToPathasaraAfterReset}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] border-b-4 border-[#9A3412] px-6 py-3 text-sm font-bold text-white shadow-sm hover:brightness-105"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>
                        {medium === 'hi'
                          ? 'पाठ-सार पर लौटें एवं पुनः अध्ययन करें'
                          : 'Return to Pāṭha-Sāra & Re-Study'}
                      </span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ========================================================== */}
            {/* PHASE 2C: MARIGOLD GOLD 100% KAṆṬHASTHA COMPLETION SEAL    */}
            {/* ========================================================== */}
            {phase === 'exam_passed' && (
              <motion.div
                key="phase-exam-passed"
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={SPRING_BOUNCY}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-white via-[#FFFBEB]/65 to-white border-2 border-[#F59E0B]/70 border-b-4 border-b-[#D97706] p-8 text-center space-y-6 shadow-lg"
              >
                {/* Celebratory Medallion & Radiating Geometric Petals */}
                <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                  {CELEBRATION_PETALS.map((petal, idx) => (
                    <motion.span
                      key={idx}
                      aria-hidden="true"
                      initial={{ opacity: 0, x: 0, y: 0, scale: 0.2, rotate: 0 }}
                      animate={{
                        opacity: [0, 1, 0.9, 0],
                        x: petal.x,
                        y: petal.y,
                        scale: [0.3, 1.15, 0.9],
                        rotate: petal.rotate,
                      }}
                      transition={{ duration: 1.2, delay: petal.delay, ease: 'easeOut' }}
                      style={{ backgroundColor: petal.color }}
                      className="pointer-events-none absolute h-3 w-3 rounded-sm"
                    />
                  ))}
                  <motion.div
                    initial={{ scale: 0.4, rotate: -25 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={SPRING_BOUNCY}
                    className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#EA580C] text-white border-b-4 border-[#B45309] shadow-[0_12px_28px_-4px_rgba(245,158,11,0.55)]"
                  >
                    <Award className="w-10 h-10" />
                  </motion.div>
                </div>

                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/50 px-3 py-1 font-code text-xs font-extrabold text-[#B45309]">
                    <MangalaStarIcon className="w-3.5 h-3.5 text-[#D97706]" />
                    {totalQuestions} / {totalQuestions} · 100% KAṆṬHASTHA SEALED
                  </span>
                  <h2 className="font-deva-mula text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    {medium === 'hi'
                      ? `सप्ताह ${toDevanagariNumber(week.weekNumber, true)} कण्ठस्थ-मुद्रितः!`
                      : `Week ${String(week.weekNumber).padStart(2, '0')} Sealed at 100% Kaṇṭhastha!`}
                  </h2>
                  <p
                    className={`mx-auto max-w-xl text-sm text-[#475569] ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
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
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={onBack}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0284C7] border-b-4 border-[#115E59] px-7 py-3 text-sm font-bold text-white shadow-sm hover:brightness-105"
                  >
                    <span>
                      {medium === 'hi'
                        ? 'सोपान-पथ पर लौटें'
                        : week.weekNumber < 52
                          ? `Return to Sopāna Path (Week ${String(week.weekNumber + 1).padStart(2, '0')} Unlocked)`
                          : 'Return to Sopāna Path'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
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
              ? 'border-[#6EE7B7] bg-gradient-to-r from-[#ECFDF5] to-[#D1FAE5]/80'
              : 'border-[#E2E8F0] bg-white/95 backdrop-blur-xs'
          }`}
        >
          <div className="mx-auto flex max-w-[920px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            {activeVerdict?.passed ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRING_SNAPPY}
                className="flex items-start gap-3"
              >
                <motion.div
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={SPRING_BOUNCY}
                >
                  <CheckCircle2 className="w-6 h-6 shrink-0 text-[#059669] mt-0.5" />
                </motion.div>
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
                    {medium === 'hi'
                      ? passedFeedbackTika?.tikaHi ?? ''
                      : passedFeedbackTika?.tikaEn ?? ''}
                  </p>
                </div>
              </motion.div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span className="font-code font-bold text-[#0F172A] tabular-nums">{examPct}%</span>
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
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={advanceAfterExactMatch}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] border-b-4 border-[#047857] px-7 py-3 text-sm font-bold text-white shadow-sm hover:brightness-105"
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
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={rawInput.trim() && !submitting ? { scale: 1.03, y: -1 } : undefined}
                  whileTap={rawInput.trim() && !submitting ? { scale: 0.96 } : undefined}
                  transition={SPRING_SNAPPY}
                  disabled={!rawInput.trim() || submitting}
                  onClick={() => void handleSubmitSingleAttempt()}
                  className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] border-b-4 border-[#9A3412] px-7 py-3 text-sm font-bold text-white shadow-sm hover:brightness-105 disabled:from-[#CBD5E1] disabled:to-[#CBD5E1] disabled:border-[#94A3B8] disabled:text-[#64748B] disabled:shadow-none"
                >
                  {medium === 'hi' ? 'उत्तर प्रस्तुत करें (१ प्रयास)' : 'Submit Answer (1 Attempt)'}
                </motion.button>
              )}
            </div>
          </div>
        </footer>
      )}

      {/* Animated Pre-Exam Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="exam-confirm-title"
            variants={MODAL_BACKDROP_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 z-60 flex items-center justify-center bg-[#0F172A]/65 p-4"
          >
            <motion.div
              variants={MODAL_CARD_VARIANTS}
              className="w-full max-w-lg rounded-2xl bg-white border border-[#FCA5A5] border-b-4 border-b-[#94A3B8] p-6 sm:p-7 space-y-5 shadow-2xl"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EF4444] to-[#E11D48] text-white shadow-sm">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="font-code text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C]">
                    {medium === 'hi' ? examSpec.shortBadgeHi : examSpec.shortBadgeEn}
                  </span>
                  <h2 id="exam-confirm-title" className="text-lg font-extrabold text-[#0F172A]">
                    {medium === 'hi'
                      ? 'कठोर गुरुकुल परीक्षा-नियम पुष्टिः'
                      : 'Confirm Strict Examination Rules'}
                  </h2>
                </div>
              </div>

              <ul
                className={`space-y-2.5 rounded-xl bg-gradient-to-br from-[#F8FAFC] to-[#FEF2F2]/50 border border-[#E2E8F0] p-4 text-xs sm:text-sm text-[#334155] ${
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

              {examError && (
                <p role="alert" className="text-xs font-bold text-[#DC2626]">
                  {examError}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setShowConfirmModal(false)}
                  className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  {medium === 'hi' ? 'पाठ-सार पर लौटें' : 'Return to Pāṭha-Sāra'}
                </motion.button>
                <motion.button
                  type="button"
                  disabled={submitting}
                  whileHover={!submitting ? { scale: 1.03, y: -1 } : undefined}
                  whileTap={!submitting ? { scale: 0.96 } : undefined}
                  transition={SPRING_SNAPPY}
                  onClick={() => void beginStrictExam()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] border-b-4 border-[#9A3412] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
                >
                  <span>
                    {medium === 'hi' ? 'कठोर परीक्षा आरम्भ करें' : 'Begin Strict Examination'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

import { randomUUID } from 'node:crypto';
import type { CurriculumDrill, CurriculumWeek } from '../data/curriculum52';
import { ENRICHED_CURRICULUM_52_WEEKS } from '../data/exams/examBank512';
import type { IProgressRepository, WeekProgressRecord } from '../db/repositories/interfaces';
import {
  evaluateStrictExamAnswer,
  isWeekStrictlyUnlocked,
  prepareExamSession,
  type StrictExamVerdict,
  type WeekProgressLite,
} from './examEngine';

export type SanitizedExamQuestion = Omit<
  CurriculumDrill,
  'expectedAnswer' | 'acceptedAnswers' | 'tikaEn' | 'tikaHi' | 'anuvritti'
>;

export interface StartExamResponse {
  sessionId: string;
  weekNumber: number;
  attemptSeed: number;
  totalQuestions: number;
  questions: SanitizedExamQuestion[];
}

export interface SubmitExamAnswerResponse {
  passed: boolean;
  resetRequired: boolean;
  examCompleted: boolean;
  completedCount: number;
  totalQuestions: number;
  verdict: StrictExamVerdict;
  tikaEn?: string;
  tikaHi?: string;
  sutraRef?: string;
  question?: CurriculumDrill;
  weekProgress: WeekProgressRecord;
}

export class ExamAccessError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

interface ActiveExamSession {
  sessionId: string;
  uid: string;
  weekNumber: number;
  seed: number;
  questions: CurriculumDrill[];
  currentIndex: number;
  passedIds: string[];
  createdAt: number;
}

export function sanitizeExamQuestion(drill: CurriculumDrill): SanitizedExamQuestion {
  return {
    id: drill.id,
    kind: drill.kind,
    limb: drill.limb,
    shalaka: drill.shalaka,
    promptSa: drill.promptSa,
    promptIast: drill.promptIast,
    promptEn: drill.promptEn,
    promptHi: drill.promptHi,
    sutraRef: drill.sutraRef,
    choices: drill.choices,
  };
}

function toProgressMap(rows: WeekProgressRecord[]): Record<number, WeekProgressLite> {
  const map: Record<number, WeekProgressLite> = {};
  for (const row of rows) {
    map[row.weekNumber] = {
      masteryPercent: row.masteryPercent,
      kanthasthaSealed: row.kanthasthaSealed,
    };
  }
  return map;
}

/**
 * Authoritative server-side examination session & grading coordinator.
 * Prevents answer-key leakage, skipped questions, client mastery spoofing,
 * and enforces strict 1-attempt 0% reset in the persistence repository.
 */
export class AuthoritativeExamManager {
  private readonly sessions = new Map<string, ActiveExamSession>();
  private readonly attemptSeeds = new Map<string, number>();
  private readonly maxSessionAgeMs = 4 * 60 * 60 * 1000;

  private pruneExpired(): void {
    const cutoff = Date.now() - this.maxSessionAgeMs;
    for (const [id, session] of this.sessions.entries()) {
      if (session.createdAt < cutoff) {
        this.sessions.delete(id);
      }
    }
  }

  private seedKey(uid: string, weekNumber: number): string {
    return `${uid}:${weekNumber}`;
  }

  clearUserSessionsFromWeek(uid: string, fromWeekNumber: number): void {
    for (const [id, session] of this.sessions.entries()) {
      if (session.uid === uid && session.weekNumber >= fromWeekNumber) {
        this.sessions.delete(id);
      }
    }
    for (let w = fromWeekNumber; w <= 52; w++) {
      const key = this.seedKey(uid, w);
      this.attemptSeeds.set(key, (this.attemptSeeds.get(key) ?? 0) + 1);
    }
  }

  async startExam(
    uid: string,
    weekNumber: number,
    progressRepo: IProgressRepository,
    weeks: readonly CurriculumWeek[] = ENRICHED_CURRICULUM_52_WEEKS,
  ): Promise<StartExamResponse> {
    this.pruneExpired();

    if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 52) {
      throw new ExamAccessError(400, 'INVALID_WEEK', 'Invalid week number (must be 1..52).');
    }

    const week = weeks.find((w) => w.weekNumber === weekNumber);
    if (!week) {
      throw new ExamAccessError(404, 'WEEK_NOT_FOUND', `Week ${weekNumber} curriculum not found.`);
    }

    const existingRows = await progressRepo.getAllWeekProgress(uid);
    const progressMap = toProgressMap(existingRows);
    if (!isWeekStrictlyUnlocked(weekNumber, progressMap)) {
      throw new ExamAccessError(
        403,
        'WEEK_LOCKED',
        `Week ${weekNumber} is strictly locked until Week ${weekNumber - 1} is sealed at 100% Kaṇṭhastha.`,
      );
    }

    // Invalidate any prior incomplete exam session for this user & week
    for (const [id, s] of this.sessions.entries()) {
      if (s.uid === uid && s.weekNumber === weekNumber) {
        this.sessions.delete(id);
      }
    }

    // Ensure guidebookRead is marked without inflating mastery
    const existingWeek = existingRows.find((r) => r.weekNumber === weekNumber);
    if (!existingWeek) {
      await progressRepo.upsertWeekProgress(uid, {
        weekNumber,
        masteryPercent: 0,
        completedDrills: [],
        kanthasthaSealed: false,
        guidebookRead: true,
        lastStudiedAt: new Date().toISOString(),
      });
    } else if (!existingWeek.guidebookRead) {
      await progressRepo.upsertWeekProgress(uid, {
        ...existingWeek,
        guidebookRead: true,
        lastStudiedAt: new Date().toISOString(),
      });
    }

    const key = this.seedKey(uid, weekNumber);
    const seed = this.attemptSeeds.get(key) ?? 0;
    const orderedQuestions = prepareExamSession(week, seed);
    const sessionId = randomUUID();

    this.sessions.set(sessionId, {
      sessionId,
      uid,
      weekNumber,
      seed,
      questions: orderedQuestions,
      currentIndex: 0,
      passedIds: [],
      createdAt: Date.now(),
    });

    return {
      sessionId,
      weekNumber,
      attemptSeed: seed,
      totalQuestions: orderedQuestions.length,
      questions: orderedQuestions.map(sanitizeExamQuestion),
    };
  }

  async submitAnswer(
    uid: string,
    weekNumber: number,
    sessionId: string,
    drillId: string,
    candidate: string,
    progressRepo: IProgressRepository,
  ): Promise<SubmitExamAnswerResponse> {
    this.pruneExpired();

    if (!sessionId || typeof sessionId !== 'string') {
      throw new ExamAccessError(400, 'INVALID_SESSION', 'Valid exam sessionId is required.');
    }
    const session = this.sessions.get(sessionId);
    if (!session || session.uid !== uid || session.weekNumber !== weekNumber) {
      throw new ExamAccessError(
        404,
        'EXAM_SESSION_NOT_FOUND',
        'Active examination session was not found or has already terminated.',
      );
    }

    const activeDrill = session.questions[session.currentIndex];
    if (!activeDrill || activeDrill.id !== drillId) {
      throw new ExamAccessError(
        409,
        'OUT_OF_SEQUENCE',
        'Submitted question does not match the current sequential examination item.',
      );
    }

    const trimmedCandidate = typeof candidate === 'string' ? candidate.trim() : '';
    if (!trimmedCandidate) {
      throw new ExamAccessError(400, 'EMPTY_ANSWER', 'Candidate answer must be non-empty.');
    }

    const verdict = evaluateStrictExamAnswer(activeDrill, trimmedCandidate);
    const key = this.seedKey(uid, weekNumber);

    if (!verdict.passed) {
      // Strictly terminate session and reset week mastery to 0% in database
      this.sessions.delete(sessionId);
      this.attemptSeeds.set(key, session.seed + 1);
      const resetRecord = await progressRepo.resetWeekProgress(uid, weekNumber);

      return {
        passed: false,
        resetRequired: true,
        examCompleted: false,
        completedCount: 0,
        totalQuestions: session.questions.length,
        verdict,
        question: activeDrill,
        weekProgress: resetRecord,
      };
    }

    session.passedIds.push(activeDrill.id);
    session.currentIndex += 1;

    const totalQuestions = session.questions.length;
    const isFinal = session.currentIndex >= totalQuestions;
    const masteryPercent = isFinal
      ? 100
      : Math.min(99, Math.round((session.passedIds.length / Math.max(totalQuestions, 1)) * 100));

    const savedRecord = await progressRepo.upsertWeekProgress(uid, {
      weekNumber,
      masteryPercent,
      completedDrills: [...session.passedIds],
      kanthasthaSealed: isFinal,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    });

    if (isFinal) {
      this.sessions.delete(sessionId);
      this.attemptSeeds.set(key, session.seed + 1);
    }

    return {
      passed: true,
      resetRequired: false,
      examCompleted: isFinal,
      completedCount: session.passedIds.length,
      totalQuestions,
      verdict,
      tikaEn: activeDrill.tikaEn,
      tikaHi: activeDrill.tikaHi,
      sutraRef: activeDrill.sutraRef,
      weekProgress: savedRecord,
    };
  }
}

export const examManager = new AuthoritativeExamManager();

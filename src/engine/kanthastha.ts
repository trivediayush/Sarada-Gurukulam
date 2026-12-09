import { diagnoseHindiInterference, type PaniniDiagnostic } from './shiksha';

export type ClozeLevel = 25 | 50 | 75 | 100;

export interface ClozePrompt {
  clozeLevel: ClozeLevel;
  maskedTokens: string[];
  hiddenIndices: number[];
  expectedFull: string;
}

export interface RecallValidation {
  exactMatch: boolean;
  accuracyPercent: number;
  diagnostics: PaniniDiagnostic[];
}

export interface FsrsState {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  intervalDays: number;
}

export function generateProgressiveCloze(
  padacchedaTokens: string[],
  clozeLevel: ClozeLevel,
): ClozePrompt {
  const total = padacchedaTokens.length;
  const maskedTokens: string[] = [];
  const hiddenIndices: number[] = [];

  padacchedaTokens.forEach((tok, idx) => {
    let shouldHide = false;
    if (clozeLevel === 25) {
      shouldHide = idx % 4 === 3 || (total <= 3 && idx === total - 1);
    } else if (clozeLevel === 50) {
      shouldHide = idx % 2 === 1;
    } else if (clozeLevel === 75) {
      shouldHide = idx % 4 !== 0;
    } else {
      shouldHide = true;
    }

    if (shouldHide) {
      maskedTokens.push('____');
      hiddenIndices.push(idx);
    } else {
      maskedTokens.push(tok);
    }
  });

  return {
    clozeLevel,
    maskedTokens,
    hiddenIndices,
    expectedFull: padacchedaTokens.join(' '),
  };
}

export function validateSutraRecall(
  expected: string,
  actual: string,
  sutraId: string,
): RecallValidation {
  const expNorm = expected.trim().replace(/\s+/g, ' ');
  const actNorm = actual.trim().replace(/\s+/g, ' ');

  if (expNorm === actNorm) {
    return {
      exactMatch: true,
      accuracyPercent: 100,
      diagnostics: [
        {
          code: 'EXACT_MATCH',
          sutraId,
          expected: expNorm,
          actual: actNorm,
          messageEn: 'Exact Kaṇṭhastha match verified (including halanta, anusvāra, and visarga).',
          messageHi: 'हलन्त, अनुस्वार और विसर्ग सहित शुद्ध कण्ठस्थ पाठ प्रमाणित हुआ।',
          hindiInterference: false,
        },
      ],
    };
  }

  const diagnostics = diagnoseHindiInterference(expNorm, actNorm);
  const expChars = Array.from(expNorm);
  const actChars = Array.from(actNorm);
  const maxLen = Math.max(expChars.length, actChars.length, 1);
  let matches = 0;
  for (let i = 0; i < Math.min(expChars.length, actChars.length); i++) {
    if (expChars[i] === actChars[i]) matches += 1;
  }

  return {
    exactMatch: false,
    accuracyPercent: Math.round((matches * 100) / maxLen),
    diagnostics,
  };
}

/**
 * FSRS retention scheduler snapped to disciplined Gurukul intervals: 1d, 3d, 7d, 21d, 60d, 180d.
 * rating: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
 */
export function scheduleFsrs(
  current: FsrsState,
  rating: 1 | 2 | 3 | 4,
  recallLatencyMs = 3000,
): FsrsState {
  const latencyFactor = recallLatencyMs <= 3500 ? 1.1 : recallLatencyMs <= 9000 ? 1.0 : 0.88;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  let nextStability = current.stability;
  let nextDifficulty = current.difficulty;
  let nextReps = current.reps;
  let nextLapses = current.lapses;

  if (rating === 1) {
    nextStability = 1.0;
    nextDifficulty = clamp(current.difficulty + 0.85, 1.0, 10.0);
    nextReps = 0;
    nextLapses = current.lapses + 1;
  } else if (rating === 2) {
    nextStability = clamp(current.stability * 1.45 * latencyFactor, 1.0, 180.0);
    nextDifficulty = clamp(current.difficulty + 0.3, 1.0, 10.0);
    nextReps = current.reps + 1;
  } else if (rating === 3) {
    nextStability = clamp(current.stability * 2.6 * latencyFactor, 3.0, 180.0);
    nextDifficulty = clamp(current.difficulty - 0.1, 1.0, 10.0);
    nextReps = current.reps + 1;
  } else {
    nextStability = clamp(current.stability * 3.4 * latencyFactor, 7.0, 180.0);
    nextDifficulty = clamp(current.difficulty - 0.4, 1.0, 10.0);
    nextReps = current.reps + 1;
  }

  const ladder = [1, 3, 7, 21, 60, 180];
  let intervalDays = ladder[0];
  let bestDist = Infinity;
  for (const d of ladder) {
    const dist = Math.abs(d - Math.round(nextStability));
    if (dist < bestDist) {
      bestDist = dist;
      intervalDays = d;
    }
  }

  return {
    stability: Math.round(nextStability * 100) / 100,
    difficulty: Math.round(nextDifficulty * 100) / 100,
    reps: nextReps,
    lapses: nextLapses,
    intervalDays,
  };
}

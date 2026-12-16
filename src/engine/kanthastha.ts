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
 * Computes FSRS-4.5 retrievability R(t, S) = (1 + t / (9 * S))^(-1).
 */
export function computeRetrievability(elapsedDays: number, stability: number): number {
  const s = Math.max(0.1, stability);
  const t = Math.max(0, elapsedDays);
  return 1 / (1 + t / (9 * s));
}

/**
 * FSRS-4.5 retention scheduler computing genuine retrievability R(t, S),
 * mean-reverted difficulty D', and recall/lapse stability updates (S'_r / S'_f),
 * mapped onto the disciplined Gurukul intervals: 1d, 3d, 7d, 21d, 60d, 180d.
 * rating: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
 */
export function scheduleFsrs(
  current: FsrsState,
  rating: 1 | 2 | 3 | 4,
  recallLatencyMs = 3000,
  elapsedDays = Math.max(1, current.intervalDays),
): FsrsState {
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const latencyMod = recallLatencyMs <= 3500 ? 1.05 : recallLatencyMs <= 9000 ? 1.0 : 0.9;

  // FSRS-4.5 canonical weights
  const w4 = 5.0; // Initial difficulty target (Good)
  const w6 = 0.85; // Difficulty delta per rating step from 3
  const w7 = 0.05; // Mean reversion rate toward D0
  const w8 = 1.54; // Recall stability log factor
  const w9 = 0.14; // Stability decay exponent
  const w10 = 0.94; // Retrievability gain factor
  const w11 = 1.94; // Lapse stability factor
  const w12 = 0.11; // Lapse difficulty exponent
  const w13 = 0.29; // Lapse prior-stability exponent
  const w14 = 1.94; // Lapse retrievability gain
  const w15 = 0.29; // Hard penalty
  const w16 = 2.6; // Easy bonus

  const s = Math.max(0.5, current.stability);
  const d = clamp(current.difficulty, 1.0, 10.0);
  const r = computeRetrievability(elapsedDays, s);

  // Mean-reverted difficulty update
  const nextDifficulty = clamp(w7 * w4 + (1 - w7) * (d - w6 * (rating - 3)), 1.0, 10.0);

  let nextStability = s;
  let nextReps = current.reps;
  let nextLapses = current.lapses;

  if (rating === 1) {
    const lapseStability =
      w11 *
      Math.pow(nextDifficulty, -w12) *
      (Math.pow(s + 1, w13) - 1) *
      Math.exp((1 - r) * w14);
    nextStability = clamp(Math.min(s, Math.max(0.8, lapseStability)), 0.8, 180.0);
    nextReps = 0;
    nextLapses = current.lapses + 1;
  } else {
    const ratingPenaltyOrBonus = rating === 2 ? w15 : rating === 4 ? w16 : 1.0;
    const growth =
      Math.exp(w8) *
      (11 - nextDifficulty) *
      Math.pow(s, -w9) *
      (Math.exp((1 - r) * w10) - 1) *
      ratingPenaltyOrBonus *
      latencyMod;
    nextStability = clamp(s * (1 + growth), 1.0, 180.0);
    nextReps = current.reps + 1;
  }

  const ladder = [1, 3, 7, 21, 60, 180];
  let intervalDays = ladder[0];
  if (rating === 1) {
    intervalDays = 1;
  } else {
    let bestDist = Infinity;
    for (const step of ladder) {
      const dist = Math.abs(step - Math.round(nextStability));
      if (dist < bestDist) {
        bestDist = dist;
        intervalDays = step;
      }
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

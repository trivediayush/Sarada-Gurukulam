import type { CurriculumDrill, CurriculumWeek, PanchangaLimb } from '../data/curriculum52';
import { diagnoseHindiInterference, type PaniniDiagnostic } from './shiksha';
import { phoneticToDevanagari } from './transliterate';

export type ExamKind = 'saptaha' | 'sopana' | 'pancha_shalaka';

export interface ExamSpec {
  weekNumber: number;
  examKind: ExamKind;
  requiredCount: 9 | 16 | 25;
  titleSa: string;
  titleEn: string;
  titleHi: string;
  shortBadgeEn: string;
  shortBadgeHi: string;
}

export interface LimbMetadata {
  id: PanchangaLimb;
  order: 1 | 2 | 3 | 4 | 5;
  titleSa: string;
  titleIast: string;
  titleEn: string;
  titleHi: string;
}

export const PANCHANGA_LIMBS: Record<PanchangaLimb, LimbMetadata> = {
  mula_shuddhi: {
    id: 'mula_shuddhi',
    order: 1,
    titleSa: 'अङ्ग १ · मूल-शुद्धिः',
    titleIast: 'Mūla-Śuddhi',
    titleEn: 'Limb 1 · Mūla-Śuddhi (Sūtra/Śloka Precision)',
    titleHi: 'अङ्ग १ · मूल-शुद्धिः (सूत्र/श्लोक शुद्धता)',
  },
  padaccheda_sandhi: {
    id: 'padaccheda_sandhi',
    order: 2,
    titleSa: 'अङ्ग २ · पदच्छेदः सन्धिः च',
    titleIast: 'Padaccheda & Sandhi',
    titleEn: 'Limb 2 · Padaccheda & Sandhi',
    titleHi: 'अङ्ग २ · पदच्छेद एवं सन्धिः',
  },
  prakriya_rupa: {
    id: 'prakriya_rupa',
    order: 3,
    titleSa: 'अङ्ग ३ · प्रक्रिया / रूप-सिद्धिः',
    titleIast: 'Prakriyā / Rūpa-Siddhi',
    titleEn: 'Limb 3 · Prakriyā & Rūpa-Siddhi',
    titleHi: 'अङ्ग ३ · प्रक्रिया / रूप-सिद्धिः',
  },
  anvaya_karaka: {
    id: 'anvaya_karaka',
    order: 4,
    titleSa: 'अङ्ग ४ · अन्वयः कारकं च',
    titleIast: 'Anvaya & Kāraka',
    titleEn: 'Limb 4 · Anvaya & Kāraka Syntax',
    titleHi: 'अङ्ग ४ · अन्वय एवं कारक-वाच्य',
  },
  artha_kosa: {
    id: 'artha_kosa',
    order: 5,
    titleSa: 'अङ्ग ५ · अर्थः कोशः च',
    titleIast: 'Artha & Kośa',
    titleEn: 'Limb 5 · Artha & Amarakośa',
    titleHi: 'अङ्ग ५ · अर्थ एवं अमरकोशः',
  },
};

export const SHALAKA_METADATA: Record<
  1 | 2 | 3 | 4 | 5,
  { sa: string; en: string; hi: string }
> = {
  1: {
    sa: 'शलाका १ · पाणिनीय-शिक्षा एवं माहेश्वरसूत्राणि',
    en: 'Śalākā 1 · Pāṇinīya Śikṣā & Māheśvara Sūtras',
    hi: 'शलाका १ · पाणिनीय-शिक्षा एवं माहेश्वर सूत्र',
  },
  2: {
    sa: 'शलाका २ · लघुसिद्धान्तकौमुदी',
    en: 'Śalākā 2 · Laghu Siddhānta Kaumudī',
    hi: 'शलाका २ · लघुसिद्धान्तकौमुदी',
  },
  3: {
    sa: 'शलाका ३ · अष्टाध्यायी एवं समासप्रकरणम्',
    en: 'Śalākā 3 · Aṣṭādhyāyī & Samāsa',
    hi: 'शलाका ३ · अष्टाध्यायी एवं समास',
  },
  4: {
    sa: 'शलाका ४ · अमरकोशः इतिहासः गीता च',
    en: 'Śalākā 4 · Amarakośa & Itihāsa / Gītā',
    hi: 'शलाका ४ · अमरकोश एवं इतिहास/गीता',
  },
  5: {
    sa: 'शलाका ५ · काव्यशास्त्रम् उपनिषच्च',
    en: 'Śalākā 5 · Kāvya & Taittirīya Upaniṣad',
    hi: 'शलाका ५ · काव्य एवं तैत्तिरीयोपनिषद्',
  },
};

const STAGE_EXAM_WEEKS = new Set([10, 20, 32, 42]);

/** Returns exact Gurukul examination specification for any week 1..52 */
export function getExamSpecForWeek(weekNumber: number): ExamSpec {
  if (weekNumber === 52) {
    return {
      weekNumber,
      examKind: 'pancha_shalaka',
      requiredCount: 25,
      titleSa: 'पञ्च-शलाका महापरीक्षा (२५ प्रश्नाः)',
      titleEn: 'Pañca-Śalākā Graduation Capstone (25 Questions)',
      titleHi: 'पञ्च-शलाका समावर्तन महापरीक्षा (२५ प्रश्न)',
      shortBadgeEn: '25 Qs · Pañca-Śalākā',
      shortBadgeHi: '२५ प्रश्न · पञ्च-शलाका',
    };
  }
  if (STAGE_EXAM_WEEKS.has(weekNumber)) {
    return {
      weekNumber,
      examKind: 'sopana',
      requiredCount: 16,
      titleSa: 'सोपान-परीक्षा (१६ प्रश्नाः)',
      titleEn: 'Sopāna Stage-End Examination (16 Questions)',
      titleHi: 'सोपान-समापन परीक्षा (१६ प्रश्न)',
      shortBadgeEn: '16 Qs · Sopāna-Parīkṣā',
      shortBadgeHi: '१६ प्रश्न · सोपान-परीक्षा',
    };
  }
  return {
    weekNumber,
    examKind: 'saptaha',
    requiredCount: 9,
    titleSa: 'सप्ताह-परीक्षा · पञ्चाङ्गम् (९ प्रश्नाः)',
    titleEn: 'Saptāha-Parīkṣā · Pañcāṅga Exam (9 Questions)',
    titleHi: 'सप्ताह-परीक्षा · पञ्चाङ्ग (९ प्रश्न)',
    shortBadgeEn: '9 Qs · Pañcāṅga',
    shortBadgeHi: '९ प्रश्न · पञ्चाङ्ग',
  };
}

/**
 * Deterministic Mulberry32 PRNG (mirrors crates/sanskrit-core/src/pariksha.rs)
 * Guarantees reproducible, platform-identical shuffling of exam questions & choices (1-4).
 */
export function seededNextUint32(state: number): [number, number] {
  let t = (state + 0x6d2b79f5) >>> 0;
  const nextState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const out = (t ^ (t >>> 14)) >>> 0;
  return [out, nextState];
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let state = (seed >>> 0) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    const [rand, next] = seededNextUint32(state);
    state = next;
    const j = rand % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Prepares a deterministic exam session for a given attemptSeed:
 * - On Week 52, preserves Śalākā 1 → 5 order while shuffling within each Śalākā
 * - On Regular (9 Q) & Stage (16 Q) exams, shuffles question order across re-attempts
 * - Shuffles multiple-choice option order (1–4) on every question per attemptSeed
 */
export function prepareExamSession(
  week: CurriculumWeek,
  attemptSeed: number,
): CurriculumDrill[] {
  const baseSeed = ((week.weekNumber * 7919) ^ ((attemptSeed + 1) * 2654435761)) >>> 0;
  let ordered: CurriculumDrill[];

  if (week.weekNumber === 52) {
    // Keep 5 Śalākās in classical 1 → 5 progression, shuffle within each 5-question Śalākā
    ordered = [];
    for (const s of [1, 2, 3, 4, 5] as const) {
      const group = week.drills.filter((d) => d.shalaka === s);
      ordered.push(...seededShuffle(group, (baseSeed + s * 997) >>> 0));
    }
  } else if (attemptSeed === 0) {
    // First attempt presents Pañcāṅga Limbs cleanly in order, still shuffling option positions 1-4
    ordered = [...week.drills];
  } else {
    // Re-attempts after 0% reset shuffle both question order and option order
    ordered = seededShuffle(week.drills, baseSeed);
  }

  return ordered.map((drill, idx) => ({
    ...drill,
    choices: drill.choices
      ? seededShuffle(drill.choices, (baseSeed + (idx + 1) * 31337) >>> 0)
      : undefined,
  }));
}

export interface StrictExamVerdict {
  passed: boolean;
  resetRequired: boolean;
  candidateDeva: string;
  expectedDeva: string;
  diagnostics: PaniniDiagnostic[];
  sutraRef: string;
}

/**
 * Strict 1-attempt Gurukul examination evaluator.
 * Any single discrepancy triggers immediate termination and resetRequired = true (0% reset).
 */
export function evaluateStrictExamAnswer(
  drill: CurriculumDrill,
  rawCandidate: string,
): StrictExamVerdict {
  const candidateDeva = phoneticToDevanagari(rawCandidate.trim()).trim();
  const accepted = [drill.expectedAnswer, ...drill.acceptedAnswers].map((a) => a.trim());
  const matchedTarget = accepted.find((ans) => ans === candidateDeva);
  const diagnostics = diagnoseHindiInterference(
    matchedTarget ?? drill.expectedAnswer,
    candidateDeva,
  );
  const passed =
    Boolean(matchedTarget) ||
    (diagnostics.length === 1 && diagnostics[0].code === 'EXACT_MATCH');

  return {
    passed,
    resetRequired: !passed,
    candidateDeva,
    expectedDeva: drill.expectedAnswer,
    diagnostics,
    sutraRef: drill.sutraRef,
  };
}

export interface WeekProgressLite {
  masteryPercent: number;
  kanthasthaSealed: boolean;
}

/**
 * Strict Gurukul sequential lock gate:
 * - Week 01 is always unlocked.
 * - Weeks 02..52 are strictly locked until the immediately preceding week (N - 1)
 *   has passed its Saptāha/Sopāna-Parīkṣā at 100% (kanthasthaSealed === true).
 */
export function isWeekStrictlyUnlocked(
  weekNumber: number,
  weekProgress: Record<number, WeekProgressLite | undefined>,
): boolean {
  if (weekNumber <= 1) return true;
  const prev = weekProgress[weekNumber - 1];
  return Boolean(prev && prev.kanthasthaSealed && prev.masteryPercent >= 100);
}

/** Returns the exact prerequisite week number required to unlock a locked week */
export function getBlockingPrerequisiteWeek(
  weekNumber: number,
  weekProgress: Record<number, WeekProgressLite | undefined>,
): number | null {
  if (isWeekStrictlyUnlocked(weekNumber, weekProgress)) return null;
  return weekNumber - 1;
}

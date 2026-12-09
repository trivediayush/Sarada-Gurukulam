import { CURRICULUM_52_WEEKS, type CurriculumDrill, type CurriculumWeek } from '../curriculum52';
import { STAGE_AND_CAPSTONE_EXAMS } from './capstoneAndStages';
import { LIMB1_BY_SOPANA } from './panchangaLimb1';
import { LIMB2_BY_SOPANA } from './panchangaLimb2';
import { LIMB3_BY_SOPANA } from './panchangaLimb3';
import { LIMB4_BY_SOPANA } from './panchangaLimb4';
import { LIMB5_BY_SOPANA } from './panchangaLimb5';

/**
 * Deterministic 512-Question Authentic Gurukul Examination Bank
 * -------------------------------------------------------------
 * - 47 Regular Weekly Exams (Saptāha-Parīkṣā): 9 questions each = 423
 *   Each week strictly tests all 5 Classical Pañcāṅga Limbs:
 *     - 2 Mūla-Śuddhi (Limb 1)
 *     - 2 Padaccheda & Sandhi (Limb 2)
 *     - 2 Prakriyā / Rūpa-Siddhi (Limb 3)
 *     - 2 Anvaya & Kāraka (Limb 4)
 *     - 1 Artha & Kośa (Limb 5)
 * - 4 Stage-End Exams (Sopāna-Parīkṣā — Weeks 10, 20, 32, 42): 16 questions each = 64
 * - 1 Final Year Capstone (Pañca-Śalākā Parīkṣā — Week 52): 25 questions (5 Śalākās × 5 Limbs) = 25
 * - GRAND TOTAL: 423 + 64 + 25 = 512 unique Gurukul examination questions.
 */

const STAGE_OR_CAPSTONE_WEEKS = new Set<number>([10, 20, 32, 42, 52]);

function buildEnrichedCurriculum(): CurriculumWeek[] {
  const cursors: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  return CURRICULUM_52_WEEKS.map((week) => {
    if (STAGE_OR_CAPSTONE_WEEKS.has(week.weekNumber)) {
      const stageExam = STAGE_AND_CAPSTONE_EXAMS[week.weekNumber];
      if (!stageExam) {
        throw new Error(`Missing Stage/Capstone exam bank for Week ${week.weekNumber}`);
      }
      return {
        ...week,
        drills: stageExam,
      };
    }

    const sopana = week.sopanaNumber;
    const idx = cursors[sopana];
    cursors[sopana] = idx + 1;

    const l1 = LIMB1_BY_SOPANA[sopana].slice(idx * 2, idx * 2 + 2);
    const l2 = LIMB2_BY_SOPANA[sopana].slice(idx * 2, idx * 2 + 2);
    const l3 = LIMB3_BY_SOPANA[sopana].slice(idx * 2, idx * 2 + 2);
    const l4 = LIMB4_BY_SOPANA[sopana].slice(idx * 2, idx * 2 + 2);
    const l5 = LIMB5_BY_SOPANA[sopana].slice(idx, idx + 1);

    const wPrefix = `w${String(week.weekNumber).padStart(2, '0')}`;
    const combined: CurriculumDrill[] = [...l1, ...l2, ...l3, ...l4, ...l5].map((q, qIdx) => ({
      ...q,
      id: `${wPrefix}-q${String(qIdx + 1).padStart(2, '0')}-${q.id}`,
    }));

    return {
      ...week,
      drills: combined,
    };
  });
}

export const ENRICHED_CURRICULUM_52_WEEKS: CurriculumWeek[] = buildEnrichedCurriculum();

export const TOTAL_EXAM_QUESTION_COUNT: number = ENRICHED_CURRICULUM_52_WEEKS.reduce(
  (sum, w) => sum + w.drills.length,
  0
);

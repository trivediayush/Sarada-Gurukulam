import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENRICHED_CURRICULUM_52_WEEKS,
  TOTAL_EXAM_QUESTION_COUNT,
} from '../data/exams/examBank512';
import {
  evaluateStrictExamAnswer,
  getBlockingPrerequisiteWeek,
  getExamSpecForWeek,
  isWeekStrictlyUnlocked,
  prepareExamSession,
} from './examEngine';
import { LocalFallbackRepository } from '../db/repositories/localFallback';

test('512-question Gurukul bank has exact classical distribution (47x9 + 4x16 + 1x25)', () => {
  assert.equal(ENRICHED_CURRICULUM_52_WEEKS.length, 52);
  assert.equal(TOTAL_EXAM_QUESTION_COUNT, 512);

  const stageExamWeeks = new Set([10, 20, 32, 42]);
  let regularCount = 0;
  let stageCount = 0;
  let capstoneCount = 0;

  for (const week of ENRICHED_CURRICULUM_52_WEEKS) {
    const spec = getExamSpecForWeek(week.weekNumber);
    assert.equal(
      week.drills.length,
      spec.requiredCount,
      `Week ${week.weekNumber} expected ${spec.requiredCount} questions, got ${week.drills.length}`,
    );

    if (week.weekNumber === 52) {
      capstoneCount++;
      assert.equal(week.drills.length, 25);
      // Verify 5 Śalākās × 5 questions
      for (const s of [1, 2, 3, 4, 5] as const) {
        const inShalaka = week.drills.filter((d) => d.shalaka === s);
        assert.equal(inShalaka.length, 5, `Week 52 Śalākā ${s} must have 5 questions`);
      }
    } else if (stageExamWeeks.has(week.weekNumber)) {
      stageCount++;
      assert.equal(week.drills.length, 16);
    } else {
      regularCount++;
      assert.equal(week.drills.length, 9);
      // Verify exact 5-limb Pañcāṅga counts: 2, 2, 2, 2, 1
      const counts = {
        mula_shuddhi: 0,
        padaccheda_sandhi: 0,
        prakriya_rupa: 0,
        anvaya_karaka: 0,
        artha_kosa: 0,
      };
      for (const d of week.drills) {
        assert.ok(d.limb, `Week ${week.weekNumber} drill ${d.id} missing limb`);
        counts[d.limb]++;
      }
      assert.deepEqual(
        counts,
        {
          mula_shuddhi: 2,
          padaccheda_sandhi: 2,
          prakriya_rupa: 2,
          anvaya_karaka: 2,
          artha_kosa: 1,
        },
        `Week ${week.weekNumber} Pañcāṅga limb distribution mismatch`,
      );
    }
  }

  assert.equal(regularCount, 47);
  assert.equal(stageCount, 4);
  assert.equal(capstoneCount, 1);
});

test('all 512 examination questions have unique IDs, unique prompts, and 4 valid choices including expectedAnswer', () => {
  const ids = new Set<string>();
  const prompts = new Set<string>();

  for (const week of ENRICHED_CURRICULUM_52_WEEKS) {
    for (const d of week.drills) {
      assert.equal(ids.has(d.id), false, `Duplicate drill id: ${d.id}`);
      ids.add(d.id);

      const normPrompt = d.promptSa.trim();
      assert.equal(
        prompts.has(normPrompt),
        false,
        `Duplicate promptSa in Week ${week.weekNumber}: ${normPrompt}`,
      );
      prompts.add(normPrompt);

      assert.ok(d.expectedAnswer.trim().length > 0, `Empty expectedAnswer in ${d.id}`);
      assert.ok(d.sutraRef.trim().length > 0, `Empty sutraRef in ${d.id}`);
      assert.ok(d.choices && d.choices.length === 4, `${d.id} must have 4 choices`);
      assert.ok(
        d.choices.includes(d.expectedAnswer),
        `${d.id} choices must include expectedAnswer`,
      );
    }
  }

  assert.equal(ids.size, 512);
  assert.equal(prompts.size, 512);
});

test('deterministic prepareExamSession shuffles question and choice order across re-attempts', () => {
  const week1 = ENRICHED_CURRICULUM_52_WEEKS[0];
  const attempt0 = prepareExamSession(week1, 0);
  const attempt1 = prepareExamSession(week1, 1);
  const attempt1Repeat = prepareExamSession(week1, 1);
  const attempt2 = prepareExamSession(week1, 2);

  assert.equal(attempt0.length, 9);
  assert.deepEqual(
    attempt1.map((q) => q.id),
    attempt1Repeat.map((q) => q.id),
  );
  assert.notDeepEqual(
    attempt0.map((q) => q.id),
    attempt1.map((q) => q.id),
  );
  assert.notDeepEqual(
    attempt1.map((q) => q.id),
    attempt2.map((q) => q.id),
  );

  // Week 52 preserves Śalākā 1 -> 5 grouping while shuffling within each Śalākā
  const week52 = ENRICHED_CURRICULUM_52_WEEKS[51];
  const capstoneSession = prepareExamSession(week52, 1);
  assert.equal(capstoneSession.length, 25);
  assert.deepEqual(
    capstoneSession.slice(0, 5).map((q) => q.shalaka),
    [1, 1, 1, 1, 1],
  );
  assert.deepEqual(
    capstoneSession.slice(20, 25).map((q) => q.shalaka),
    [5, 5, 5, 5, 5],
  );
});

test('evaluateStrictExamAnswer enforces exact Halanta/Visarga and triggers 0% reset on any mismatch', () => {
  const week1 = ENRICHED_CURRICULUM_52_WEEKS[0];
  const q1 = week1.drills[0]; // रामः

  const passVerdict = evaluateStrictExamAnswer(q1, 'रामः');
  assert.equal(passVerdict.passed, true);
  assert.equal(passVerdict.resetRequired, false);

  const missingVisarga = evaluateStrictExamAnswer(q1, 'राम');
  assert.equal(missingVisarga.passed, false);
  assert.equal(missingVisarga.resetRequired, true);
  assert.ok(missingVisarga.diagnostics.length > 0);
});

test('strict sequential week locks enforce 100% kanthasthaSealed on Week N-1', () => {
  const empty = {};
  assert.equal(isWeekStrictlyUnlocked(1, empty), true);
  assert.equal(isWeekStrictlyUnlocked(2, empty), false);
  assert.equal(getBlockingPrerequisiteWeek(2, empty), 1);
  assert.equal(isWeekStrictlyUnlocked(52, empty), false);
  assert.equal(getBlockingPrerequisiteWeek(52, empty), 51);

  const partialW1 = { 1: { masteryPercent: 89, kanthasthaSealed: false } };
  assert.equal(isWeekStrictlyUnlocked(2, partialW1), false);

  const sealedW1 = { 1: { masteryPercent: 100, kanthasthaSealed: true } };
  assert.equal(isWeekStrictlyUnlocked(2, sealedW1), true);
  assert.equal(isWeekStrictlyUnlocked(3, sealedW1), false);
});

test('LocalFallbackRepository.resetWeekProgress atomically resets progress to 0%', async () => {
  const repo = new LocalFallbackRepository();
  await repo.upsertWeekProgress('scholar-1', {
    weekNumber: 1,
    masteryPercent: 78,
    completedDrills: ['q1', 'q2', 'q3'],
    kanthasthaSealed: false,
    guidebookRead: true,
    lastStudiedAt: new Date().toISOString(),
  });

  const afterReset = await repo.resetWeekProgress('scholar-1', 1);
  assert.equal(afterReset.masteryPercent, 0);
  assert.deepEqual(afterReset.completedDrills, []);
  assert.equal(afterReset.kanthasthaSealed, false);
  assert.equal(afterReset.guidebookRead, true);

  const all = await repo.getAllWeekProgress('scholar-1');
  assert.equal(all.length, 1);
  assert.equal(all[0].masteryPercent, 0);
});

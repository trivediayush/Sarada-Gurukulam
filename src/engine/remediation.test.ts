import test from 'node:test';
import assert from 'node:assert/strict';
import { ENRICHED_CURRICULUM_52_WEEKS } from '../data/exams/examBank512';
import { KAVYA_EXERCISES } from '../data/sutrasAndKavya';
import { LocalFallbackRepository } from '../db/repositories/localFallback';
import { AuthoritativeExamManager, ExamAccessError } from './examVerification';
import { computeRetrievability, scheduleFsrs } from './kanthastha';
import { scanChandas } from './kavyaAnalyzer';
import { CONTRASTIVE_MINIMAL_PAIRS, UCCARANA_STHANAS } from './shiksha';
import {
  getScopedStorageKeys,
  LEGACY_PROGRESS_KEY,
  readScopedJson,
  type StorageLike,
  writeScopedJson,
} from '../utils/storageScope';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

test('AuthoritativeExamManager enforces strict sequential locks, strips answer keys, and seals/resets atomically', async () => {
  const repo = new LocalFallbackRepository();
  const manager = new AuthoritativeExamManager();
  const uid = 'student-alpha';

  // Locked Week 2 must be rejected before Week 1 is sealed
  await assert.rejects(
    () => manager.startExam(uid, 2, repo, ENRICHED_CURRICULUM_52_WEEKS),
    (err: unknown) =>
      err instanceof ExamAccessError && err.statusCode === 403 && err.code === 'WEEK_LOCKED',
  );

  // Start Week 1
  const started = await manager.startExam(uid, 1, repo, ENRICHED_CURRICULUM_52_WEEKS);
  assert.equal(started.weekNumber, 1);
  assert.equal(started.totalQuestions, 9);
  assert.equal(started.questions.length, 9);

  // Verify zero answer-key or post-exam tika leakage
  for (const q of started.questions) {
    const raw = q as Record<string, unknown>;
    assert.equal('expectedAnswer' in raw, false);
    assert.equal('acceptedAnswers' in raw, false);
    assert.equal('tikaEn' in raw, false);
    assert.equal('tikaHi' in raw, false);
    assert.equal('anuvritti' in raw, false);
  }

  // Out-of-sequence submission (question 2 before question 1) must be rejected with 409
  await assert.rejects(
    () =>
      manager.submitAnswer(
        uid,
        1,
        started.sessionId,
        started.questions[1].id,
        'अ',
        repo,
      ),
    (err: unknown) =>
      err instanceof ExamAccessError && err.statusCode === 409 && err.code === 'OUT_OF_SEQUENCE',
  );

  // Unknown sessionId or cross-user session submission must be rejected with 404
  await assert.rejects(
    () =>
      manager.submitAnswer(
        'student-beta',
        1,
        started.sessionId,
        started.questions[0].id,
        'अ',
        repo,
      ),
    (err: unknown) =>
      err instanceof ExamAccessError &&
      err.statusCode === 404 &&
      err.code === 'EXAM_SESSION_NOT_FOUND',
  );

  // Look up real Week 1 answers from the server corpus to verify both failure-reset and full-pass
  const week1Corpus = ENRICHED_CURRICULUM_52_WEEKS.find((w) => w.weekNumber === 1)!;
  const answerById = new Map(week1Corpus.drills.map((d) => [d.id, d.expectedAnswer]));

  // Answer Q1 correctly, then fail Q2 -> immediate termination and 0% DB reset
  const q1Pass = await manager.submitAnswer(
    uid,
    1,
    started.sessionId,
    started.questions[0].id,
    answerById.get(started.questions[0].id)!,
    repo,
  );
  assert.equal(q1Pass.passed, true);
  assert.equal(q1Pass.completedCount, 1);
  assert.equal(q1Pass.weekProgress.kanthasthaSealed, false);

  const q2Fail = await manager.submitAnswer(
    uid,
    1,
    started.sessionId,
    started.questions[1].id,
    'WRONG_ANSWER_XYZ',
    repo,
  );
  assert.equal(q2Fail.passed, false);
  assert.equal(q2Fail.resetRequired, true);
  assert.equal(q2Fail.weekProgress.masteryPercent, 0);
  assert.deepEqual(q2Fail.weekProgress.completedDrills, []);
  assert.equal(q2Fail.weekProgress.kanthasthaSealed, false);

  // Session was terminated on wrong answer -> further submissions fail with 404
  await assert.rejects(
    () =>
      manager.submitAnswer(
        uid,
        1,
        started.sessionId,
        started.questions[1].id,
        answerById.get(started.questions[1].id)!,
        repo,
      ),
    (err: unknown) =>
      err instanceof ExamAccessError && err.code === 'EXAM_SESSION_NOT_FOUND',
  );

  // Re-attempt increments attemptSeed and allows full 9/9 pass -> Week 1 sealed, Week 2 unlocked
  const retry = await manager.startExam(uid, 1, repo, ENRICHED_CURRICULUM_52_WEEKS);
  assert.equal(retry.attemptSeed, started.attemptSeed + 1);

  let lastRes;
  for (const q of retry.questions) {
    lastRes = await manager.submitAnswer(
      uid,
      1,
      retry.sessionId,
      q.id,
      answerById.get(q.id)!,
      repo,
    );
    assert.equal(lastRes.passed, true);
  }
  assert.equal(lastRes?.examCompleted, true);
  assert.equal(lastRes?.weekProgress.masteryPercent, 100);
  assert.equal(lastRes?.weekProgress.kanthasthaSealed, true);

  // Now Week 2 unlocks
  const week2Start = await manager.startExam(uid, 2, repo, ENRICHED_CURRICULUM_52_WEEKS);
  assert.equal(week2Start.weekNumber, 2);
});

test('LocalFallbackRepository.resetWeeksFrom cascades resets to dependent weeks while keeping prior sealed weeks', async () => {
  const repo = new LocalFallbackRepository();
  const uid = 'cascade-user';

  for (const w of [1, 2, 3]) {
    await repo.upsertWeekProgress(uid, {
      weekNumber: w,
      masteryPercent: 100,
      completedDrills: [`w${w}-d1`],
      kanthasthaSealed: true,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    });
  }

  const remaining = await repo.resetWeeksFrom(uid, 2, true);
  assert.equal(remaining.length, 2);

  const w1 = remaining.find((r) => r.weekNumber === 1);
  const w2 = remaining.find((r) => r.weekNumber === 2);
  const w3 = remaining.find((r) => r.weekNumber === 3);

  assert.equal(w1?.kanthasthaSealed, true);
  assert.equal(w1?.masteryPercent, 100);
  assert.equal(w2?.kanthasthaSealed, false);
  assert.equal(w2?.masteryPercent, 0);
  assert.equal(w3, undefined);
});

test('Account-scoped storage isolates guest, User A, and User B cleanly', () => {
  const storage = createMemoryStorage({
    [LEGACY_PROGRESS_KEY]: JSON.stringify([{ weekNumber: 1, masteryPercent: 55 }]),
  });

  const guestKeys = getScopedStorageKeys(null);
  const userAKeys = getScopedStorageKeys('uid-alice');
  const userBKeys = getScopedStorageKeys('uid-bob');

  assert.notEqual(guestKeys.progress, userAKeys.progress);
  assert.notEqual(userAKeys.progress, userBKeys.progress);
  assert.equal(guestKeys.scope, 'guest');
  assert.equal(userAKeys.scope, 'uid:uid-alice');

  // Legacy v1 data migrates only to guest scope, never to authenticated accounts
  const guestProg = readScopedJson<Array<{ weekNumber: number; masteryPercent: number }>>(
    storage,
    guestKeys.progress,
    [],
    LEGACY_PROGRESS_KEY,
  );
  assert.equal(guestProg.length, 1);
  assert.equal(guestProg[0].masteryPercent, 55);

  const aliceProg = readScopedJson<Array<{ weekNumber: number; masteryPercent: number }>>(
    storage,
    userAKeys.progress,
    [],
    LEGACY_PROGRESS_KEY,
  );
  assert.deepEqual(aliceProg, []);

  // Writing to Alice does not leak to Bob or Guest
  writeScopedJson(storage, userAKeys.progress, [{ weekNumber: 1, masteryPercent: 100 }]);
  assert.deepEqual(readScopedJson(storage, userBKeys.progress, [], LEGACY_PROGRESS_KEY), []);
  assert.equal(readScopedJson(storage, userAKeys.progress, []).length, 1);
});

test('Shiksha covers all 8 Uccāraṇa Sthānas including compound sthānas and minimal pairs', () => {
  assert.equal(UCCARANA_STHANAS.length, 8);

  const kt = UCCARANA_STHANAS.find((s) => s.id === 'kanthatalavya');
  assert.ok(kt);
  assert.equal(kt.sutraSa, 'एदैतोः कण्ठतालु');
  assert.deepEqual(kt.phonemes, ['ए', 'ऐ']);

  const ko = UCCARANA_STHANAS.find((s) => s.id === 'kanthoshthya');
  assert.ok(ko);
  assert.equal(ko.sutraSa, 'ओदौतोः कण्ठोष्ठम्');
  assert.deepEqual(ko.phonemes, ['ओ', 'औ']);

  assert.ok(CONTRASTIVE_MINIMAL_PAIRS.length >= 6);
  const sibilants = CONTRASTIVE_MINIMAL_PAIRS.find((p) => p.id === 'pair-sh-s');
  assert.ok(sibilants);
});

test('Kavya analyzer verifies all canonical presets across all pādas and rejects partial mismatches', () => {
  // All built-in Gurukul presets must verify cleanly across every pāda
  for (const preset of KAVYA_EXERCISES) {
    const scan = scanChandas(preset.shlokaDeva);
    assert.equal(
      scan.validationStatus,
      'verified',
      `Expected ${preset.id} (${preset.meterName}) to be verified, got ${scan.validationStatus}: ${scan.validationSummaryEn}`,
    );
    assert.equal(scan.matchedPadaCount, scan.totalPadaCount);
  }

  // Upajāti (mixing Indravajrā + Upendravajrā pādas)
  const upajati = scanChandas(
    'अर्थो हि कन्या परकीय एव\nत्वमेव माता च पिता त्वमेव',
  );
  assert.equal(upajati.identifiedMeter, 'Upajāti (Triṣṭubh family)');
  assert.equal(upajati.validationStatus, 'verified');
  assert.equal(upajati.matchedPadaCount, 2);

  // Trailing anusvāra and visarga must attach to their owning syllable (not next akṣara)
  const shakuntalaLine3 = scanChandas('जातो ममायं विशदः प्रकामं');
  assert.deepEqual(
    shakuntalaLine3.padas[0].map((s) => s.syllableDeva),
    ['जा', 'तो', 'म', 'मा', 'यं', 'वि', 'श', 'दः', 'प्र', 'का', 'मं'],
  );

  // Corrupted 2nd pāda must NOT falsely verify the whole verse
  const corruptedIndra = scanChandas(
    'अर्थो हि कन्या परकीय एव\nअकथितं लघु सर्वत्र नित्यम्',
  );
  assert.notEqual(corruptedIndra.validationStatus, 'verified');
  assert.equal(corruptedIndra.padaValidations[0].matched, true);
  assert.equal(corruptedIndra.padaValidations[1].matched, false);
});

test('FSRS-4.5 scheduler models retrievability decay, recall growth, and lapse recovery', () => {
  const rDay1 = computeRetrievability(1, 5);
  const rDay10 = computeRetrievability(10, 5);
  assert.ok(rDay1 > rDay10);
  assert.ok(rDay1 <= 1 && rDay10 > 0);

  const initial = { stability: 1, difficulty: 5, reps: 0, lapses: 0, intervalDays: 1 };
  const afterGood = scheduleFsrs(initial, 3, 2500, 1);
  assert.ok(afterGood.stability > initial.stability);
  assert.equal(afterGood.reps, 1);

  const afterEasy = scheduleFsrs(afterGood, 4, 2000, afterGood.intervalDays);
  assert.ok(afterEasy.stability > afterGood.stability);
  assert.ok(afterEasy.difficulty < afterGood.difficulty);
  assert.equal(afterEasy.reps, 2);

  const afterAgain = scheduleFsrs(afterEasy, 1, 8000, afterEasy.intervalDays);
  assert.ok(afterAgain.stability < afterEasy.stability);
  assert.equal(afterAgain.reps, 0);
  assert.equal(afterAgain.lapses, 1);
  assert.equal(afterAgain.intervalDays, 1);
});

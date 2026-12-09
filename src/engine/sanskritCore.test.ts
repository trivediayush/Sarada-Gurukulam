import test from 'node:test';
import assert from 'node:assert/strict';
import {
  devanagariToSlp1,
  phoneticToDevanagari,
  slp1ToDevanagari,
  slp1ToIast,
  transliterate,
} from './transliterate';
import { computePratyahara, diagnoseHindiInterference } from './shiksha';
import { generateProgressiveCloze, scheduleFsrs, validateSutraRecall } from './kanthastha';
import {
  applySandhi,
  conjugateTinanta,
  declineSubanta,
  deriveNicCausative,
  splitSandhi,
  validateSamasaVigraha,
} from './vyakarana';
import { scanChandas, validateAnvaya } from './kavyaAnalyzer';
import { toDevanagariNumber } from '../data/classicalCorpus';

test('transliterate lossless roundtrip Devanagari <-> SLP1 <-> IAST', () => {
  const verse = 'धर्मक्षेत्रे कुरुक्षेत्रे';
  const slp = devanagariToSlp1(verse);
  assert.equal(slp, 'Darmakzetre kurukzetre');
  assert.equal(slp1ToDevanagari(slp), verse);
  assert.equal(slp1ToIast(slp), 'dharmakṣetre kurukṣetre');
  assert.equal(transliterate('śāradā', 'iast', 'devanagari'), 'शारदा');
  assert.equal(phoneticToDevanagari('shaaradaa gurukulam'), 'शारदा गुरुकुलम्');
  assert.equal(toDevanagariNumber(52, true), '५२');
  assert.equal(toDevanagariNumber(1, true), '०१');
});

test('shiksha computes valid Pratyāhāras and diagnoses Hindi interference', () => {
  const ac = computePratyahara('अच्');
  assert.equal(ac.valid, true);
  assert.deepEqual(ac.phonemesSlp1, ['a', 'i', 'u', 'f', 'x', 'e', 'o', 'E', 'O']);

  const yan = computePratyahara('यण्');
  assert.equal(yan.valid, true);
  assert.deepEqual(yan.phonemesSlp1, ['y', 'v', 'r', 'l']);

  const visargaErr = diagnoseHindiInterference('रामः', 'राम');
  assert.equal(visargaErr[0].code, 'MISSING_VISARGA');
  assert.equal(visargaErr[0].hindiInterference, true);

  const schwaErr = diagnoseHindiInterference('राम', 'राम्');
  assert.equal(schwaErr[0].code, 'SCHWA_DELETION_INTERFERENCE');

  const sibErr = diagnoseHindiInterference('विषयः', 'विसयः');
  assert.equal(sibErr[0].code, 'SIBILANT_TRIAD_CONFUSION');
});

test('kanthastha generates progressive cloze, validates recall, and schedules FSRS', () => {
  const cloze = generateProgressiveCloze(['वृद्धिः', 'आत्', 'ऐच्'], 50);
  assert.deepEqual(cloze.maskedTokens, ['वृद्धिः', '____', 'ऐच्']);

  const ok = validateSutraRecall('वृद्धिरादैच्', 'वृद्धिरादैच्', '1.1.1');
  assert.equal(ok.exactMatch, true);
  assert.equal(ok.accuracyPercent, 100);

  const missHal = validateSutraRecall('वृद्धिरादैच्', 'वृद्धिरादैच', '1.1.1');
  assert.equal(missHal.exactMatch, false);
  assert.equal(missHal.diagnostics[0].code, 'MISSING_HALANTA');

  const next = scheduleFsrs(
    { stability: 1, difficulty: 5, reps: 0, lapses: 0, intervalDays: 1 },
    3,
    2500,
  );
  assert.equal(next.intervalDays, 3);
  assert.equal(next.reps, 1);
});

test('vyakarana performs Ac/Hal/Visarga Sandhi, splits, Ajanta/Halanta Subanta, Tiṅanta, Ṇic, and Samāsa', () => {
  assert.equal(applySandhi('देव', 'इन्द्रः').joinedDeva, 'देवेन्द्रः');
  assert.equal(applySandhi('इति', 'आदि').joinedDeva, 'इत्यादि');
  assert.equal(applySandhi('वाक्', 'ईशः').joinedDeva, 'वागीशः');
  assert.equal(applySandhi('रामः', 'अपि').joinedDeva, 'रामोऽपि');
  assert.equal(applySandhi('सत्', 'चित्').joinedDeva, 'सच्चित्');

  const split = splitSandhi('देवेन्द्रः');
  assert.equal(split[0].firstDeva, 'देव');
  assert.equal(split[0].secondDeva, 'इन्द्रः');

  const rama = declineSubanta('राम', 'masculine_a');
  assert.equal(rama[0].ekavacana, 'रामः');
  assert.equal(rama[5].ekavacana, 'रामस्य');

  const rajan = declineSubanta('राजन्', 'halanta_an');
  assert.equal(rajan[0].ekavacana, 'राजा');
  const manas = declineSubanta('मनस्', 'halanta_as');
  assert.equal(manas[0].ekavacana, 'मनः');

  assert.equal(deriveNicCausative('पठ्').causativeDeva, 'पाठयति');
  assert.equal(deriveNicCausative('कृ').causativeDeva, 'कारयति');

  const path = conjugateTinanta('पठ', 'lat', 'parasmaipada');
  assert.equal(path[0].ekavacana, 'पठति');
  assert.equal(path[2].ekavacana, 'पठामि');

  assert.equal(validateSamasaVigraha('राजपुरुषः', 'राज्ञः पुरुषः').valid, true);
});

test('kavya analyzer scans Anuṣṭup and Indravajrā meters and validates Anvaya', () => {
  const gita = scanChandas('धर्मक्षेत्रे कुरुक्षेत्रे\nसमवेता युयुत्सवः');
  assert.deepEqual(gita.syllablesPerPada, [8, 8]);
  assert.equal(gita.identifiedMeter, 'Anuṣṭup (Śloka)');

  const indra = scanChandas('अर्थो हि कन्या परकीय एव');
  assert.equal(indra.syllablesPerPada[0], 11);
  assert.equal(indra.identifiedMeter, 'Indravajrā');

  const anvaya = validateAnvaya(['विद्या', 'विनयं', 'ददाति'], ['विद्या', 'विनयं', 'ददाति']);
  assert.equal(anvaya.valid, true);
});

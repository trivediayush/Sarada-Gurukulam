import { devanagariToSlp1, slp1ToDevanagari } from './transliterate';

export interface SyllableWeight {
  syllableDeva: string;
  weight: 'L' | 'G';
  symbol: 'U' | '—';
  reasonEn: string;
  reasonHi: string;
}

export interface PadaValidation {
  padaIndex: number;
  syllableCount: number;
  actualPattern: string;
  expectedPattern: string;
  matched: boolean;
  padaAntaRelaxed: boolean;
  mismatchPositions: number[];
  noteEn: string;
  noteHi: string;
}

export interface ChandasScanResult {
  padas: SyllableWeight[][];
  patternString: string;
  ganas: Array<{ code: string; nameSa: string; pattern: string }>;
  syllablesPerPada: number[];
  identifiedMeter: string;
  identifiedMeterHi: string;
  lakshanaSutra: string;
  yatiNoteEn: string;
  yatiNoteHi: string;
  validationStatus: 'verified' | 'partial' | 'unclassified';
  matchedPadaCount: number;
  totalPadaCount: number;
  padaValidations: PadaValidation[];
  validationSummaryEn: string;
  validationSummaryHi: string;
}

export interface AnvayaToken {
  wordDeva: string;
  iast: string;
  roleTag: 'Viśeṣaṇa' | 'Kartā' | 'Karma' | 'Karaṇa' | 'Adhikaraṇa' | 'Avyaya' | 'Kriyā';
  meaningEn: string;
  meaningHi: string;
}

export interface AnvayaValidation {
  valid: boolean;
  matchedPositions: number;
  totalPositions: number;
  feedbackEn: string;
  feedbackHi: string;
}

const SLP_VOWELS = new Set(['a', 'A', 'i', 'I', 'u', 'U', 'f', 'F', 'x', 'X', 'e', 'E', 'o', 'O']);
const LONG_VOWELS = new Set(['A', 'I', 'U', 'F', 'X', 'e', 'E', 'o', 'O']);

const GANA_MAP: Record<string, { code: string; nameSa: string }> = {
  LGG: { code: 'ya', nameSa: 'य' },
  GGG: { code: 'ma', nameSa: 'म' },
  GGL: { code: 'ta', nameSa: 'त' },
  GLG: { code: 'ra', nameSa: 'र' },
  LGL: { code: 'ja', nameSa: 'ज' },
  GLL: { code: 'bha', nameSa: 'भ' },
  LLL: { code: 'na', nameSa: 'न' },
  LLG: { code: 'sa', nameSa: 'स' },
};

interface SamavrittaSpec {
  id: string;
  nameEn: string;
  nameHi: string;
  syllableCount: number;
  pattern: string;
  lakshanaSutra: string;
  yatiNoteEn: string;
  yatiNoteHi: string;
}

const SAMAVRITTA_SPECS: SamavrittaSpec[] = [
  {
    id: 'indravajra',
    nameEn: 'Indravajrā',
    nameHi: 'इन्द्रवज्रा',
    syllableCount: 11,
    pattern: ['GGL', 'GGL', 'LGL', 'GG'].join(''),
    lakshanaSutra: 'स्यादिन्द्रवज्रा यदि तौ जगौ गः',
    yatiNoteEn: '11 syllables per pāda: ta · ta · ja · guru · guru (yati at 5 + 6 or pāda-end).',
    yatiNoteHi: 'प्रतिपाद ११ अक्षर: तगण, तगण, जगण और दो गुरु।',
  },
  {
    id: 'upendravajra',
    nameEn: 'Upendravajrā',
    nameHi: 'उपेन्द्रवज्रा',
    syllableCount: 11,
    pattern: ['LGL', 'GGL', 'LGL', 'GG'].join(''),
    lakshanaSutra: 'उपेन्द्रवज्रा जतजास्ततो गौ',
    yatiNoteEn: '11 syllables per pāda: ja · ta · ja · guru · guru.',
    yatiNoteHi: 'प्रतिपाद ११ अक्षर: जगण, तगण, जगण और दो गुरु।',
  },
  {
    id: 'bhujangaprayata',
    nameEn: 'Bhujaṅgaprayāta',
    nameHi: 'भुजङ्गप्रयातम्',
    syllableCount: 12,
    pattern: ['LGG', 'LGG', 'LGG', 'LGG'].join(''),
    lakshanaSutra: 'भुजङ्गप्रयातं चतुर्भिर्यकारैः',
    yatiNoteEn: '12 syllables per pāda: ya · ya · ya · ya (flowing four-ya cadence).',
    yatiNoteHi: 'प्रतिपाद १२ अक्षर: चार यगण (य · य · य · य)।',
  },
  {
    id: 'vasantatilaka',
    nameEn: 'Vasantatilakā',
    nameHi: 'वसन्ततिलका',
    syllableCount: 14,
    pattern: ['GGL', 'GLL', 'LGL', 'LGL', 'GG'].join(''),
    lakshanaSutra: 'उक्ता वसन्ततिलका तभजा जगौ गः',
    yatiNoteEn: '14 syllables per pāda: ta · bha · ja · ja · guru · guru (yati at 8 + 6).',
    yatiNoteHi: 'प्रतिपाद १४ अक्षर: तगण, भगण, जगण, जगण और दो गुरु।',
  },
  {
    id: 'malini',
    nameEn: 'Mālinī',
    nameHi: 'मालिनी',
    syllableCount: 15,
    pattern: ['LLL', 'LLL', 'GGG', 'LGG', 'LGG'].join(''),
    lakshanaSutra: 'ननमयययुतेयं मालिनी भोगिलोकैः',
    yatiNoteEn: '15 syllables per pāda: na · na · ma · ya · ya (yati at 8 + 7).',
    yatiNoteHi: 'प्रतिपाद १५ अक्षर: नगण, नगण, मगण, यगण, यगण (८ और ७ पर यति)।',
  },
  {
    id: 'shikharini',
    nameEn: 'Śikhariṇī',
    nameHi: 'शिखरिणी',
    syllableCount: 17,
    pattern: ['LGG', 'GGG', 'LLL', 'LLG', 'GLL', 'LG'].join(''),
    lakshanaSutra: 'रसै रुद्रैश्छिन्ना यमनसभला गः शिखरिणी',
    yatiNoteEn: '17 syllables per pāda: ya · ma · na · sa · bha · laghu · guru (yati at 6 + 11).',
    yatiNoteHi: 'प्रतिपाद १७ अक्षर: य, म, न, स, भ, लघु, गुरु (६ और ११ पर यति)।',
  },
  {
    id: 'shardulavikridita',
    nameEn: 'Śārdūlavikrīḍita',
    nameHi: 'शार्दूलविक्रीडितम्',
    syllableCount: 19,
    pattern: ['GGG', 'LLG', 'LGL', 'LLG', 'GGL', 'GGL', 'G'].join(''),
    lakshanaSutra: 'सूर्याश्वैर्यदि मः सजौ सततगाः शार्दूलविक्रीडितम्',
    yatiNoteEn: '19 syllables per pāda: ma · sa · ja · sa · ta · ta · guru (yati at 12 + 7).',
    yatiNoteHi: 'प्रतिपाद १९ अक्षर: म, स, ज, स, त, त, गुरु (१२ और ७ पर यति)।',
  },
];

function matchSamavrittaPada(
  actual: string,
  expected: string,
  padaIndex: number,
  meterName: string,
): PadaValidation {
  if (actual.length !== expected.length) {
    return {
      padaIndex,
      syllableCount: actual.length,
      actualPattern: actual,
      expectedPattern: expected,
      matched: false,
      padaAntaRelaxed: false,
      mismatchPositions: [],
      noteEn: `Pāda ${padaIndex}: expected ${expected.length} syllables for ${meterName}, scanned ${actual.length}.`,
      noteHi: `पाद ${padaIndex}: ${meterName} हेतु ${expected.length} अक्षर अपेक्षित, प्राप्त ${actual.length}।`,
    };
  }

  const mismatchPositions: number[] = [];
  for (let i = 0; i < expected.length - 1; i++) {
    if (actual[i] !== expected[i]) {
      mismatchPositions.push(i + 1);
    }
  }

  const lastIdx = expected.length - 1;
  const lastMatchesDirect = actual[lastIdx] === expected[lastIdx];
  // Classical Chandaḥśāstra license: "वा पदान्ते" (pāda-final laghu counts as metrical guru)
  const padaAntaRelaxed = !lastMatchesDirect && expected[lastIdx] === 'G' && actual[lastIdx] === 'L';
  if (!lastMatchesDirect && !padaAntaRelaxed) {
    mismatchPositions.push(lastIdx + 1);
  }

  const matched = mismatchPositions.length === 0;
  return {
    padaIndex,
    syllableCount: actual.length,
    actualPattern: actual,
    expectedPattern: expected,
    matched,
    padaAntaRelaxed,
    mismatchPositions,
    noteEn: matched
      ? padaAntaRelaxed
        ? `Pāda ${padaIndex}: exact gaṇa sequence verified (final syllable extended by वा पदान्ते).`
        : `Pāda ${padaIndex}: exact ${meterName} pattern verified.`
      : `Pāda ${padaIndex}: weight mismatch at syllable(s) ${mismatchPositions.join(', ')}.`,
    noteHi: matched
      ? padaAntaRelaxed
        ? `पाद ${padaIndex}: पूर्ण गण-क्रम शुद्ध ("वा पदान्ते" से पादान्त गुरु)।`
        : `पाद ${padaIndex}: ${meterName} लक्षण पूर्णतः शुद्ध।`
      : `पाद ${padaIndex}: अक्षर संख्या ${mismatchPositions.join(', ')} पर लघु-गुरु अशुद्धि।`,
  };
}

function validateAnushtupPada(pattern: string, padaIndex: number): PadaValidation {
  const isOddPada = padaIndex % 2 === 1;
  const expectedTemplate = isOddPada ? '....LG[LG].' : '....LGL.';

  if (pattern.length !== 8) {
    return {
      padaIndex,
      syllableCount: pattern.length,
      actualPattern: pattern,
      expectedPattern: '....LGL.',
      matched: false,
      padaAntaRelaxed: false,
      mismatchPositions: [],
      noteEn: `Pāda ${padaIndex}: Anuṣṭup requires 8 syllables (scanned ${pattern.length}).`,
      noteHi: `पाद ${padaIndex}: अनुष्टुप् हेतु ८ अक्षर अपेक्षित (प्राप्त ${pattern.length})।`,
    };
  }

  const fifth = pattern[4];
  const sixth = pattern[5];
  const seventh = pattern[6];
  const mismatchPositions: number[] = [];

  if (isOddPada) {
    // Odd pādas allow Pathyā (..LGG/LGL) and classical Vipulās (5..7 = LLL, GLL, GLG, GGG)
    const triad = `${fifth}${sixth}${seventh}`;
    const validOddCadences = new Set(['LGG', 'LGL', 'LLL', 'GLL', 'GLG', 'GGG']);
    if (!validOddCadences.has(triad)) {
      if (fifth !== 'L') mismatchPositions.push(5);
      if (sixth !== 'G') mismatchPositions.push(6);
    }
  } else {
    // Even pādas strictly obey Pathyā rule: 5th = L, 6th = G, 7th = L
    if (fifth !== 'L') mismatchPositions.push(5);
    if (sixth !== 'G') mismatchPositions.push(6);
    if (seventh !== 'L') mismatchPositions.push(7);
  }

  const matched = mismatchPositions.length === 0;
  return {
    padaIndex,
    syllableCount: 8,
    actualPattern: pattern,
    expectedPattern: expectedTemplate,
    matched,
    padaAntaRelaxed: pattern[7] === 'L',
    mismatchPositions,
    noteEn: matched
      ? isOddPada
        ? `Pāda ${padaIndex} (Odd): valid Anuṣṭup cadence (${fifth}${sixth}${seventh} at syllables 5–7).`
        : `Pāda ${padaIndex} (Even Pathyā): 5th Laghu, 6th Guru, 7th Laghu verified.`
      : `Pāda ${padaIndex}: violates Anuṣṭup 5–7th syllable rule at position(s) ${mismatchPositions.join(', ')}.`,
    noteHi: matched
      ? isOddPada
        ? `पाद ${padaIndex} (विषम): अनुष्टुप् लक्षण शुद्ध (५–७: ${fifth}${sixth}${seventh})।`
        : `पाद ${padaIndex} (सम पथ्या): ५वाँ लघु, ६ठा गुरु, ७वाँ लघु शुद्ध।`
      : `पाद ${padaIndex}: अक्षर ${mismatchPositions.join(', ')} पर अनुष्टुप् नियम भङ्ग।`,
  };
}

export function scanChandas(verseDeva: string): ChandasScanResult {
  const rawLines = verseDeva
    .split(/[\n।॥]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const padas: SyllableWeight[][] = [];
  const syllablesPerPada: number[] = [];

  for (const line of rawLines) {
    const slp = Array.from(devanagariToSlp1(line)).filter(
      (c) => !/\s/.test(c) && c !== "'" && c !== ',' && c !== '-',
    );
    const vowelIndices: number[] = [];
    slp.forEach((ch, idx) => {
      if (SLP_VOWELS.has(ch)) vowelIndices.push(idx);
    });

    const padaSyllables: SyllableWeight[] = [];
    let sylStart = 0;
    for (let vPos = 0; vPos < vowelIndices.length; vPos++) {
      const vIdx = vowelIndices[vPos];
      const start = sylStart;
      const nextVIdx = vPos + 1 < vowelIndices.length ? vowelIndices[vPos + 1] : slp.length;
      const vowel = slp[vIdx];
      const between = slp.slice(vIdx + 1, nextVIdx);

      const hasAnusvaraOrVisarga = between.some((c) => c === 'M' || c === 'H');
      const consonantCluster = between.filter(
        (c) => !SLP_VOWELS.has(c) && c !== 'M' && c !== 'H',
      ).length;
      const isPadaFinal = vPos + 1 === vowelIndices.length;

      let weight: 'L' | 'G' = 'L';
      let reasonEn = 'Short vowel (Hrasva)';
      let reasonHi = 'ह्रस्व स्वर (लघु)';

      if (LONG_VOWELS.has(vowel)) {
        weight = 'G';
        reasonEn = 'Long vowel (Dīrgha / Sandhyakṣara)';
        reasonHi = 'दीर्घ अथवा सन्ध्यक्षर स्वर (गुरु)';
      } else if (hasAnusvaraOrVisarga) {
        weight = 'G';
        reasonEn = 'Followed by Anusvāra or Visarga (Sānusvāraḥ / Savisargaḥ)';
        reasonHi = 'अनुस्वार या विसर्ग युक्त होने से गुरु';
      } else if (consonantCluster >= 2) {
        weight = 'G';
        reasonEn = 'Preceding conjunct consonant (Saṃyoge guru)';
        reasonHi = 'संयुक्ताक्षर से पूर्व होने के कारण गुरु (संयोगे गुरु)';
      } else if (isPadaFinal && consonantCluster >= 1) {
        weight = 'G';
        reasonEn = 'Pādānta closed syllable (Halanta)';
        reasonHi = 'पादान्त हलन्त व्यञ्जन से गुरु';
      }

      let endSlice = isPadaFinal ? slp.length : vIdx + 1;
      if (!isPadaFinal) {
        while (endSlice < nextVIdx && (slp[endSlice] === 'M' || slp[endSlice] === 'H')) {
          endSlice += 1;
        }
      }
      sylStart = endSlice;
      const sylSlp = slp.slice(start, endSlice).join('');
      padaSyllables.push({
        syllableDeva: slp1ToDevanagari(sylSlp),
        weight,
        symbol: weight === 'G' ? '—' : 'U',
        reasonEn,
        reasonHi,
      });
    }

    syllablesPerPada.push(padaSyllables.length);
    padas.push(padaSyllables);
  }

  const linePatterns = padas.map((p) => p.map((s) => s.weight).join(''));
  const firstPattern = linePatterns[0] ?? '';
  const ganas: Array<{ code: string; nameSa: string; pattern: string }> = [];
  for (let i = 0; i + 3 <= firstPattern.length; i += 3) {
    const trip = firstPattern.slice(i, i + 3);
    const g = GANA_MAP[trip];
    if (g) {
      ganas.push({
        code: g.code,
        nameSa: g.nameSa,
        pattern: trip.replaceAll('L', 'U').replaceAll('G', '—'),
      });
    }
  }

  let identifiedMeter = 'Vṛtta / Unclassified Chandas';
  let identifiedMeterHi = 'अनिश्चित / अन्य छन्द';
  let lakshanaSutra = 'लघु-गुरु गणनानुसारं छन्दःपरीक्षणम्';
  let yatiNoteEn = 'Observe natural pāda caesura (yati) at quarter-verse boundaries.';
  let yatiNoteHi = 'पाद के अन्त में स्वाभाविक यति (विराम) का पालन करें।';
  let padaValidations: PadaValidation[] = [];
  let validationStatus: 'verified' | 'partial' | 'unclassified' = 'unclassified';

  if (linePatterns.length > 0 && linePatterns.every((p) => p.length === 8 || p.length === 16)) {
    // Expand 16-syllable ardha-śloka lines into pairs of 8-syllable pādas
    const anustupPadas: string[] = [];
    for (const lp of linePatterns) {
      if (lp.length === 16) {
        anustupPadas.push(lp.slice(0, 8), lp.slice(8, 16));
      } else {
        anustupPadas.push(lp);
      }
    }
    identifiedMeter = 'Anuṣṭup (Śloka)';
    identifiedMeterHi = 'अनुष्टुप् (श्लोक)';
    lakshanaSutra =
      'पञ्चमं लघु सर्वत्र सप्तमं द्विचतुर्थयोः । गुरु षष्ठं च पादानां शेषेष्वनियमो मतः ॥';
    yatiNoteEn = '8 syllables per pāda (32 per verse); 5th light, 6th heavy, 7th light in even pādas.';
    yatiNoteHi = 'प्रत्येक पाद में ८ अक्षर; ५वाँ लघु, ६ठा गुरु एवं सम पादों में ७वाँ लघु।';
    padaValidations = anustupPadas.map((pat, i) => validateAnushtupPada(pat, i + 1));
    const allPass = padaValidations.every((v) => v.matched);
    validationStatus = allPass ? 'verified' : 'partial';
  } else if (linePatterns.length > 0) {
    // Score against all canonical Samavṛttas across EVERY pāda
    let bestSpec: SamavrittaSpec | null = null;
    let bestValidations: PadaValidation[] = [];
    let bestScore = -1;

    for (const spec of SAMAVRITTA_SPECS) {
      const vals = linePatterns.map((pat, idx) =>
        matchSamavrittaPada(pat, spec.pattern, idx + 1, spec.nameEn),
      );
      const matchedCount = vals.filter((v) => v.matched).length;
      const totalMismatches = vals.reduce((acc, v) => acc + v.mismatchPositions.length, 0);
      const lenMatches = linePatterns.filter((p) => p.length === spec.syllableCount).length;
      const score = matchedCount * 100 + lenMatches * 10 - totalMismatches;
      if (lenMatches > 0 && score > bestScore) {
        bestScore = score;
        bestSpec = spec;
        bestValidations = vals;
      }
    }

    // Check classical Upajāti (11-syllable verse mixing Indravajrā & Upendravajrā pādas)
    const indraSpec = SAMAVRITTA_SPECS.find((s) => s.id === 'indravajra')!;
    const upendraSpec = SAMAVRITTA_SPECS.find((s) => s.id === 'upendravajra')!;
    if (linePatterns.length >= 2 && linePatterns.some((p) => p.length === 11)) {
      const upajatiVals = linePatterns.map((pat, idx) => {
        const asIndra = matchSamavrittaPada(pat, indraSpec.pattern, idx + 1, 'Indravajrā');
        if (asIndra.matched) return { val: asIndra, kind: 'indra' as const };
        const asUpendra = matchSamavrittaPada(pat, upendraSpec.pattern, idx + 1, 'Upendravajrā');
        if (asUpendra.matched) return { val: asUpendra, kind: 'upendra' as const };
        return {
          val: asIndra.mismatchPositions.length <= asUpendra.mismatchPositions.length ? asIndra : asUpendra,
          kind: 'miss' as const,
        };
      });
      const hasIndra = upajatiVals.some((x) => x.kind === 'indra');
      const hasUpendra = upajatiVals.some((x) => x.kind === 'upendra');
      if (hasIndra && hasUpendra) {
        identifiedMeter = 'Upajāti (Triṣṭubh family)';
        identifiedMeterHi = 'उपजाति (त्रिष्टुभ् वर्ग)';
        lakshanaSutra = 'अनन्तरोदीरितलक्ष्मभाजौ पादौ यदीयावुपजातयस्ताः';
        yatiNoteEn = '11 syllables per pāda mixing verified Indravajrā and Upendravajrā pādas.';
        yatiNoteHi = 'इन्द्रवज्रा और उपेन्द्रवज्रा पादों का मिश्रित ११-अक्षरी छन्द।';
        padaValidations = upajatiVals.map((x) => x.val);
        validationStatus = padaValidations.every((v) => v.matched) ? 'verified' : 'partial';
        bestSpec = null;
      }
    }

    if (bestSpec && validationStatus === 'unclassified') {
      identifiedMeter = bestSpec.nameEn;
      identifiedMeterHi = bestSpec.nameHi;
      lakshanaSutra = bestSpec.lakshanaSutra;
      yatiNoteEn = bestSpec.yatiNoteEn;
      yatiNoteHi = bestSpec.yatiNoteHi;
      padaValidations = bestValidations;
      const allMatched = bestValidations.every((v) => v.matched);
      const anyMatched = bestValidations.some((v) => v.matched);
      validationStatus = allMatched ? 'verified' : anyMatched ? 'partial' : 'partial';
    }
  }

  const totalPadaCount = padaValidations.length || linePatterns.length;
  const matchedPadaCount = padaValidations.filter((v) => v.matched).length;

  const validationSummaryEn =
    validationStatus === 'verified'
      ? `All ${matchedPadaCount}/${totalPadaCount} pādas verified against canonical ${identifiedMeter} rules.`
      : validationStatus === 'partial'
        ? `${matchedPadaCount}/${totalPadaCount} pādas match ${identifiedMeter}; check highlighted syllables or pāda lengths.`
        : `No exact classical vṛtta matched (${syllablesPerPada.join(' / ')} syllables scanned).`;

  const validationSummaryHi =
    validationStatus === 'verified'
      ? `समस्त ${matchedPadaCount}/${totalPadaCount} पाद ${identifiedMeterHi} के शास्त्रीय लक्षण पर पूर्णतः शुद्ध हैं।`
      : validationStatus === 'partial'
        ? `${totalPadaCount} में से ${matchedPadaCount} पाद ${identifiedMeterHi} के अनुरूप हैं; अन्य पादों के अक्षर जाँचें।`
        : `प्रदत्त पङ्क्तियाँ (${syllablesPerPada.join(' / ')} अक्षर) किसी मानक समवृत्त से पूर्णतः मेल नहीं खातीं।`;

  return {
    padas,
    patternString: firstPattern,
    ganas,
    syllablesPerPada,
    identifiedMeter,
    identifiedMeterHi,
    lakshanaSutra,
    yatiNoteEn,
    yatiNoteHi,
    validationStatus,
    matchedPadaCount,
    totalPadaCount,
    padaValidations,
    validationSummaryEn,
    validationSummaryHi,
  };
}

export function validateAnvaya(expectedWords: string[], userWords: string[]): AnvayaValidation {
  const totalPositions = expectedWords.length;
  let matchedPositions = 0;
  for (let i = 0; i < Math.min(expectedWords.length, userWords.length); i++) {
    if (expectedWords[i].trim() === userWords[i].trim()) {
      matchedPositions += 1;
    }
  }
  const valid = matchedPositions === totalPositions && userWords.length === totalPositions;
  return {
    valid,
    matchedPositions,
    totalPositions,
    feedbackEn: valid
      ? 'Anvaya prose order verified: qualifiers precede their nouns, Kartā precedes Karma, and the finite Kriyā anchors the clause.'
      : `${matchedPositions} of ${totalPositions} positions aligned. Place Viśeṣaṇa before Kartā, then Karma/Adhikaraṇa, ending with Kriyā.`,
    feedbackHi: valid
      ? 'श्लोकान्वय पूर्णतः शुद्ध है: विशेषण → कर्ता → कर्म/अधिकरण → क्रिया का क्रम उचित है।'
      : `${totalPositions} में से ${matchedPositions} पद सही स्थान पर हैं। विशेषण को कर्ता से पूर्व तथा क्रियापद को अन्वय के अन्त में रखें।`,
  };
}

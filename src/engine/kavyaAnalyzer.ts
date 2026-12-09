import { devanagariToSlp1, slp1ToDevanagari } from './transliterate';

export interface SyllableWeight {
  syllableDeva: string;
  weight: 'L' | 'G';
  symbol: 'U' | '—';
  reasonEn: string;
  reasonHi: string;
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
    for (let vPos = 0; vPos < vowelIndices.length; vPos++) {
      const vIdx = vowelIndices[vPos];
      const start = vPos === 0 ? 0 : vowelIndices[vPos - 1] + 1;
      const nextVIdx = vPos + 1 < vowelIndices.length ? vowelIndices[vPos + 1] : slp.length;
      const vowel = slp[vIdx];
      const between = slp.slice(vIdx + 1, nextVIdx);

      const hasAnusvaraOrVisarga = between.some((c) => c === 'M' || c === 'H');
      const consonantCluster = between.filter((c) => !SLP_VOWELS.has(c) && c !== 'M' && c !== 'H').length;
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

      const endSlice = isPadaFinal ? slp.length : vIdx + 1;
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

  const firstPattern = padas[0]?.map((s) => s.weight).join('') ?? '';
  const ganas: Array<{ code: string; nameSa: string; pattern: string }> = [];
  for (let i = 0; i + 3 <= firstPattern.length; i += 3) {
    const trip = firstPattern.slice(i, i + 3);
    const g = GANA_MAP[trip];
    if (g) {
      ganas.push({ code: g.code, nameSa: g.nameSa, pattern: trip.replaceAll('L', 'U').replaceAll('G', '—') });
    }
  }

  const count = syllablesPerPada[0] ?? 0;
  let identifiedMeter = 'Vṛtta / Mixed Chandas';
  let identifiedMeterHi = 'अन्य वृत्त / छन्द';
  let lakshanaSutra = 'लघु-गुरु गणनानुसारं छन्दःपरीक्षणम्';
  let yatiNoteEn = 'Observe natural pāda caesura (yati) at quarter-verse boundaries.';
  let yatiNoteHi = 'पाद के अन्त में स्वाभाविक यति (विराम) का पालन करें।';

  if (count === 8 || count === 16) {
    identifiedMeter = 'Anuṣṭup (Śloka)';
    identifiedMeterHi = 'अनुष्टुप् (श्लोक)';
    lakshanaSutra = 'पञ्चमं लघु सर्वत्र सप्तमं द्विचतुर्थयोः । गुरु षष्ठं च पादानां शेषेष्वनियमो मतः ॥';
    yatiNoteEn = '8 syllables per pāda (32 per verse); 5th syllable light, 6th heavy.';
    yatiNoteHi = 'प्रत्येक पाद में ८ अक्षर; ५वाँ अक्षर लघु तथा ६ठा अक्षर गुरु होता है।';
  } else if (count === 11) {
    if (firstPattern.startsWith('GGLGGL')) {
      identifiedMeter = 'Indravajrā';
      identifiedMeterHi = 'इन्द्रवज्रा';
      lakshanaSutra = 'स्यादिन्द्रवज्रा यदि तौ जगौ गः';
      yatiNoteEn = '11 syllables per pāda: ta · ta · ja · guru · guru.';
      yatiNoteHi = 'प्रतिपाद ११ अक्षर: तगण, तगण, जगण और दो गुरु।';
    } else if (firstPattern.startsWith('LGLGGL')) {
      identifiedMeter = 'Upendravajrā';
      identifiedMeterHi = 'उपेन्द्रवज्रा';
      lakshanaSutra = 'उपेन्द्रवज्रा जतजास्ततो गौ';
      yatiNoteEn = '11 syllables per pāda: ja · ta · ja · guru · guru.';
      yatiNoteHi = 'प्रतिपाद ११ अक्षर: जगण, तगण, जगण और दो गुरु।';
    } else {
      identifiedMeter = 'Upajāti (Triṣṭubh family)';
      identifiedMeterHi = 'उपजाति (त्रिष्टुभ् वर्ग)';
      lakshanaSutra = 'अनन्तरोदीरितलक्ष्मभाजौ पादौ यदीयावुपजातयस्ताः';
      yatiNoteEn = '11 syllables per pāda mixing Indravajrā and Upendravajrā pādas.';
      yatiNoteHi = 'इन्द्रवज्रा और उपेन्द्रवज्रा पादों का मिश्रित ११-अक्षरी छन्द।';
    }
  } else if (count === 14) {
    identifiedMeter = 'Vasantatilakā';
    identifiedMeterHi = 'वसन्ततिलका';
    lakshanaSutra = 'उक्ता वसन्ततिलका तभजा जगौ गः';
    yatiNoteEn = '14 syllables per pāda: ta · bha · ja · ja · guru · guru (yati at 8 + 6).';
    yatiNoteHi = 'प्रतिपाद १४ अक्षर: तगण, भगण, जगण, जगण और दो गुरु।';
  } else if (count === 15) {
    identifiedMeter = 'Mālinī';
    identifiedMeterHi = 'मालिनी';
    lakshanaSutra = 'ननमयययुतेयं मालिनी भोगिलोकैः';
    yatiNoteEn = '15 syllables per pāda: na · na · ma · ya · ya (yati at 8 + 7).';
    yatiNoteHi = 'प्रतिपाद १५ अक्षर: नगण, नगण, मगण, यगण, यगण (८ और ७ पर यति)।';
  } else if (count === 17) {
    identifiedMeter = 'Śikhariṇī';
    identifiedMeterHi = 'शिखरिणी';
    lakshanaSutra = 'रसै रुद्रैश्छिन्ना यमनसभला गः शिखरिणी';
    yatiNoteEn = '17 syllables per pāda: ya · ma · na · sa · bha · laghu · guru (yati at 6 + 11).';
    yatiNoteHi = 'प्रतिपाद १७ अक्षर: य, म, न, स, भ, लघु, गुरु (६ और ११ पर यति)।';
  } else if (count === 19) {
    identifiedMeter = 'Śārdūlavikrīḍita';
    identifiedMeterHi = 'शार्दूलविक्रीडितम्';
    lakshanaSutra = 'सूर्याश्वैर्यदि मः सजौ सततगाः शार्दूलविक्रीडितम्';
    yatiNoteEn = '19 syllables per pāda: ma · sa · ja · sa · ta · ta · guru (yati at 12 + 7).';
    yatiNoteHi = 'प्रतिपाद १९ अक्षर: म, स, ज, स, त, त, गुरु (१२ और ७ पर यति)।';
  }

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

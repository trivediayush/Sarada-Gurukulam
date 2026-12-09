import { devanagariToSlp1, slp1ToDevanagari, slp1ToIast } from './transliterate';

export interface SandhiResult {
  joinedDeva: string;
  joinedIast: string;
  joinedSlp1: string;
  sandhiType: string;
  sutraId: string;
  sutraDeva: string;
  ruleEn: string;
  ruleHi: string;
}

export interface SandhiSplitCandidate {
  firstDeva: string;
  secondDeva: string;
  sandhiType: string;
  sutraId: string;
  sutraDeva: string;
  explanationEn: string;
  explanationHi: string;
}

export interface SubantaRow {
  vibhakti: number;
  nameSa: string;
  roleEn: string;
  roleHi: string;
  ekavacana: string;
  dvivacana: string;
  bahuvacana: string;
}

export interface TinantaRow {
  purushaSa: string;
  purushaEn: string;
  purushaHi: string;
  ekavacana: string;
  dvivacana: string;
  bahuvacana: string;
}

export interface SamasaEntry {
  compound: string;
  iast: string;
  vigraha: string;
  samasaType: string;
  sutraId: string;
  sutraDeva: string;
  meaningEn: string;
  meaningHi: string;
}

const VOWELS = new Set(['a', 'A', 'i', 'I', 'u', 'U', 'f', 'F', 'x', 'X', 'e', 'E', 'o', 'O']);
const VOICED_CONSONANTS = new Set([
  'g', 'G', 'N', 'j', 'J', 'Y', 'q', 'Q', 'R', 'd', 'D', 'n', 'b', 'B', 'm', 'y', 'r', 'l', 'v', 'h',
]);

export function applySandhi(firstDeva: string, secondDeva: string): SandhiResult {
  const s1 = devanagariToSlp1(firstDeva.trim());
  const s2 = devanagariToSlp1(secondDeva.trim());

  if (!s1 || !s2) {
    const joinedSlp1 = `${s1}${s2}`;
    return {
      joinedDeva: slp1ToDevanagari(joinedSlp1),
      joinedIast: slp1ToIast(joinedSlp1),
      joinedSlp1,
      sandhiType: 'Saṃyoga',
      sutraId: '1.1.7',
      sutraDeva: 'हलोऽनन्तराः संयोगः',
      ruleEn: 'Provide both pūrva-pada and para-pada to compute junction.',
      ruleHi: 'सन्धि-प्रक्रिया हेतु पूर्वपद और उत्तरपद दोनों प्रविष्ट करें।',
    };
  }

  const last = s1[s1.length - 1];
  const first = s2[0];
  const prefix = s1.slice(0, -1);
  const suffix = s2.slice(1);

  // 1. Savarṇa-dīrgha (6.1.101)
  const dirghaMap: Record<string, string> = {
    aa: 'A', aA: 'A', Aa: 'A', AA: 'A',
    ii: 'I', iI: 'I', Ii: 'I', II: 'I',
    uu: 'U', uU: 'U', Uu: 'U', UU: 'U',
    ff: 'F', fF: 'F', Ff: 'F', FF: 'F',
  };
  if (dirghaMap[last + first]) {
    const joinedSlp1 = `${prefix}${dirghaMap[last + first]}${suffix}`;
    return {
      joinedDeva: slp1ToDevanagari(joinedSlp1),
      joinedIast: slp1ToIast(joinedSlp1),
      joinedSlp1,
      sandhiType: 'Ac-Sandhi · Savarṇa-dīrgha',
      sutraId: '6.1.101',
      sutraDeva: 'अकः सवर्णे दीर्घः',
      ruleEn: 'Two homogeneous (savarṇa) simple vowels coalesce into a single long vowel (dīrgha).',
      ruleHi: 'अक् (अ, इ, उ, ऋ) के परे सवर्ण अच् होने पर पूर्व और पर के स्थान पर दीर्घ एकादेश होता है।',
    };
  }

  // 2. Guṇa (6.1.87) & Vṛddhi (6.1.88)
  if (last === 'a' || last === 'A') {
    const gunaMap: Record<string, string> = { i: 'e', I: 'e', u: 'o', U: 'o', f: 'ar', F: 'ar', x: 'al' };
    if (gunaMap[first]) {
      const joinedSlp1 = `${prefix}${gunaMap[first]}${suffix}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Ac-Sandhi · Guṇa',
        sutraId: '6.1.87',
        sutraDeva: 'आद्गुणः',
        ruleEn: 'अ/आ followed by इ/उ/ऋ/ऌ merges into the single Guṇa substitute ए/ओ/अर्/अल्.',
        ruleHi: 'अ/आ के परे इ/उ/ऋ/ऌ होने पर पूर्व-पर के स्थान पर गुण एकादेश (ए/ओ/अर्/अल्) होता है।',
      };
    }

    const vriddhiMap: Record<string, string> = { e: 'E', E: 'E', o: 'O', O: 'O' };
    if (vriddhiMap[first]) {
      const joinedSlp1 = `${prefix}${vriddhiMap[first]}${suffix}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Ac-Sandhi · Vṛddhi',
        sutraId: '6.1.88',
        sutraDeva: 'वृद्धिरेचि',
        ruleEn: 'अ/आ followed by एच् (ए, ओ, ऐ, औ) merges into Vṛddhi (ऐ, औ).',
        ruleHi: 'अ/आ के परे एच् (ए, ओ, ऐ, औ) होने पर वृद्धि एकादेश (ऐ, औ) होता है।',
      };
    }
  }

  // 3. Yaṇ-Sandhi (6.1.77) & Ayādi-Sandhi (6.1.78)
  if (VOWELS.has(first)) {
    const yanMap: Record<string, string> = { i: 'y', I: 'y', u: 'v', U: 'v', f: 'r', F: 'r', x: 'l' };
    if (yanMap[last]) {
      const joinedSlp1 = `${prefix}${yanMap[last]}${s2}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Ac-Sandhi · Yaṇ',
        sutraId: '6.1.77',
        sutraDeva: 'इको यणचि',
        ruleEn: 'इक् (इ, उ, ऋ, ऌ) before a dissimilar vowel is replaced by यण् (य्, व्, र्, ल्).',
        ruleHi: 'असवर्ण अच् परे रहने पर इक् (इ, उ, ऋ, ऌ) के स्थान पर क्रमशः यण् (य्, व्, र्, ल्) आदेश होता है।',
      };
    }

    const ayadiMap: Record<string, string> = { e: 'ay', o: 'av', E: 'Ay', O: 'Av' };
    if (ayadiMap[last]) {
      const joinedSlp1 = `${prefix}${ayadiMap[last]}${s2}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Ac-Sandhi · Ayādi',
        sutraId: '6.1.78',
        sutraDeva: 'एचोऽयवायावः',
        ruleEn: 'एच् (ए, ओ, ऐ, औ) before any vowel transforms into अय्, अव्, आय्, आव् respectively.',
        ruleHi: 'अच् परे रहने पर एच् (ए, ओ, ऐ, औ) के स्थान पर क्रमशः अय्, अव्, आय्, आव् आदेश होते हैं।',
      };
    }
  }

  // 4. Visarga-Sandhi
  if (last === 'H') {
    const prev = prefix[prefix.length - 1];
    if (prev === 'a' && first === 'a') {
      const joinedSlp1 = `${prefix.slice(0, -1)}o'${suffix}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Visarga-Sandhi · Utva + Pūrvarūpa',
        sutraId: '6.1.113 / 6.1.109',
        sutraDeva: 'अतो रोरप्लुतादप्लुते / एङः पदान्तादति',
        ruleEn: '-अः followed by short अ becomes -ओ followed by अवग्रह (ऽ).',
        ruleHi: 'ह्रस्व अ से पूर्वस्थ विसर्ग का उ → गुण (ओ) तथा परवर्ती अ का पूर्वरूप अवग्रह (ऽ) होता है।',
      };
    }
    if (prev === 'a' && VOICED_CONSONANTS.has(first)) {
      const joinedSlp1 = `${prefix.slice(0, -1)}o ${s2}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Visarga-Sandhi · Utva (Haśi ca)',
        sutraId: '6.1.114',
        sutraDeva: 'हशि च',
        ruleEn: '-अः before a voiced consonant (हश्) turns into -ओ.',
        ruleHi: 'हश् (घोष व्यञ्जन) परे रहने पर अकारान्त विसर्ग का उ तथा गुण होकर "ओ" हो जाता है।',
      };
    }
    if (first === 'c' || first === 'C') {
      const joinedSlp1 = `${prefix}S${s2}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Visarga-Sandhi · Ścutva',
        sutraId: '8.3.34 / 8.4.40',
        sutraDeva: 'विसर्जनीयस्य सः / स्तोः श्चुना श्चुः',
        ruleEn: 'Visarga before palatal च्/छ् becomes स्, which assimilates to तालव्य श्.',
        ruleHi: 'च्/छ् परे रहने पर विसर्ग का स् तथा श्चुत्व से तालव्य श् हो जाता है।',
      };
    }
    if (first === 't' || first === 'T') {
      const joinedSlp1 = `${prefix}s${s2}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Visarga-Sandhi · Satva',
        sutraId: '8.3.34',
        sutraDeva: 'विसर्जनीयस्य सः',
        ruleEn: 'Visarga before dental त्/थ् becomes dental स्.',
        ruleHi: 'त्/थ् परे रहने पर विसर्ग के स्थान पर दन्त्य स् आदेश होता है।',
      };
    }
  }

  // 5. Hal-Sandhi: Ścutva (8.4.40), Jaśtva (8.2.39), Anusvāra (8.3.23)
  if (last === 't' && (first === 'c' || first === 'C')) {
    const joinedSlp1 = `${prefix}c${s2}`;
    return {
      joinedDeva: slp1ToDevanagari(joinedSlp1),
      joinedIast: slp1ToIast(joinedSlp1),
      joinedSlp1,
      sandhiType: 'Hal-Sandhi · Ścutva',
      sutraId: '8.4.40',
      sutraDeva: 'स्तोः श्चुना श्चुः',
      ruleEn: 'Dental त् assimilates to palatal च् when followed by च्/छ्.',
      ruleHi: 'चवर्ग के योग में तवर्ग (त्) का तालव्य चवर्ग (च्) में परिवर्तन (श्चुत्व) होता है।',
    };
  }

  if (VOWELS.has(first) || VOICED_CONSONANTS.has(first)) {
    const jashMap: Record<string, string> = { k: 'g', c: 'j', w: 'q', t: 'd', p: 'b' };
    if (jashMap[last]) {
      const joinedSlp1 = `${prefix}${jashMap[last]}${s2}`;
      return {
        joinedDeva: slp1ToDevanagari(joinedSlp1),
        joinedIast: slp1ToIast(joinedSlp1),
        joinedSlp1,
        sandhiType: 'Hal-Sandhi · Jaśtva',
        sutraId: '8.2.39',
        sutraDeva: 'झलां जशोऽन्ते',
        ruleEn: 'Word-final voiceless stop (झल्) becomes the voiced 3rd consonant of its class (जश्) before vowels or voiced sounds.',
        ruleHi: 'पदान्त झल् के स्थान पर अपने वर्ग का तृतीय घोष वर्ण (जश् — ग्/ज्/ड्/द्/ब्) आदेश होता है।',
      };
    }
  }

  if (last === 'm' && !VOWELS.has(first)) {
    const joinedSlp1 = `${prefix}M ${s2}`;
    return {
      joinedDeva: slp1ToDevanagari(joinedSlp1),
      joinedIast: slp1ToIast(joinedSlp1),
      joinedSlp1,
      sandhiType: 'Hal-Sandhi · Anusvāra',
      sutraId: '8.3.23',
      sutraDeva: 'मोऽनुस्वारः',
      ruleEn: 'Word-final म् before a consonant becomes अनुस्वार (ं).',
      ruleHi: 'व्यञ्जन परे रहने पर पदान्त म् के स्थान पर अनुस्वार (ं) आदेश होता है।',
    };
  }

  const joinedSlp1 = `${s1}${s2}`;
  return {
    joinedDeva: slp1ToDevanagari(joinedSlp1),
    joinedIast: slp1ToIast(joinedSlp1),
    joinedSlp1,
    sandhiType: 'Saṃhitā',
    sutraId: '1.4.109',
    sutraDeva: 'परः सन्निकर्षः संहिता',
    ruleEn: 'Direct phonological adjacency without morphophonemic alteration.',
    ruleHi: 'वर्णों की अत्यन्त सन्निधि (संहिता) बिना किसी अन्य विकार के।',
  };
}

const KNOWN_SPLITS: Record<string, SandhiSplitCandidate> = {
  'देवेन्द्रः': {
    firstDeva: 'देव',
    secondDeva: 'इन्द्रः',
    sandhiType: 'Guṇa-Sandhi',
    sutraId: '6.1.87',
    sutraDeva: 'आद्गुणः',
    explanationEn: 'अ + इ → ए (Guṇa coalescence)',
    explanationHi: 'अ + इ → ए (गुण एकादेश)',
  },
  'विद्यालयः': {
    firstDeva: 'विद्या',
    secondDeva: 'आलयः',
    sandhiType: 'Savarṇa-dīrgha',
    sutraId: '6.1.101',
    sutraDeva: 'अकः सवर्णे दीर्घः',
    explanationEn: 'आ + आ → आ (Long vowel coalescence)',
    explanationHi: 'आ + आ → आ (सवर्ण दीर्घ एकादेश)',
  },
  'इत्यादि': {
    firstDeva: 'इति',
    secondDeva: 'आदि',
    sandhiType: 'Yaṇ-Sandhi',
    sutraId: '6.1.77',
    sutraDeva: 'इको यणचि',
    explanationEn: 'इ before dissimilar आ → य्',
    explanationHi: 'असवर्ण स्वर आ के परे इ का य् आदेश',
  },
  'सदैव': {
    firstDeva: 'सदा',
    secondDeva: 'एव',
    sandhiType: 'Vṛddhi-Sandhi',
    sutraId: '6.1.88',
    sutraDeva: 'वृद्धिरेचि',
    explanationEn: 'आ + ए → ऐ (Vṛddhi substitute)',
    explanationHi: 'आ + ए → ऐ (वृद्धि एकादेश)',
  },
  'वागीशः': {
    firstDeva: 'वाक्',
    secondDeva: 'ईशः',
    sandhiType: 'Jaśtva-Sandhi',
    sutraId: '8.2.39',
    sutraDeva: 'झलां जशोऽन्ते',
    explanationEn: 'Final क् before vowel ई → voiced ग्',
    explanationHi: 'पदान्त क् का जश्त्व नियम से ग् आदेश',
  },
  'रामोऽपि': {
    firstDeva: 'रामः',
    secondDeva: 'अपि',
    sandhiType: 'Visarga Utva + Pūrvarūpa',
    sutraId: '6.1.113 / 6.1.109',
    sutraDeva: 'अतो रोरप्लुतादप्लुते',
    explanationEn: 'रामः + अपि → रामो + अपि → रामोऽपि',
    explanationHi: 'विसर्ग का उत्व-गुण (ओ) तथा अ का पूर्वरूप अवग्रह (ऽ)',
  },
  'सच्चित्': {
    firstDeva: 'सत्',
    secondDeva: 'चित्',
    sandhiType: 'Ścutva-Sandhi',
    sutraId: '8.4.40',
    sutraDeva: 'स्तोः श्चुना श्चुः',
    explanationEn: 'Dental त् assimilates to palatal च् before च्',
    explanationHi: 'च् के योग में त् का श्चुत्व नियम से च् आदेश',
  },
  'स्वागतम्': {
    firstDeva: 'सु',
    secondDeva: 'आगतम्',
    sandhiType: 'Yaṇ-Sandhi',
    sutraId: '6.1.77',
    sutraDeva: 'इको यणचि',
    explanationEn: 'उ before आ → व् (सु + आगतम् → स्वागतम्)',
    explanationHi: 'आ परे रहने पर उ के स्थान पर व् (यण्) आदेश',
  },
};

export function splitSandhi(joinedDeva: string): SandhiSplitCandidate[] {
  const clean = joinedDeva.trim();
  if (KNOWN_SPLITS[clean]) {
    return [KNOWN_SPLITS[clean]];
  }

  const slp = devanagariToSlp1(clean);
  const candidates: SandhiSplitCandidate[] = [];

  if (slp.includes("o'")) {
    const idx = slp.indexOf("o'");
    candidates.push({
      firstDeva: slp1ToDevanagari(`${slp.slice(0, idx)}aH`),
      secondDeva: slp1ToDevanagari(`a${slp.slice(idx + 2)}`),
      sandhiType: 'Visarga Utva + Pūrvarūpa',
      sutraId: '6.1.113 / 6.1.109',
      sutraDeva: 'अतो रोरप्लुतादप्लुते',
      explanationEn: 'Reconstructed -अः + अ- from -ओऽ- junction.',
      explanationHi: '-ओऽ- सन्धि से -अः + अ- का पदच्छेद।',
    });
  }

  for (let i = 2; i < slp.length - 1; i++) {
    const ch = slp[i];
    if (ch === 'e') {
      candidates.push({
        firstDeva: slp1ToDevanagari(`${slp.slice(0, i)}a`),
        secondDeva: slp1ToDevanagari(`i${slp.slice(i + 1)}`),
        sandhiType: 'Guṇa-Sandhi (candidate)',
        sutraId: '6.1.87',
        sutraDeva: 'आद्गुणः',
        explanationEn: 'Possible Guṇa split: -अ + इ- → ए',
        explanationHi: 'सम्भावित गुण-विच्छेद: -अ + इ- → ए',
      });
    } else if (ch === 'o' && slp[i + 1] !== "'") {
      candidates.push({
        firstDeva: slp1ToDevanagari(`${slp.slice(0, i)}a`),
        secondDeva: slp1ToDevanagari(`u${slp.slice(i + 1)}`),
        sandhiType: 'Guṇa-Sandhi (candidate)',
        sutraId: '6.1.87',
        sutraDeva: 'आद्गुणः',
        explanationEn: 'Possible Guṇa split: -अ + उ- → ओ',
        explanationHi: 'सम्भावित गुण-विच्छेद: -अ + उ- → ओ',
      });
    } else if (ch === 'E') {
      candidates.push({
        firstDeva: slp1ToDevanagari(`${slp.slice(0, i)}A`),
        secondDeva: slp1ToDevanagari(`e${slp.slice(i + 1)}`),
        sandhiType: 'Vṛddhi-Sandhi (candidate)',
        sutraId: '6.1.88',
        sutraDeva: 'वृद्धिरेचि',
        explanationEn: 'Possible Vṛddhi split: -आ + ए- → ऐ',
        explanationHi: 'सम्भावित वृद्धि-विच्छेद: -आ + ए- → ऐ',
      });
    } else if (ch === 'A' && i >= 2) {
      candidates.push({
        firstDeva: slp1ToDevanagari(`${slp.slice(0, i)}a`),
        secondDeva: slp1ToDevanagari(`A${slp.slice(i + 1)}`),
        sandhiType: 'Savarṇa-dīrgha (candidate)',
        sutraId: '6.1.101',
        sutraDeva: 'अकः सवर्णे दीर्घः',
        explanationEn: 'Possible Savarṇa-dīrgha split: -अ/आ + अ/आ- → आ',
        explanationHi: 'सम्भावित दीर्घ-विच्छेद: -अ/आ + अ/आ- → आ',
      });
    }
  }

  return candidates.slice(0, 4);
}

export type SubantaParadigm =
  | 'masculine_a'
  | 'feminine_aa'
  | 'neuter_a'
  | 'masculine_i'
  | 'masculine_u'
  | 'halanta_an'
  | 'halanta_at'
  | 'halanta_as'
  | 'halanta_c';

export function declineSubanta(stemDeva: string, paradigm: SubantaParadigm): SubantaRow[] {
  const slp = devanagariToSlp1(stemDeva.trim());
  let base = slp.replace(/[aAiIuU]$/, '');
  if (paradigm === 'halanta_an') base = slp.replace(/an$/, '');
  else if (paradigm === 'halanta_at') base = slp.replace(/at$/, '');
  else if (paradigm === 'halanta_as') base = slp.replace(/as$/, '');
  else if (paradigm === 'halanta_c') base = slp.replace(/c$/, '');

  const meta: ReadonlyArray<readonly [number, string, string, string]> = [
    [1, 'प्रथमा', 'Nominative (Subject / Kartā)', 'कर्ता (प्रथमा)'],
    [2, 'द्वितीया', 'Accusative (Direct Object / Karma)', 'कर्म (द्वितीया)'],
    [3, 'तृतीया', 'Instrumental (Means / Karaṇa)', 'करण (तृतीया)'],
    [4, 'चतुर्थी', 'Dative (Recipient / Sampradāna)', 'सम्प्रदान (चतुर्थी)'],
    [5, 'पञ्चमी', 'Ablative (Separation / Apādāna)', 'अपादान (पञ्चमी)'],
    [6, 'षष्ठी', 'Genitive (Relation / Sambandha)', 'सम्बन्ध (षष्ठी)'],
    [7, 'सप्तमी', 'Locative (Locus / Adhikaraṇa)', 'अधिकरण (सप्तमी)'],
    [8, 'सम्बोधनम्', 'Vocative (Direct Address)', 'सम्बोधन'],
  ];

  const tables: Record<SubantaParadigm, ReadonlyArray<readonly [string, string, string]>> = {
    masculine_a: [
      ['aH', 'O', 'AH'], ['am', 'O', 'An'], ['ena', 'AByAm', 'EH'], ['Aya', 'AByAm', 'eByaH'],
      ['At', 'AByAm', 'eByaH'], ['asya', 'ayoH', 'AnAm'], ['e', 'ayoH', 'ezu'], ['a', 'O', 'AH'],
    ],
    feminine_aa: [
      ['A', 'e', 'AH'], ['Am', 'e', 'AH'], ['ayA', 'AByAm', 'ABiH'], ['AyE', 'AByAm', 'AByaH'],
      ['AyAH', 'AByAm', 'AByaH'], ['AyAH', 'ayoH', 'AnAm'], ['AyAm', 'ayoH', 'Asu'], ['e', 'e', 'AH'],
    ],
    neuter_a: [
      ['am', 'e', 'Ani'], ['am', 'e', 'Ani'], ['ena', 'AByAm', 'EH'], ['Aya', 'AByAm', 'eByaH'],
      ['At', 'AByAm', 'eByaH'], ['asya', 'ayoH', 'AnAm'], ['e', 'ayoH', 'ezu'], ['a', 'e', 'Ani'],
    ],
    masculine_i: [
      ['iH', 'I', 'ayaH'], ['im', 'I', 'In'], ['inA', 'iByAm', 'iBiH'], ['aye', 'iByAm', 'iByaH'],
      ['eH', 'iByAm', 'iByaH'], ['eH', 'yoH', 'InAm'], ['O', 'yoH', 'izu'], ['e', 'I', 'ayaH'],
    ],
    masculine_u: [
      ['uH', 'U', 'avaH'], ['um', 'U', 'Un'], ['unA', 'uByAm', 'uBiH'], ['ave', 'uByAm', 'uByaH'],
      ['oH', 'uByAm', 'uByaH'], ['oH', 'voH', 'UnAm'], ['O', 'voH', 'uzu'], ['o', 'U', 'avaH'],
    ],
    halanta_an: [
      ['A', 'AnO', 'AnaH'], ['Anam', 'AnO', 'YaH'], ['YA', 'aByAm', 'aBiH'], ['Ye', 'aByAm', 'aByaH'],
      ['YaH', 'aByAm', 'aByaH'], ['YaH', 'YoH', 'YAm'], ['Yi', 'YoH', 'asu'], ['an', 'AnO', 'AnaH'],
    ],
    halanta_at: [
      ['An', 'antO', 'antaH'], ['antam', 'antO', 'ataH'], ['atA', 'adByAm', 'adBiH'], ['ate', 'adByAm', 'adByaH'],
      ['ataH', 'adByAm', 'adByaH'], ['ataH', 'atoH', 'atAm'], ['ati', 'atoH', 'atsu'], ['an', 'antO', 'antaH'],
    ],
    halanta_as: [
      ['aH', 'asI', 'AMsi'], ['aH', 'asI', 'AMsi'], ['asA', 'oByAm', 'oBiH'], ['ase', 'oByAm', 'oByaH'],
      ['asaH', 'oByAm', 'oByaH'], ['asaH', 'asoH', 'asAm'], ['asi', 'asoH', 'aHsu'], ['aH', 'asI', 'AMsi'],
    ],
    halanta_c: [
      ['k', 'cO', 'caH'], ['cam', 'cO', 'caH'], ['cA', 'gByAm', 'gBiH'], ['ce', 'gByAm', 'gByaH'],
      ['caH', 'gByAm', 'gByaH'], ['caH', 'coH', 'cAm'], ['ci', 'coH', 'kzu'], ['k', 'cO', 'caH'],
    ],
  };

  return meta.map(([vibhakti, nameSa, roleEn, roleHi], idx) => {
    const [e1, e2, e3] = tables[paradigm][idx];
    return {
      vibhakti,
      nameSa,
      roleEn,
      roleHi,
      ekavacana: slp1ToDevanagari(`${base}${e1}`),
      dvivacana: slp1ToDevanagari(`${base}${e2}`),
      bahuvacana: slp1ToDevanagari(`${base}${e3}`),
    };
  });
}

export function deriveNicCausative(rootDeva: string): {
  causativeDeva: string;
  causativeIast: string;
  sutraRef: string;
  noteEn: string;
  noteHi: string;
} {
  const slp = devanagariToSlp1(rootDeva.trim());
  const irregular: Record<string, string> = {
    paW: 'pAWay', paWa: 'pAWay',
    gam: 'gamay', gacCa: 'gamay',
    BU: 'BAvay', Bava: 'BAvay',
    kf: 'kAray', karo: 'kAray',
    liK: 'leKay', liKa: 'leKay',
    dfS: 'darSay', paS: 'darSay',
    Sru: 'SrAvay',
  };
  let stemSlp = irregular[slp];
  if (!stemSlp) {
    if (slp.length >= 2 && slp[slp.length - 2] === 'a') {
      stemSlp = `${slp.slice(0, -2)}A${slp[slp.length - 1]}ay`;
    } else {
      stemSlp = `${slp}ay`;
    }
  }
  const fullSlp = `${stemSlp}ati`;
  return {
    causativeDeva: slp1ToDevanagari(fullSlp),
    causativeIast: slp1ToIast(fullSlp),
    sutraRef: '3.1.26 हेतुमति च · 7.2.116 अत उपधायाः',
    noteEn: 'Causative (Ṇic) adds -अय- with penultimate vowel Vṛddhi / Guṇa.',
    noteHi: 'हेतुमति च (३.१.२६) से णिच् प्रत्यय तथा उपधा-वृद्धि होकर प्रेरक (णिजन्त) क्रिया बनती है।',
  };
}

export type LakaraKey = 'lat' | 'lrt' | 'lan' | 'lot' | 'vidhilin' | 'lit';
export type PadaKey = 'parasmaipada' | 'atmanepada';

export function conjugateTinanta(
  stemDeva: string,
  lakara: LakaraKey,
  pada: PadaKey,
): TinantaRow[] {
  const slp = devanagariToSlp1(stemDeva.trim());
  const base = slp.endsWith('a') ? slp.slice(0, -1) : slp;

  const pp: Record<LakaraKey, ReadonlyArray<readonly [string, string, string]>> = {
    lat: [
      [`${base}ati`, `${base}ataH`, `${base}anti`],
      [`${base}asi`, `${base}aTaH`, `${base}aTa`],
      [`${base}Ami`, `${base}AvaH`, `${base}AmaH`],
    ],
    lrt: [
      [`${base}izyati`, `${base}izyataH`, `${base}izyanti`],
      [`${base}izyasi`, `${base}izyaTaH`, `${base}izyaTa`],
      [`${base}izyAmi`, `${base}izyAvaH`, `${base}izyAmaH`],
    ],
    lan: [
      [`a${base}at`, `a${base}atAm`, `a${base}an`],
      [`a${base}aH`, `a${base}atam`, `a${base}ata`],
      [`a${base}am`, `a${base}Ava`, `a${base}Ama`],
    ],
    lot: [
      [`${base}atu`, `${base}atAm`, `${base}antu`],
      [`${base}a`, `${base}atam`, `${base}ata`],
      [`${base}Ani`, `${base}Ava`, `${base}Ama`],
    ],
    vidhilin: [
      [`${base}et`, `${base}etAm`, `${base}eyuH`],
      [`${base}eH`, `${base}etam`, `${base}eta`],
      [`${base}eyam`, `${base}eva`, `${base}ema`],
    ],
    lit: [
      [`baBUva`, `baBUvatuH`, `baBUvuH`],
      [`baBUviTa`, `baBUvaTuH`, `baBUva`],
      [`baBUva`, `baBUviva`, `baBUvima`],
    ],
  };

  const ap: Record<LakaraKey, ReadonlyArray<readonly [string, string, string]>> = {
    lat: [
      [`${base}ate`, `${base}ete`, `${base}ante`],
      [`${base}ase`, `${base}eTe`, `${base}aDve`],
      [`${base}e`, `${base}Avahe`, `${base}Amahe`],
    ],
    lrt: [
      [`${base}izyate`, `${base}izyete`, `${base}izyante`],
      [`${base}izyase`, `${base}izyeTe`, `${base}izyaDve`],
      [`${base}izye`, `${base}izyAvahe`, `${base}izyAmahe`],
    ],
    lan: [
      [`a${base}ata`, `a${base}etAm`, `a${base}anta`],
      [`a${base}aTAH`, `a${base}eTAm`, `a${base}aDvam`],
      [`a${base}e`, `a${base}Avahi`, `a${base}Amahi`],
    ],
    lot: [
      [`${base}atAm`, `${base}etAm`, `${base}antAm`],
      [`${base}asva`, `${base}eTAm`, `${base}aDvam`],
      [`${base}E`, `${base}AvahE`, `${base}AmahE`],
    ],
    vidhilin: [
      [`${base}eta`, `${base}eyAtAm`, `${base}eran`],
      [`${base}eTAH`, `${base}eyATAm`, `${base}eDvam`],
      [`${base}eya`, `${base}evahi`, `${base}emahi`],
    ],
    lit: [
      [`leBe`, `leBAte`, `leBire`],
      [`leBize`, `leBATe`, `leBiDve`],
      [`leBe`, `leBivahe`, `leBimahe`],
    ],
  };

  const rows = pada === 'parasmaipada' ? pp[lakara] : ap[lakara];
  const labels: ReadonlyArray<readonly [string, string, string]> = [
    ['प्रथमपुरुषः', '3rd Person (Prathama)', 'प्रथम पुरुष (सः / तौ / ते)'],
    ['मध्यमपुरुषः', '2nd Person (Madhyama)', 'मध्यम पुरुष (त्वम् / युवाम् / यूयम्)'],
    ['उत्तमपुरुषः', '1st Person (Uttama)', 'उत्तम पुरुष (अहम् / आवाम् / वयम्)'],
  ];

  return labels.map(([purushaSa, purushaEn, purushaHi], idx) => ({
    purushaSa,
    purushaEn,
    purushaHi,
    ekavacana: slp1ToDevanagari(rows[idx][0]),
    dvivacana: slp1ToDevanagari(rows[idx][1]),
    bahuvacana: slp1ToDevanagari(rows[idx][2]),
  }));
}

export const SAMASA_CATALOG: SamasaEntry[] = [
  {
    compound: 'यथाशक्ति',
    iast: 'yathāśakti',
    vigraha: 'शक्तिम् अनतिक्रम्य',
    samasaType: 'Avyayībhāva (अव्ययीभावः)',
    sutraId: '2.1.6',
    sutraDeva: 'अव्ययं विभक्तिसमीपसमृद्धि...',
    meaningEn: 'According to one’s capacity (not transgressing ability)',
    meaningHi: 'शक्ति के अनुसार (शक्ति का अतिक्रमण न करके)',
  },
  {
    compound: 'राजपुरुषः',
    iast: 'rājapuruṣaḥ',
    vigraha: 'राज्ञः पुरुषः',
    samasaType: 'Ṣaṣṭhī-Tatpuruṣa (षष्ठी-तत्पुरुषः)',
    sutraId: '2.2.8',
    sutraDeva: 'षष्ठी',
    meaningEn: 'The king’s officer / servant',
    meaningHi: 'राजा का पुरुष (राजसेवक)',
  },
  {
    compound: 'नीलोत्पलम्',
    iast: 'nīlotpalam',
    vigraha: 'नीलम् उत्पलम्',
    samasaType: 'Karmadhāraya (कर्मधारयः)',
    sutraId: '2.1.57',
    sutraDeva: 'विशेषणं विशेष्येण बहुलम्',
    meaningEn: 'A blue lotus (qualifier + qualified in same case)',
    meaningHi: 'नीला कमल (विशेषण-विशेष्य समानाधिकरण)',
  },
  {
    compound: 'त्रिभुवनम्',
    iast: 'tribhuvanam',
    vigraha: 'त्रयाणां भुवनानां समाहारः',
    samasaType: 'Samāhāra-Dvigu (समाहार-द्विगुः)',
    sutraId: '2.1.52',
    sutraDeva: 'संख्यापूर्वो द्विगुः',
    meaningEn: 'The aggregate of the three worlds',
    meaningHi: 'तीन लोकों का समाहार (समूह)',
  },
  {
    compound: 'पीताम्बरः',
    iast: 'pītāmbaraḥ',
    vigraha: 'पीतम् अम्बरं यस्य सः',
    samasaType: 'Bahuvrīhi (बहुव्रीहिः)',
    sutraId: '2.2.24',
    sutraDeva: 'अनेकमन्यपदार्थे',
    meaningEn: 'He whose garment is yellow (Viṣṇu — external referent)',
    meaningHi: 'पीला है वस्त्र जिसका वह (अन्यपदार्थ-प्रधान — श्रीविष्णु)',
  },
  {
    compound: 'रामलक्ष्मणौ',
    iast: 'rāmalakṣmaṇau',
    vigraha: 'रामश्च लक्ष्मणश्च',
    samasaType: 'Itaretara-Dvandva (इतरेतर-द्वन्द्वः)',
    sutraId: '2.2.29',
    sutraDeva: 'चार्थे द्वन्द्वः',
    meaningEn: 'Rāma and Lakṣmaṇa (both constituents equally primary)',
    meaningHi: 'राम और लक्ष्मण (उभयपदार्थ-प्रधान)',
  },
];

export function validateSamasaVigraha(compoundDeva: string, userVigraha: string) {
  const entry = SAMASA_CATALOG.find((e) => e.compound === compoundDeva.trim());
  const norm = (s: string) => s.trim().replace(/\s+/g, ' ');
  if (!entry) {
    return { valid: false, entry: null };
  }
  return {
    valid: norm(userVigraha) === norm(entry.vigraha),
    entry,
  };
}

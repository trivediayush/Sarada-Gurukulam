import { devanagariToSlp1, slp1ToDevanagari, slp1ToIast } from './transliterate';

export type DiagnosticCode =
  | 'EXACT_MATCH'
  | 'MISSING_HALANTA'
  | 'EXTRANEOUS_HALANTA'
  | 'MISSING_VISARGA'
  | 'ANUSVARA_STOP_ASSIMILATION'
  | 'SIBILANT_TRIAD_CONFUSION'
  | 'VA_BA_CONFLATION'
  | 'SCHWA_DELETION_INTERFERENCE'
  | 'SANDHI_RULE_VIOLATION'
  | 'INVALID_PRATYAHARA'
  | 'ORTHOGRAPHIC_MISMATCH';

export interface PaniniDiagnostic {
  code: DiagnosticCode;
  sutraId: string;
  expected: string;
  actual: string;
  messageEn: string;
  messageHi: string;
  hindiInterference: boolean;
}

export interface MaheshvaraSutra {
  index: number;
  devanagari: string;
  iast: string;
  phonemesSlp1: string[];
  itMarkerSlp1: string;
  itMarkerDeva: string;
}

export interface PratyaharaResult {
  valid: boolean;
  pratyaharaDeva: string;
  pratyaharaIast: string;
  pratyaharaSlp1: string;
  phonemesDeva: string[];
  phonemesIast: string[];
  phonemesSlp1: string[];
  sutraSpan: number[];
}

export interface SthanaGroup {
  id: string;
  sthanaSa: string;
  sthanaIast: string;
  sthanaEn: string;
  sthanaHi: string;
  sutraSa: string;
  phonemes: string[];
  abhyantara: string;
  bahyaNoteEn: string;
  bahyaNoteHi: string;
}

export const MAHESHVARA_SUTRAS: MaheshvaraSutra[] = [
  { index: 1, devanagari: 'अइउण्', iast: 'a i u ṇ', phonemesSlp1: ['a', 'i', 'u'], itMarkerSlp1: 'R', itMarkerDeva: 'ण्' },
  { index: 2, devanagari: 'ऋऌक्', iast: 'ṛ ḷ k', phonemesSlp1: ['f', 'x'], itMarkerSlp1: 'k', itMarkerDeva: 'क्' },
  { index: 3, devanagari: 'एओङ्', iast: 'e o ṅ', phonemesSlp1: ['e', 'o'], itMarkerSlp1: 'N', itMarkerDeva: 'ङ्' },
  { index: 4, devanagari: 'ऐऔच्', iast: 'ai au c', phonemesSlp1: ['E', 'O'], itMarkerSlp1: 'c', itMarkerDeva: 'च्' },
  { index: 5, devanagari: 'हयवरट्', iast: 'ha ya va ra ṭ', phonemesSlp1: ['h', 'y', 'v', 'r'], itMarkerSlp1: 'w', itMarkerDeva: 'ट्' },
  { index: 6, devanagari: 'लण्', iast: 'la ṇ', phonemesSlp1: ['l'], itMarkerSlp1: 'R', itMarkerDeva: 'ण्' },
  { index: 7, devanagari: 'ञमङणनम्', iast: 'ña ma ṅa ṇa na m', phonemesSlp1: ['Y', 'm', 'N', 'R', 'n'], itMarkerSlp1: 'm', itMarkerDeva: 'म्' },
  { index: 8, devanagari: 'झभञ्', iast: 'jha bha ñ', phonemesSlp1: ['J', 'B'], itMarkerSlp1: 'Y', itMarkerDeva: 'ञ्' },
  { index: 9, devanagari: 'घढधष्', iast: 'gha ḍha dha ṣ', phonemesSlp1: ['G', 'Q', 'D'], itMarkerSlp1: 'z', itMarkerDeva: 'ष्' },
  { index: 10, devanagari: 'जबगडदश्', iast: 'ja ba ga ḍa da ś', phonemesSlp1: ['j', 'b', 'g', 'q', 'd'], itMarkerSlp1: 'S', itMarkerDeva: 'श्' },
  { index: 11, devanagari: 'खफछठथचटतव्', iast: 'kha pha cha ṭha tha ca ṭa ta v', phonemesSlp1: ['K', 'P', 'C', 'W', 'T', 'c', 'w', 't'], itMarkerSlp1: 'v', itMarkerDeva: 'व्' },
  { index: 12, devanagari: 'कपय्', iast: 'ka pa y', phonemesSlp1: ['k', 'p'], itMarkerSlp1: 'y', itMarkerDeva: 'य्' },
  { index: 13, devanagari: 'शषसर्', iast: 'śa ṣa sa r', phonemesSlp1: ['S', 'z', 's'], itMarkerSlp1: 'r', itMarkerDeva: 'र्' },
  { index: 14, devanagari: 'हल्', iast: 'ha l', phonemesSlp1: ['h'], itMarkerSlp1: 'l', itMarkerDeva: 'ल्' },
];

export const UCCARANA_STHANAS: SthanaGroup[] = [
  {
    id: 'kantha',
    sthanaSa: 'कण्ठ्यः',
    sthanaIast: 'Kaṇṭhya (Velar / Glottal)',
    sthanaEn: 'Throat / Soft Palate',
    sthanaHi: 'कण्ठ (गला)',
    sutraSa: 'अकुहविसर्जनीयानां कण्ठः',
    phonemes: ['अ', 'आ', 'क्', 'ख्', 'ग्', 'घ्', 'ङ्', 'ह्', 'ः'],
    abhyantara: 'Spṛṣṭa (stops) / Vivṛta (vowels)',
    bahyaNoteEn: '1st & 2nd stops are voiceless (Vivāra, Śvāsa, Aghoṣa); 2nd & 4th are aspirated (Mahāprāṇa).',
    bahyaNoteHi: 'वर्ग के प्रथम-द्वितीय वर्ण अघोष-विवार-श्वास हैं; द्वितीय-चतुर्थ वर्ण महाप्राण हैं।',
  },
  {
    id: 'talu',
    sthanaSa: 'तालव्यः',
    sthanaIast: 'Tālavya (Palatal)',
    sthanaEn: 'Hard Palate',
    sthanaHi: 'तालु (कठोर तालु)',
    sutraSa: 'इचुयशानां तालु',
    phonemes: ['इ', 'ई', 'च्', 'छ्', 'ज्', 'झ्', 'ञ्', 'य्', 'श्'],
    abhyantara: 'Spṛṣṭa / Īṣat-spṛṣṭa (य्) / Īṣad-vivṛta (श्)',
    bahyaNoteEn: 'Palatal श् is articulated with the blade of the tongue raised toward the hard palate — distinct from dental स्.',
    bahyaNoteHi: 'तालव्य श् का उच्चारण जिह्वा के मध्य भाग को तालु के समीप ले जाकर करें — इसे दन्त्य स् से भिन्न रखें।',
  },
  {
    id: 'murdhan',
    sthanaSa: 'मूर्धन्यः',
    sthanaIast: 'Mūrdhanya (Retroflex)',
    sthanaEn: 'Roof of Palate (Curling Tongue)',
    sthanaHi: 'मूर्धा (जिह्वाग्र उलटकर)',
    sutraSa: 'ऋटुरषाणां मूर्धा',
    phonemes: ['ऋ', 'ॠ', 'ट्', 'ठ्', 'ड्', 'ढ्', 'ण्', 'र्', 'ष्'],
    abhyantara: 'Spṛṣṭa / Īṣat-spṛṣṭa (र्) / Īṣad-vivṛta (ष्)',
    bahyaNoteEn: 'Curl the tongue tip slightly back against the cerebral ridge; keep ष् clearly retroflex rather than Hindi ख्/श्.',
    bahyaNoteHi: 'जिह्वा के अग्रभाग को किञ्चित् मोड़कर मूर्धा से स्पर्श करें; ष् का उच्चारण श् या ख् की भाँति न करें।',
  },
  {
    id: 'danta',
    sthanaSa: 'दन्त्यः',
    sthanaIast: 'Dantya (Dental)',
    sthanaEn: 'Upper Teeth',
    sthanaHi: 'दन्त (ऊपरी दाँतों का मूल)',
    sutraSa: 'ऌतुलसानां दन्ताः',
    phonemes: ['ऌ', 'त्', 'थ्', 'द्', 'ध्', 'न्', 'ल्', 'स्'],
    abhyantara: 'Spṛṣṭa / Īṣat-spṛṣṭa (ल्) / Īṣad-vivṛta (स्)',
    bahyaNoteEn: 'Tongue tip touches the inner edge of the upper teeth cleanly, never alveolar.',
    bahyaNoteHi: 'जिह्वाग्र ऊपरी दन्तपंक्ति के भीतर स्पर्श करता है; स् शुद्ध दन्त्य ऊष्म वर्ण है।',
  },
  {
    id: 'oshtha',
    sthanaSa: 'ओष्ठ्यः',
    sthanaIast: 'Oṣṭhya (Labial)',
    sthanaEn: 'Both Lips',
    sthanaHi: 'ओष्ठ (दोनों होंठ)',
    sutraSa: 'उपूपध्मानीयानामोष्ठौ',
    phonemes: ['उ', 'ऊ', 'प्', 'फ्', 'ब्', 'भ्', 'म्'],
    abhyantara: 'Spṛṣṭa (bilabial closure)',
    bahyaNoteEn: 'Sanskrit फ् is an aspirated bilabial stop [pʰ], never labiodental English "f"; ब् is bilabial, distinct from labiodental व्.',
    bahyaNoteHi: 'संस्कृत फ् महाप्राण ओष्ठ्य स्पर्श है (उर्दू/अंग्रेज़ी f नहीं); ब् द्वयोष्ठ्य है, दन्तोष्ठ्य व् से सर्वथा भिन्न।',
  },
  {
    id: 'dantoshtha',
    sthanaSa: 'दन्तोष्ठ्यः / नासिका',
    sthanaIast: 'Dantoṣṭhya & Nāsikā (Labiodental / Nasal)',
    sthanaEn: 'Upper Teeth + Lower Lip / Nasal Resonance',
    sthanaHi: 'दन्तोष्ठ (वकार) एवं नासिका (अनुनासिक)',
    sutraSa: 'वकारस्य दन्तोष्ठम् · ञमङणनानां नासिका च',
    phonemes: ['व्', 'ङ्', 'ञ्', 'ण्', 'न्', 'म्', 'ं'],
    abhyantara: 'Īṣat-spṛṣṭa (व्) / Anunāsika',
    bahyaNoteEn: 'Articulate व् with upper teeth gently touching lower lip (no bilabial stop); release nasal stops through mouth + nose.',
    bahyaNoteHi: 'व् का उच्चारण ऊपरी दाँतों व निचले ओष्ठ से करें; पञ्चमाक्षर (ङ् ञ् ण् न् म्) मुख व नासिका दोनों से उच्चरित होते हैं।',
  },
];

export function computePratyahara(input: string): PratyaharaResult {
  const trimmed = input.trim();
  const slp = /[\u0900-\u097F]/.test(trimmed) ? devanagariToSlp1(trimmed) : trimmed;
  const chars = Array.from(slp);

  let startKey = '';
  let endIt = '';
  if (chars.length === 2) {
    startKey = chars[0];
    endIt = chars[1];
  } else if (chars.length === 3 && chars[1] === 'a') {
    startKey = chars[0];
    endIt = chars[2];
  } else {
    return {
      valid: false,
      pratyaharaDeva: trimmed,
      pratyaharaIast: slp1ToIast(slp),
      pratyaharaSlp1: slp,
      phonemesDeva: [],
      phonemesIast: [],
      phonemesSlp1: [],
      sutraSpan: [],
    };
  }

  let collecting = false;
  const collectedSlp: string[] = [];
  const span: number[] = [];

  for (const sutra of MAHESHVARA_SUTRAS) {
    let touched = false;
    for (const ph of sutra.phonemesSlp1) {
      if (!collecting && ph === startKey) {
        collecting = true;
      }
      if (collecting) {
        collectedSlp.push(ph);
        touched = true;
      }
    }
    if (touched) {
      span.push(sutra.index);
    }
    if (collecting && sutra.itMarkerSlp1 === endIt) {
      return {
        valid: true,
        pratyaharaDeva: slp1ToDevanagari(slp),
        pratyaharaIast: slp1ToIast(slp),
        pratyaharaSlp1: slp,
        phonemesDeva: collectedSlp.map((p) => slp1ToDevanagari(p)),
        phonemesIast: collectedSlp.map((p) => slp1ToIast(p)),
        phonemesSlp1: collectedSlp,
        sutraSpan: span,
      };
    }
  }

  return {
    valid: false,
    pratyaharaDeva: trimmed,
    pratyaharaIast: slp1ToIast(slp),
    pratyaharaSlp1: slp,
    phonemesDeva: [],
    phonemesIast: [],
    phonemesSlp1: [],
    sutraSpan: [],
  };
}

export function diagnoseHindiInterference(expectedDeva: string, actualDeva: string): PaniniDiagnostic[] {
  const diags: PaniniDiagnostic[] = [];
  const exp = expectedDeva.trim().replace(/\s+/g, ' ');
  const act = actualDeva.trim().replace(/\s+/g, ' ');

  if (exp === act) {
    return [
      {
        code: 'EXACT_MATCH',
        sutraId: '1.1.1 / Śikṣā',
        expected: exp,
        actual: act,
        messageEn: 'Exact Devanagari orthography verified including halanta, anusvāra, and visarga.',
        messageHi: 'हलन्त, अनुस्वार और विसर्ग सहित शुद्ध देवनागरी वर्तनी प्रमाणित हुई।',
        hindiInterference: false,
      },
    ];
  }

  // 1. Schwa deletion interference (Hindi habit of writing राम् instead of राम)
  if (!exp.endsWith('्') && act.endsWith('्') && act.slice(0, -1) === exp) {
    diags.push({
      code: 'SCHWA_DELETION_INTERFERENCE',
      sutraId: 'Śikṣā — Akāra-pūrṇatā',
      expected: exp,
      actual: act,
      messageEn:
        'Hindi-interference alert (Schwa deletion): Unlike Hindi, Sanskrit pronounces the final inherent अ (a) in अकारान्त words. Remove the trailing हलन्त (्).',
      messageHi:
        'हिन्दी-प्रभाव चेतावनी (अकार-लोप दोष): हिन्दी के विपरीत संस्कृत के अकारान्त शब्दों के अन्त में विद्यमान "अ" का पूर्ण उच्चारण होता है। अन्तिम हलन्त (्) हटाएँ।',
      hindiInterference: true,
    });
  }

  // 2. Missing Halanta (writing रामम instead of रामम्)
  if (exp.endsWith('्') && !act.endsWith('्') && `${act}्` === exp) {
    diags.push({
      code: 'MISSING_HALANTA',
      sutraId: '1.3.3 हलन्त्यम्',
      expected: exp,
      actual: act,
      messageEn:
        'Missing trailing halanta (्): Without हलन्त, the final consonant carries an inherent अ vowel, altering the grammatical termination (e.g. accusative -म्).',
      messageHi:
        'अन्तिम हलन्त (्) छूटा है: हलन्त के बिना अन्तिम व्यञ्जन सस्वर (अ-युक्त) हो जाता है, जिससे विभक्ति-प्रत्यय (जैसे द्वितीया -म्) अशुद्ध हो जाता है।',
      hindiInterference: true,
    });
  }

  // 3. Missing Visarga (ः)
  if (exp.endsWith('ः') && !act.endsWith('ः') && `${act}ः` === exp) {
    diags.push({
      code: 'MISSING_VISARGA',
      sutraId: '8.3.15 खरवसानयोर्विसर्जनीयः',
      expected: exp,
      actual: act,
      messageEn:
        'Hindi-interference alert (Omitted Visarga): Final विसर्ग (ः) marks case endings (such as nominative singular) and must be retained in writing and echoed softly in speech.',
      messageHi:
        'हिन्दी-प्रभाव चेतावनी (विसर्ग-लोप): पदान्त विसर्ग (ः) प्रथमा आदि विभक्तियों का अनिवार्य चिह्न है; हिन्दी की भाँति इसका लोप न करें।',
      hindiInterference: true,
    });
  }

  // 4. Sibilant triad confusion (श / ष / स)
  const normSib = (s: string) => s.replaceAll('श', 'स').replaceAll('ष', 'स');
  if (normSib(exp) === normSib(act) && exp !== act) {
    diags.push({
      code: 'SIBILANT_TRIAD_CONFUSION',
      sutraId: 'Śikṣā — Ūṣma-traya (श/ष/स)',
      expected: exp,
      actual: act,
      messageEn:
        'Hindi-interference alert (Sibilant triad): Distinguish palatal श (tālavya), retroflex ष (mūrdhanya), and dental स (dantya).',
      messageHi:
        'हिन्दी-प्रभाव चेतावनी (ऊष्म-वर्ण भ्रम): तालव्य "श", मूर्धन्य "ष" और दन्त्य "स" के स्थान-भेद का ध्यान रखें।',
      hindiInterference: true,
    });
  }

  // 5. व / ब conflation
  if (exp.replaceAll('व', 'ब') === act.replaceAll('व', 'ब') && exp !== act) {
    diags.push({
      code: 'VA_BA_CONFLATION',
      sutraId: 'Śikṣā — वकारस्य दन्तोष्ठम्',
      expected: exp,
      actual: act,
      messageEn:
        'Hindi-interference alert (व vs ब): Sanskrit व is labiodental (dantoṣṭhya), distinct from bilabial ब (oṣṭhya).',
      messageHi:
        'हिन्दी-प्रभाव चेतावनी (व/ब भ्रम): संस्कृत में "व" दन्तोष्ठ्य है और "ब" ओष्ठ्य स्पर्श है; इन्हें परस्पर न बदलें।',
      hindiInterference: true,
    });
  }

  // 6. Anusvāra before stops
  if ((exp.includes('ं') || act.includes('ं')) && diags.length === 0) {
    diags.push({
      code: 'ANUSVARA_STOP_ASSIMILATION',
      sutraId: '8.3.23 मोऽनुस्वारः / 8.4.58 अनुस्वारस्य ययि परसवर्णः',
      expected: exp,
      actual: act,
      messageEn:
        'Anusvāra / Parasavarṇa check: Verify whether final म् becomes अनुस्वार (ं) before a consonant or assimilates to the homorganic nasal stop (ङ्/ञ्/ण्/न्/म्).',
      messageHi:
        'अनुस्वार / परसवर्ण परीक्षण: व्यञ्जन परे रहने पर पदान्त म् का अनुस्वार (ं) तथा अपदान्त में वर्ग के पञ्चमाक्षर (ङ्/ञ्/ण्/न्/म्) का नियम जाँचें।',
      hindiInterference: true,
    });
  }

  if (diags.length === 0) {
    diags.push({
      code: 'ORTHOGRAPHIC_MISMATCH',
      sutraId: 'Śikṣā / Varṇa-śuddhi',
      expected: exp,
      actual: act,
      messageEn: `Expected "${exp}", received "${act}". Check vowel length (hrasva/dīrgha), conjuncts (saṃyuktākṣara), and case endings.`,
      messageHi: `अपेक्षित रूप "${exp}" है, आपका उत्तर "${act}" है। ह्रस्व-दीर्घ स्वर, संयुक्ताक्षर और विभक्ति की शुद्धता जाँचें।`,
      hindiInterference: false,
    });
  }

  return diags;
}

/**
 * Authentic Classical Sanskrit Corpus Reference Data & Devanāgarī Vector Stroke Guides:
 * - Devanagari numerals converter (०-९)
 * - 22 Upasargas complete table
 * - 30 Classical Subhāṣitas anthology (bilingual EN + Mānak Hindī)
 * - Devanāgarī HTML5 Canvas Stroke-Order Vector Glyph Definitions (0..100 normalized coordinates)
 */

export const DEVA_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'] as const;

export function toDevanagariNumber(n: number | string, padTwo = false): string {
  const raw = padTwo ? String(n).padStart(2, '0') : String(n);
  return raw.replace(/[0-9]/g, (d) => DEVA_DIGITS[Number(d)]);
}

export interface StrokeSegment {
  /** Normalized SVG/Canvas points (0..100 grid) */
  points: Array<[number, number]>;
  labelEn: string;
  labelHi: string;
}

export interface DevanagariGlyphGuide {
  glyph: string;
  iast: string;
  sthanaSa: string;
  sthanaEn: string;
  sthanaHi: string;
  strokes: StrokeSegment[];
}

export const DEVANAGARI_STROKE_GUIDES: DevanagariGlyphGuide[] = [
  {
    glyph: 'अ',
    iast: 'a',
    sthanaSa: 'कण्ठ्यः',
    sthanaEn: 'Velar short vowel',
    sthanaHi: 'कण्ठ्य ह्रस्व स्वर',
    strokes: [
      {
        points: [[24, 30], [42, 26], [46, 38], [32, 48], [48, 56], [46, 72], [24, 72], [18, 60]],
        labelEn: 'Upper & lower curved loops of अ',
        labelHi: 'अ का ऊपरी व निचला अर्धवृत्त',
      },
      {
        points: [[45, 50], [68, 50]],
        labelEn: 'Horizontal bridge connecting to stem',
        labelHi: 'खड़ी पाई को जोड़ने वाली आड़ी रेखा',
      },
      {
        points: [[68, 22], [68, 82]],
        labelEn: 'Vertical stem (Khaḍī Pāī) top to bottom',
        labelHi: 'ऊपर से नीचे खड़ी पाई',
      },
      {
        points: [[54, 22], [82, 22]],
        labelEn: 'Top headline (Śirorekhā) left to right',
        labelHi: 'अन्त में बाएँ से दाएँ शिरोरेखा',
      },
    ],
  },
  {
    glyph: 'क',
    iast: 'ka',
    sthanaSa: 'कण्ठ्यः',
    sthanaEn: 'Velar voiceless unaspirated stop',
    sthanaHi: 'कण्ठ्य अघोष अल्पप्राण स्पर्श',
    strokes: [
      {
        points: [[50, 22], [50, 82]],
        labelEn: 'Central vertical stem downward',
        labelHi: 'मध्य खड़ी पाई ऊपर से नीचे',
      },
      {
        points: [[50, 44], [30, 38], [22, 50], [32, 62], [50, 50], [72, 42], [80, 56], [68, 66]],
        labelEn: 'Left closed loop across stem into right open hook',
        labelHi: 'बाईं घुण्डी से दाईं ओर खुली वक्र रेखा',
      },
      {
        points: [[18, 22], [84, 22]],
        labelEn: 'Full Śirorekhā top bar',
        labelHi: 'पूर्ण शिरोरेखा',
      },
    ],
  },
  {
    glyph: 'ग',
    iast: 'ga',
    sthanaSa: 'कण्ठ्यः',
    sthanaEn: 'Velar voiced unaspirated stop',
    sthanaHi: 'कण्ठ्य घोष अल्पप्राण स्पर्श',
    strokes: [
      {
        points: [[38, 22], [38, 62], [28, 62], [26, 52], [38, 50]],
        labelEn: 'Left vertical drop with closed lower knot',
        labelHi: 'बाईं रेखा नीचे आकर घुण्डी बनाती है',
      },
      {
        points: [[66, 22], [66, 82]],
        labelEn: 'Right full vertical stem',
        labelHi: 'दाईं पूर्ण खड़ी पाई',
      },
      {
        points: [[20, 22], [80, 22]],
        labelEn: 'Śirorekhā across both stems',
        labelHi: 'दोनों स्तम्भों पर शिरोरेखा',
      },
    ],
  },
  {
    glyph: 'त',
    iast: 'ta',
    sthanaSa: 'दन्त्यः',
    sthanaEn: 'Dental voiceless unaspirated stop',
    sthanaHi: 'दन्त्य अघोष अल्पप्राण स्पर्श',
    strokes: [
      {
        points: [[68, 22], [68, 82]],
        labelEn: 'Right vertical stem',
        labelHi: 'दाईं खड़ी पाई',
      },
      {
        points: [[68, 44], [38, 44], [28, 56], [34, 74]],
        labelEn: 'Left horizontal arm curving downward',
        labelHi: 'बाईं ओर भुजा मुड़कर नीचे आती है',
      },
      {
        points: [[20, 22], [82, 22]],
        labelEn: 'Śirorekhā top headline',
        labelHi: 'शिरोरेखा',
      },
    ],
  },
  {
    glyph: 'म',
    iast: 'ma',
    sthanaSa: 'ओष्ठ्यः · नासिक्यः',
    sthanaEn: 'Labial nasal consonant',
    sthanaHi: 'ओष्ठ्य अनुनासिक व्यञ्जन',
    strokes: [
      {
        points: [[36, 22], [36, 62], [26, 58], [32, 50], [68, 50]],
        labelEn: 'Left drop, loop, and horizontal bridge',
        labelHi: 'बाईं रेखा, घुण्डी और आड़ी रेखा',
      },
      {
        points: [[68, 22], [68, 82]],
        labelEn: 'Right full vertical stem',
        labelHi: 'दाईं पूर्ण खड़ी पाई',
      },
      {
        points: [[20, 22], [82, 22]],
        labelEn: 'Śirorekhā headline',
        labelHi: 'शिरोरेखा',
      },
    ],
  },
  {
    glyph: 'र',
    iast: 'ra',
    sthanaSa: 'मूर्धन्यः',
    sthanaEn: 'Retroflex tap / semivowel',
    sthanaHi: 'मूर्धन्य अन्तःस्थ वर्ण',
    strokes: [
      {
        points: [[44, 22], [58, 36], [48, 54], [34, 52], [64, 80]],
        labelEn: 'Curved upper crescent descending diagonally right',
        labelHi: 'ऊपरी अर्धचन्द्र से दाईं ओर तिरछी रेखा',
      },
      {
        points: [[22, 22], [78, 22]],
        labelEn: 'Śirorekhā headline',
        labelHi: 'शिरोरेखा',
      },
    ],
  },
  {
    glyph: 'श',
    iast: 'śa',
    sthanaSa: 'तालव्यः',
    sthanaEn: 'Palatal sibilant (distinct from ष & स)',
    sthanaHi: 'तालव्य ऊष्म (ष व स से पृथक्)',
    strokes: [
      {
        points: [[36, 36], [28, 30], [42, 26], [48, 42], [32, 56], [52, 76]],
        labelEn: 'Palatal looped curve with diagonal tail',
        labelHi: 'ऊपरी घुण्डी सहित वक्र और तिरछी रेखा',
      },
      {
        points: [[68, 22], [68, 82]],
        labelEn: 'Right vertical stem',
        labelHi: 'दाईं खड़ी पाई',
      },
      {
        points: [[54, 22], [82, 22]],
        labelEn: 'Partial Śirorekhā over stem',
        labelHi: 'खड़ी पाई पर शिरोरेखा',
      },
    ],
  },
  {
    glyph: 'क्ष',
    iast: 'kṣa',
    sthanaSa: 'संयुक्ताक्षरम् (क् + ष)',
    sthanaEn: 'Conjunct ligature of velar k + retroflex ṣ',
    sthanaHi: 'संयुक्ताक्षर (क् + ष् + अ)',
    strokes: [
      {
        points: [[34, 34], [24, 28], [38, 24], [46, 42], [28, 52], [26, 68], [46, 70], [42, 82]],
        labelEn: 'Upper loop descending into double counter-curve',
        labelHi: 'ऊपरी घुण्डी से नीचे द्वि-वक्र',
      },
      {
        points: [[44, 46], [68, 46]],
        labelEn: 'Connector bar to vertical stem',
        labelHi: 'मध्य संयोजक रेखा',
      },
      {
        points: [[68, 22], [68, 82]],
        labelEn: 'Right vertical stem',
        labelHi: 'दाईं खड़ी पाई',
      },
      {
        points: [[52, 22], [82, 22]],
        labelEn: 'Śirorekhā over right stem',
        labelHi: 'दाईं ओर शिरोरेखा',
      },
    ],
  },
];

export const UPASARGAS_22: ReadonlyArray<{
  sa: string;
  iast: string;
  exampleSa: string;
  meaningEn: string;
  meaningHi: string;
}> = [
  { sa: 'प्र', iast: 'pra', exampleSa: 'प्रहरति', meaningEn: 'forward, excellence', meaningHi: 'प्रकर्ष, आगे' },
  { sa: 'परा', iast: 'parā', exampleSa: 'पराजयते', meaningEn: 'away, defeat', meaningHi: 'विपरीत, पराजय' },
  { sa: 'अप', iast: 'apa', exampleSa: 'अपहरति', meaningEn: 'off, away from', meaningHi: 'दूर, अपहरण' },
  { sa: 'सम्', iast: 'sam', exampleSa: 'संहरति', meaningEn: 'together, complete', meaningHi: 'सम्यक्, एकत्र' },
  { sa: 'अनु', iast: 'anu', exampleSa: 'अनुगच्छति', meaningEn: 'after, following', meaningHi: 'पीछे, अनुसरण' },
  { sa: 'अव', iast: 'ava', exampleSa: 'अवगच्छति', meaningEn: 'down, comprehend', meaningHi: 'नीचे, अवबोध' },
  { sa: 'निस्', iast: 'nis', exampleSa: 'निश्चलति', meaningEn: 'out, without', meaningHi: 'रहित, बाहर' },
  { sa: 'निर्', iast: 'nir', exampleSa: 'निर्गच्छति', meaningEn: 'outward, devoid of', meaningHi: 'बाहर निकलना' },
  { sa: 'दुस्', iast: 'dus', exampleSa: 'दुस्तरः', meaningEn: 'difficult, bad', meaningHi: 'कठिन, निन्दित' },
  { sa: 'दुर्', iast: 'dur', exampleSa: 'दुर्लभः', meaningEn: 'hard to attain', meaningHi: 'दुर्लभ, कठिन' },
  { sa: 'वि', iast: 'vi', exampleSa: 'विहरति', meaningEn: 'apart, distinct', meaningHi: 'विशेष, पृथक्' },
  { sa: 'आङ्', iast: 'ā', exampleSa: 'आगच्छति', meaningEn: 'toward, up to', meaningHi: 'ओर, मर्यादा' },
  { sa: 'नि', iast: 'ni', exampleSa: 'निवसति', meaningEn: 'down, within', meaningHi: 'नीचे, भीतर' },
  { sa: 'अधि', iast: 'adhi', exampleSa: 'अधितिष्ठति', meaningEn: 'above, authority', meaningHi: 'ऊपर, अधिकार' },
  { sa: 'अपि', iast: 'api', exampleSa: 'अपिदधाति', meaningEn: 'close upon, cover', meaningHi: 'समीप, आच्छादन' },
  { sa: 'अति', iast: 'ati', exampleSa: 'अतिक्रामति', meaningEn: 'beyond, excessive', meaningHi: 'अतिक्रमण, अत्यधिक' },
  { sa: 'सु', iast: 'su', exampleSa: 'सुभाषितम्', meaningEn: 'well, auspicious', meaningHi: 'उत्तम, सरल' },
  { sa: 'उत्', iast: 'ut', exampleSa: 'उत्तिष्ठति', meaningEn: 'upward, rise', meaningHi: 'ऊपर उठना' },
  { sa: 'अभि', iast: 'abhi', exampleSa: 'अभिगच्छति', meaningEn: 'towards, facing', meaningHi: 'अभिमुख, ओर' },
  { sa: 'प्रति', iast: 'prati', exampleSa: 'प्रत्यागच्छति', meaningEn: 'back, toward each', meaningHi: 'प्रत्येक, वापस' },
  { sa: 'परि', iast: 'pari', exampleSa: 'परिहरति', meaningEn: 'around, completely', meaningHi: 'चारों ओर, त्याग' },
  { sa: 'उप', iast: 'upa', exampleSa: 'उपगच्छति', meaningEn: 'near, subordinate', meaningHi: 'समीप, पास' },
];

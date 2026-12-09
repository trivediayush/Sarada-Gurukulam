import type { AnvayaToken } from '../engine/kavyaAnalyzer';

export interface SutraVibhaktiToken {
  wordDeva: string;
  iast: string;
  vibhaktiCase: 1 | 5 | 6 | 7 | 0; // 1=Output/Saṃjñā, 5=Left context, 6=Target replaced, 7=Right context, 0=Avyaya
  roleEn: string;
  roleHi: string;
}

export interface StudySutra {
  id: string;
  sutraNumber: string;
  source: 'Aṣṭādhyāyī' | 'Laghu Siddhānta Kaumudī';
  sutraDeva: string;
  sutraIast: string;
  padaccheda: string[];
  anuvritti: Array<{ termDeva: string; fromSutra: string; meaningEn: string; meaningHi: string }>;
  vibhaktiMap: SutraVibhaktiToken[];
  tikaEn: string;
  tikaHi: string;
  exampleDeva: string;
  exampleNoteEn: string;
  exampleNoteHi: string;
}

export interface KavyaVerseExercise {
  id: string;
  sourceSa: string;
  sourceEn: string;
  sourceHi: string;
  meterName: string;
  shlokaDeva: string;
  shlokaIast: string;
  padacchedaDeva: string;
  alankaraEn: string;
  alankaraHi: string;
  anvayaOrder: AnvayaToken[];
  translationEn: string;
  translationHi: string;
}

export interface AmarakoshaEntry {
  id: string;
  varga: 'Svarga' | 'Vyoma' | 'Dik' | 'Kāla' | 'Dhī' | 'Śabda' | 'Nṛ' | 'Vanauṣadhi';
  vargaSa: string;
  headwordDeva: string;
  headwordIast: string;
  lingaSa: string;
  lingaEn: string;
  lingaHi: string;
  synonymsDeva: string[];
  synonymsIast: string[];
  verseLineDeva: string;
  meaningEn: string;
  meaningHi: string;
}

export const STUDY_SUTRAS: StudySutra[] = [
  {
    id: 'sutra-1-1-1',
    sutraNumber: '1.1.1',
    source: 'Aṣṭādhyāyī',
    sutraDeva: 'वृद्धिरादैच्',
    sutraIast: 'vṛddhirādaic',
    padaccheda: ['वृद्धिः', 'आत्', 'ऐच्'],
    anuvritti: [],
    vibhaktiMap: [
      { wordDeva: 'वृद्धिः', iast: 'vṛddhiḥ', vibhaktiCase: 1, roleEn: '1st (Saṃjñā · Defined term)', roleHi: 'प्रथमा (संज्ञा — नामकरण)' },
      { wordDeva: 'आत्', iast: 'āt', vibhaktiCase: 1, roleEn: '1st (Saṃjñin · Long आ)', roleHi: 'प्रथमा (संज्ञी — दीर्घ आ)' },
      { wordDeva: 'ऐच्', iast: 'aic', vibhaktiCase: 1, roleEn: '1st (Pratyāhāra · ऐ, औ)', roleHi: 'प्रथमा (प्रत्याहार — ऐ, औ)' },
    ],
    tikaEn:
      'The opening Saṃjñā-sūtra of the Aṣṭādhyāyī defines the technical term Vṛddhi as the three vowels आ (āt) and ऐ, औ (aic). Note the auspicious word वृद्धिः placed first as Maṅgalācaraṇa.',
    tikaHi:
      'अष्टाध्यायी का यह प्रथम संज्ञा-सूत्र आत् (दीर्घ आ) तथा ऐच् (ऐ, औ) — इन तीन वर्णों की "वृद्धि" संज्ञा का विधान करता है। मङ्गलाचरणार्थ "वृद्धिः" पद आदि में रखा गया है।',
    exampleDeva: 'सदा + एव = सदैव · कृष्ण + एकत्वम् = कृष्णैकत्वम्',
    exampleNoteEn: 'In 6.1.88 (वृद्धिरेचि), this Saṃjñā triggers substitution of ऐ or औ.',
    exampleNoteHi: 'वृद्धिरेचि (६.१.८८) में इसी संज्ञा के बल पर ऐ तथा औ आदेश होता है।',
  },
  {
    id: 'sutra-1-1-71',
    sutraNumber: '1.1.71',
    source: 'Laghu Siddhānta Kaumudī',
    sutraDeva: 'आदिरन्त्येन सहेता',
    sutraIast: 'ādirantyena sahetā',
    padaccheda: ['आदिः', 'अन्त्येन', 'सह', 'इता'],
    anuvritti: [
      { termDeva: 'स्वस्य', fromSutra: '1.1.68', meaningEn: 'denotes itself and intervening items', meaningHi: 'अपने तथा मध्यगामी वर्णों का बोधक' },
    ],
    vibhaktiMap: [
      { wordDeva: 'आदिः', iast: 'ādiḥ', vibhaktiCase: 1, roleEn: '1st (Initial phoneme of Pratyāhāra)', roleHi: 'प्रथमा (आदि वर्ण)' },
      { wordDeva: 'अन्त्येन इता', iast: 'antyena itā', vibhaktiCase: 0, roleEn: '3rd (Joined with final It marker)', roleHi: 'तृतीया (अन्तिम इत्-संज्ञक के साथ)' },
      { wordDeva: 'सह', iast: 'saha', vibhaktiCase: 0, roleEn: 'Avyaya (Together with)', roleHi: 'अव्यय (साथ)' },
    ],
    tikaEn:
      'Governs Pratyāhāra construction: an initial sound combined with a final It-marker (from the 14 Māheśvara Sūtras) denotes both itself and every intervening sound (excluding intermediate It markers).',
    tikaHi:
      'प्रत्याहार-निर्माण का आधारसूत्र: अन्तिम इत्-संज्ञक वर्ण के सहित उच्चरित आदि वर्ण अपने तथा मध्य में आने वाले समस्त वर्णों का बोधक होता है (जैसे अच् = समस्त स्वर)।',
    exampleDeva: 'अ + च् = अच् (अ इ उ ऋ ऌ ए ओ ऐ औ)',
    exampleNoteEn: 'Compresses 9 vowels into 2 syllables; compresses 33 consonants into हल्.',
    exampleNoteHi: 'नौ स्वरों को "अच्" तथा समस्त व्यञ्जनों को "हल्" में सङ्क्षिप्त करता है।',
  },
  {
    id: 'sutra-6-1-77',
    sutraNumber: '6.1.77',
    source: 'Laghu Siddhānta Kaumudī',
    sutraDeva: 'इको यणचि',
    sutraIast: 'iko yaṇaci',
    padaccheda: ['इकः', 'यण्', 'अचि'],
    anuvritti: [
      { termDeva: 'संहितायाम्', fromSutra: '6.1.72', meaningEn: 'in continuous close pronunciation', meaningHi: 'संहिता के विषय में' },
    ],
    vibhaktiMap: [
      { wordDeva: 'इकः', iast: 'ikaḥ', vibhaktiCase: 6, roleEn: '6th (Sthānin · Target replaced: इ, उ, ऋ, ऌ)', roleHi: 'षष्ठी (स्थानी — इ, उ, ऋ, ऌ के स्थान पर)' },
      { wordDeva: 'यण्', iast: 'yaṇ', vibhaktiCase: 1, roleEn: '1st (Ādeśa · Output substitute: य्, व्, र्, ल्)', roleHi: 'प्रथमा (आदेश — य्, व्, र्, ल्)' },
      { wordDeva: 'अचि', iast: 'aci', vibhaktiCase: 7, roleEn: '7th (Right context · When a vowel follows)', roleHi: 'सप्तमी (पर-निमित्त — अच् परे रहने पर)' },
    ],
    tikaEn:
      'Canonical Vidhi-sūtra demonstrating Pāṇinian case algebra: 6th case (इकः) is the target replaced, 1st case (यण्) is the output substitute, and 7th case (अचि) specifies the right-hand trigger.',
    tikaHi:
      'पाणिनीय विभक्ति-विधान का आदर्श उदाहरण: षष्ठी (इकः) स्थानी है, प्रथमा (यण्) आदेश है तथा सप्तमी (अचि) पर-निमित्त है। असवर्ण स्वर परे होने पर इ, उ, ऋ, ऌ क्रमशः य्, व्, र्, ल् बनते हैं।',
    exampleDeva: 'सुधी + उपास्यः = सुध्युपास्यः · इति + आदि = इत्यादि',
    exampleNoteEn: 'By 1.1.50 (स्थानेऽन्तरतमः), palatal इ selects palatal य् and labial उ selects labiodental व्.',
    exampleNoteHi: 'स्थानेऽन्तरतमः (१.१.५०) से तालव्य इ के स्थान पर तालव्य य् तथा ओष्ठ्य उ के स्थान पर व् आदेश होता है।',
  },
  {
    id: 'sutra-6-1-87',
    sutraNumber: '6.1.87',
    source: 'Laghu Siddhānta Kaumudī',
    sutraDeva: 'आद्गुणः',
    sutraIast: 'ādguṇaḥ',
    padaccheda: ['आत्', 'गुणः'],
    anuvritti: [
      { termDeva: 'एकः पूर्वपरयोः', fromSutra: '6.1.84', meaningEn: 'a single substitute for both preceding & following', meaningHi: 'पूर्व और पर दोनों के स्थान पर एक आदेश' },
      { termDeva: 'अचि', fromSutra: '6.1.77', meaningEn: 'when a vowel follows', meaningHi: 'अच् (स्वर) परे रहने पर' },
    ],
    vibhaktiMap: [
      { wordDeva: 'आत्', iast: 'āt', vibhaktiCase: 5, roleEn: '5th (Left context · After अ or आ)', roleHi: 'पञ्चमी (पूर्व-निमित्त — अ/आ से परे)' },
      { wordDeva: 'गुणः', iast: 'guṇaḥ', vibhaktiCase: 1, roleEn: '1st (Output · Single Guṇa vowel ए/ओ/अर्)', roleHi: 'प्रथमा (आदेश — गुण एकादेश)' },
    ],
    tikaEn:
      'Illustrates Anuvṛtti power: just two words ("आत् गुणः") inherit "एकः पूर्वपरयोः" (6.1.84) and "अचि" (6.1.77). When अ/आ is followed by इ/उ/ऋ/ऌ, both coalesce into one Guṇa vowel.',
    tikaHi:
      'अनुवृत्ति की अद्भुत लाघव-शक्ति: केवल दो पद "आत् गुणः" पूर्वसूत्रों से "एकः पूर्वपरयोः" व "अचि" ग्रहण करते हैं। अ/आ के बाद इ, उ, ऋ, ऌ आने पर दोनों का गुण एकादेश (ए, ओ, अर्, अल्) होता है।',
    exampleDeva: 'उप + इन्द्रः = उपेन्द्रः · गङ्गा + उदकम् = गङ्गोदकम्',
    exampleNoteEn: '5th case (आत्) fixes the left context per 1.1.67 (तस्मादित्युत्तरस्य).',
    exampleNoteHi: 'पञ्चमी विभक्ति (आत्) तस्मादित्युत्तरस्य (१.१.६७) से पूर्व-निमित्त बताती है।',
  },
  {
    id: 'sutra-1-4-49',
    sutraNumber: '1.4.49',
    source: 'Aṣṭādhyāyī',
    sutraDeva: 'कर्तुरीप्सिततमं कर्म',
    sutraIast: 'karturīpsitatamaṃ karma',
    padaccheda: ['कर्तुः', 'ईप्सिततमम्', 'कर्म'],
    anuvritti: [
      { termDeva: 'कारके', fromSutra: '1.4.23', meaningEn: 'within the governing section of Kāraka syntax', meaningHi: 'कारके अधिकार-सूत्र के अन्तर्गत' },
    ],
    vibhaktiMap: [
      { wordDeva: 'कर्तुः', iast: 'kartuḥ', vibhaktiCase: 6, roleEn: '6th (Of the agent / Kartā)', roleHi: 'षष्ठी (कर्ता के द्वारा)' },
      { wordDeva: 'ईप्सिततमम्', iast: 'īpsitatamam', vibhaktiCase: 1, roleEn: '1st (Most desired goal of the action)', roleHi: 'प्रथमा (क्रिया से सर्वाधिक अभीष्ट)' },
      { wordDeva: 'कर्म', iast: 'karma', vibhaktiCase: 1, roleEn: '1st (Saṃjñā · Designated Karma-kāraka)', roleHi: 'प्रथमा (संज्ञा — कर्मकारक)' },
    ],
    tikaEn:
      'Core Kāraka definition: that which the agent (Kartā) most desires to reach through the action receives the designation Karma, which then takes Accusative (2nd case) via 2.3.2 (कर्मणि द्वितीया).',
    tikaHi:
      'कारक-प्रकरण का मुख्य सूत्र: कर्ता अपनी क्रिया के द्वारा जिसे सर्वाधिक प्राप्त करना चाहता है, उसकी "कर्म" संज्ञा होती है। फिर "कर्मणि द्वितीया" (२.३.२) से उसमें द्वितीया विभक्ति लगती है।',
    exampleDeva: 'शिष्यः वेदं पठति · हरिं भजति',
    exampleNoteEn: 'Distinguishes semantic Kāraka (Karma) from morphological Vibhakti (Dvitīyā).',
    exampleNoteHi: 'यह अर्थगत कारक (कर्म) और रूपगत विभक्ति (द्वितीया) का स्पष्ट विभाग करता है।',
  },
  {
    id: 'sutra-8-2-39',
    sutraNumber: '8.2.39',
    source: 'Laghu Siddhānta Kaumudī',
    sutraDeva: 'झलां जशोऽन्ते',
    sutraIast: 'jhalāṃ jaśo\'nte',
    padaccheda: ['झलाम्', 'जशः', 'अन्ते'],
    anuvritti: [
      { termDeva: 'पदस्य', fromSutra: '8.1.16', meaningEn: 'at the end of a grammatical word (Pada)', meaningHi: 'पद के अधिकार में (पदान्त में)' },
    ],
    vibhaktiMap: [
      { wordDeva: 'झलाम्', iast: 'jhalām', vibhaktiCase: 6, roleEn: '6th (Target · Any obstruent in झल्)', roleHi: 'षष्ठी (स्थानी — झल् प्रत्याहार के वर्ण)' },
      { wordDeva: 'जशः', iast: 'jaśaḥ', vibhaktiCase: 1, roleEn: '1st (Substitute · Voiced unaspirated stop जश्)', roleHi: 'प्रथमा (आदेश — जश्: ज्, ब्, ग्, ड्, द्)' },
      { wordDeva: 'अन्ते', iast: 'ante', vibhaktiCase: 7, roleEn: '7th (Locus · At the end of a Pada)', roleHi: 'सप्तमी (अधिकरण — पद के अन्त में)' },
    ],
    tikaEn:
      'Foundation of Hal-Sandhi (Jaśtva): at the end of a word (पदस्य अन्ते), any obstruent consonant (झल्) converts to the voiced unaspirated 3rd consonant of its articulation class (जश्: ग्, ज्, ड्, द्, ब्).',
    tikaHi:
      'हल्-सन्धि का आधारभूत जश्त्व सूत्र: पद के अन्त में स्थित झल् वर्णों (वर्ग के १,२,३,४ तथा श,ष,स,ह) के स्थान पर अपने वर्ग का तृतीय वर्ण (जश् — ग्, ज्, ड्, द्, ब्) हो जाता है।',
    exampleDeva: 'वाक् + ईशः = वागीशः · जगत् + ईशः = जगदीशः',
    exampleNoteEn: 'Part of the Tripādī (8.2–8.4), invisible to earlier rules per 8.2.1 (पूर्वत्रासिद्धम्).',
    exampleNoteHi: 'यह त्रिपादी (८.२–८.४) का सूत्र है, जो पूर्वत्रासिद्धम् (८.२.१) के नियम से अनुशासित है।',
  },
];

export const KAVYA_EXERCISES: KavyaVerseExercise[] = [
  {
    id: 'kavya-gita-2-47',
    sourceSa: 'श्रीमद्भगवद्गीता २.४७',
    sourceEn: 'Bhagavad Gītā 2.47',
    sourceHi: 'श्रीमद्भगवद्गीता २.४७',
    meterName: 'Anuṣṭup (Śloka)',
    shlokaDeva: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
    shlokaIast: 'karmaṇyevādhikāraste mā phaleṣu kadācana |\nmā karmaphalaheturbhūrmā te saṅgo\'stvakarmaṇi ||',
    padacchedaDeva: 'कर्मणि एव अधिकारः ते मा फलेषु कदाचन । मा कर्म-फल-हेतुः भूः मा ते सङ्गः अस्तु अकर्मणि ॥',
    alankaraEn: 'Anuprāsa (alliteration of मा & कर्म) with concise didactic parallelism.',
    alankaraHi: 'अनुप्रास तथा निषेधात्मक "मा" की आवृत्ति से गम्भीर उपदेश-शैली।',
    anvayaOrder: [
      { wordDeva: 'ते', iast: 'te', roleTag: 'Viśeṣaṇa', meaningEn: 'your (6th)', meaningHi: 'तुम्हारा' },
      { wordDeva: 'अधिकारः', iast: 'adhikāraḥ', roleTag: 'Kartā', meaningEn: 'jurisdiction / duty', meaningHi: 'अधिकार' },
      { wordDeva: 'कर्मणि', iast: 'karmaṇi', roleTag: 'Adhikaraṇa', meaningEn: 'in action alone', meaningHi: 'कर्म में' },
      { wordDeva: 'एव', iast: 'eva', roleTag: 'Avyaya', meaningEn: 'only / exclusively', meaningHi: 'ही' },
      { wordDeva: 'फलेषु', iast: 'phaleṣu', roleTag: 'Adhikaraṇa', meaningEn: 'in the fruits', meaningHi: 'फलों में' },
      { wordDeva: 'कदाचन', iast: 'kadācana', roleTag: 'Avyaya', meaningEn: 'at any time', meaningHi: 'कभी भी' },
      { wordDeva: 'मा', iast: 'mā', roleTag: 'Avyaya', meaningEn: 'never (prohibitive)', meaningHi: 'नहीं' },
    ],
    translationEn:
      'Your authority extends solely to action, never at any time to its fruits; neither be motivated by the fruit of action nor cling to inaction.',
    translationHi:
      'तुम्हारा अधिकार केवल कर्म करने में ही है, उसके फलों में कभी नहीं। तुम कर्मफल के हेतु मत बनो और न ही अकर्मण्यता में तुम्हारी आसक्ति हो।',
  },
  {
    id: 'kavya-raghuvamsha-1-1',
    sourceSa: 'रघुवंशम् १.१ (कालिदासः)',
    sourceEn: 'Kālidāsa · Raghuvaṃśa 1.1',
    sourceHi: 'कालिदास · रघुवंशम् १.१',
    meterName: 'Anuṣṭup (Śloka)',
    shlokaDeva: 'वागर्थाविव सम्पृक्तौ वागर्थप्रतिपत्तये ।\nजगतः पितरौ वन्दे पार्वतीपरमेश्वरौ ॥',
    shlokaIast: 'vāgarthāviva sampṛktau vāgarthapratipattaye |\njagataḥ pitarau vande pārvatīparameśvarau ||',
    padacchedaDeva: 'वाक्-अर्थौ इव सम्पृक्तौ वाक्-अर्थ-प्रतिपत्तये । जगतः पितरौ वन्दे पार्वती-परमेश्वरौ ॥',
    alankaraEn: 'Upamā (simile: united inseparably like speech वाक् and its meaning अर्थ).',
    alankaraHi: 'उपमा अलङ्कार (वाक् और अर्थ के समान नित्य-सम्पृक्त शिव-पार्वती की उपमा)।',
    anvayaOrder: [
      { wordDeva: 'वागर्थप्रतिपत्तये', iast: 'vāgarthapratipattaye', roleTag: 'Avyaya', meaningEn: 'for mastery of word & meaning', meaningHi: 'शब्द-अर्थ की सम्यक् प्राप्ति हेतु' },
      { wordDeva: 'वागर्थौ इव', iast: 'vāgarthau iva', roleTag: 'Viśeṣaṇa', meaningEn: 'like word and meaning', meaningHi: 'वाणी और अर्थ के समान' },
      { wordDeva: 'सम्पृक्तौ', iast: 'sampṛktau', roleTag: 'Viśeṣaṇa', meaningEn: 'inseparably united', meaningHi: 'नित्य मिले हुए' },
      { wordDeva: 'जगतः पितरौ', iast: 'jagataḥ pitarau', roleTag: 'Viśeṣaṇa', meaningEn: 'parents of the universe', meaningHi: 'जगत् के माता-पिता' },
      { wordDeva: 'पार्वतीपरमेश्वरौ', iast: 'pārvatīparameśvarau', roleTag: 'Karma', meaningEn: 'Pārvatī and Parameśvara', meaningHi: 'पार्वती और परमेश्वर को' },
      { wordDeva: 'वन्दे', iast: 'vande', roleTag: 'Kriyā', meaningEn: 'I bow to / salute', meaningHi: 'मैं वन्दना करता हूँ' },
    ],
    translationEn:
      'For the true attainment of word and meaning, I bow to Pārvatī and Parameśvara, parents of the universe, eternally united like word and meaning.',
    translationHi:
      'शब्द और अर्थ के सम्यक् ज्ञान के लिए, वाणी और अर्थ के समान नित्य-सम्पृक्त जगत् के माता-पिता पार्वती तथा परमेश्वर की मैं वन्दना करता हूँ।',
  },
  {
    id: 'kavya-nitishataka-19',
    sourceSa: 'नीतिशतकम् (भर्तृहरिः)',
    sourceEn: 'Bhartṛhari · Nīti Śatakam',
    sourceHi: 'भर्तृहरि · नीतिशतकम्',
    meterName: 'Śārdūlavikrīḍita',
    shlokaDeva: 'केयूराणि न भूषयन्ति पुरुषं हारा न चन्द्रोज्ज्वला\nन स्नानं न विलेपनं न कुसुमं नालङ्कृता मूर्धजाः ।\nवाण्येका समलङ्करोति पुरुषं या संस्कृता धार्यते\nक्षीयन्ते खलु भूषणानि सततं वाग्भूषणं भूषणम् ॥',
    shlokaIast: 'keyūrāṇi na bhūṣayanti puruṣaṃ hārā na candrojjvalā\nna snānaṃ na vilepanaṃ na kusumaṃ nālaṅkṛtā mūrdhajāḥ |\nvāṇyekā samalaṅkaroti puruṣaṃ yā saṃskṛtā dhāryate\nkṣīyante khalu bhūṣaṇāni satataṃ vāgbhūṣaṇaṃ bhūṣaṇam ||',
    padacchedaDeva: 'वाणि एका समलङ्करोति पुरुषम् या संस्कृता धार्यते । क्षीयन्ते खलु भूषणानि सततम् वाक्-भूषणम् भूषणम् ॥',
    alankaraEn: 'Rūpaka (metaphor: cultured speech वाग्भूषणम् is the enduring ornament) + Vyatireka.',
    alankaraHi: 'रूपक अलङ्कार (वाग्भूषणम् — वाणी रूपी आभूषण) एवं व्यतिरेक अलङ्कार।',
    anvayaOrder: [
      { wordDeva: 'या', iast: 'yā', roleTag: 'Viśeṣaṇa', meaningEn: 'which', meaningHi: 'जो' },
      { wordDeva: 'संस्कृता', iast: 'saṃskṛtā', roleTag: 'Viśeṣaṇa', meaningEn: 'refined / cultured', meaningHi: 'संस्कारयुक्त' },
      { wordDeva: 'वाणि एका', iast: 'vāṇi ekā', roleTag: 'Kartā', meaningEn: 'speech alone', meaningHi: 'एकमात्र वाणी' },
      { wordDeva: 'पुरुषम्', iast: 'puruṣam', roleTag: 'Karma', meaningEn: 'a person', meaningHi: 'मनुष्य को' },
      { wordDeva: 'समलङ्करोति', iast: 'samalaṅkaroti', roleTag: 'Kriyā', meaningEn: 'truly adorns', meaningHi: 'भलीभाँति अलङ्कृत करती है' },
    ],
    translationEn:
      'Neither armlets nor moon-bright necklaces adorn a person; refined speech alone truly adorns one. All external ornaments decay, whereas the ornament of speech endures forever.',
    translationHi:
      'न बाजूबन्द, न चन्द्रमा-से उज्ज्वल हार मनुष्य को शोभित करते हैं। केवल संस्कारयुक्त वाणी ही मनुष्य का सच्चा अलङ्कार है; अन्य सभी आभूषण नष्ट हो जाते हैं, वाग्भूषण ही शाश्वत भूषण है।',
  },
  {
    id: 'kavya-shakuntala-indravajra',
    sourceSa: 'अभिज्ञानशाकुन्तलम् ४.२२ (कालिदासः)',
    sourceEn: 'Kālidāsa · Indravajrā Sample',
    sourceHi: 'कालिदास · इन्द्रवज्रा छन्द उदाहरण',
    meterName: 'Indravajrā',
    shlokaDeva: 'अर्थो हि कन्या परकीय एव\nतामद्य सम्प्रेष्य परिग्रहीतुः ।\nजातो ममायं विशदः प्रकामं\nप्रत्यर्पितन्यास इवान्तरात्मा ॥',
    shlokaIast: 'artho hi kanyā parakīya eva\ntāmadya sampreṣya parigrahītuḥ |\njāto mamāyaṃ viśadaḥ prakāmaṃ\npratyarpitanyāsa ivāntarātmā ||',
    padacchedaDeva: 'अर्थः हि कन्या परकीयः एव । ताम् अद्य सम्प्रेष्य परिग्रहीतुः जातः मम अयम् विशदः प्रकामम् प्रत्यर्पित-न्यासः इव अन्तरात्मा ॥',
    alankaraEn: 'Upamā + Arthāntaranyāsa (comparing inner serenity to returning a sacred trust).',
    alankaraHi: 'उपमा तथा अर्थान्तरन्यास (धरोहर लौटाने के पश्चात् अन्तःकरण की निर्मलता की उपमा)।',
    anvayaOrder: [
      { wordDeva: 'कन्या', iast: 'kanyā', roleTag: 'Kartā', meaningEn: 'a daughter', meaningHi: 'कन्या' },
      { wordDeva: 'हि', iast: 'hi', roleTag: 'Avyaya', meaningEn: 'indeed', meaningHi: 'निश्चय ही' },
      { wordDeva: 'परकीयः', iast: 'parakīyaḥ', roleTag: 'Viśeṣaṇa', meaningEn: 'belonging to another', meaningHi: 'पराया' },
      { wordDeva: 'अर्थः', iast: 'arthaḥ', roleTag: 'Kartā', meaningEn: 'treasure / trust', meaningHi: 'धन (न्यास)' },
      { wordDeva: 'एव', iast: 'eva', roleTag: 'Avyaya', meaningEn: 'indeed', meaningHi: 'ही (है)' },
    ],
    translationEn:
      'A daughter is indeed a sacred trust held for another; having sent her today to her husband, my inner spirit feels exceedingly serene, as when a deposit is duly returned.',
    translationHi:
      'कन्या वस्तुतः पराया धन (धरोहर) ही है; आज उसे पतिगृह भेजकर मेरा अन्तःकरण धरोहर लौटा देने के समान अत्यन्त निर्मल और हल्का हो गया है।',
  },
];

export const AMARAKOSHA_ENTRIES: AmarakoshaEntry[] = [
  {
    id: 'amara-svarga-1',
    varga: 'Svarga',
    vargaSa: 'स्वर्गवर्गः',
    headwordDeva: 'स्वर्गः',
    headwordIast: 'svargaḥ',
    lingaSa: 'पुँल्लिङ्गः / अव्ययम् (स्वः)',
    lingaEn: 'Masculine (and indeclinable svaḥ)',
    lingaHi: 'पुँल्लिङ्ग (तथा अव्यय स्वः)',
    synonymsDeva: ['नाकः', 'त्रिदिवम्', 'त्रिदशालयः', 'सुरलोकः', 'द्यौः', 'दिवम्'],
    synonymsIast: ['nākaḥ', 'tridivam', 'tridaśālayaḥ', 'suralokaḥ', 'dyauḥ', 'divam'],
    verseLineDeva: 'स्वरव्ययं स्वर्गनाकत्रिदिवत्रिदशालयाः । सुरलोको द्योदिवौ द्वे स्त्रियां क्लीबे त्रिविष्टपम् ॥',
    meaningEn: 'Heaven, celestial realm, abode of the devas (where sorrow does not exist — na + aka).',
    meaningHi: 'स्वर्ग, देवलोक, नाक (जहाँ दुःख का अभाव हो), त्रिदिव, सुरलोक।',
  },
  {
    id: 'amara-vyoma-1',
    varga: 'Vyoma',
    vargaSa: 'व्योमवर्गः',
    headwordDeva: 'आकाशम्',
    headwordIast: 'ākāśam',
    lingaSa: 'नपुंसकलिङ्गम् / पुँल्लिङ्गः',
    lingaEn: 'Neuter (also Masculine)',
    lingaHi: 'नपुंसकलिङ्ग / पुँल्लिङ्ग',
    synonymsDeva: ['द्यौः', 'व्योम', 'पुष्करम्', 'अम्बरम्', 'नभः', 'अन्तरिक्षम्', 'गगनम्', 'खम्'],
    synonymsIast: ['dyauḥ', 'vyoma', 'puṣkaram', 'ambaram', 'nabhaḥ', 'antarikṣam', 'gaganam', 'kham'],
    verseLineDeva: 'द्योदिवौ द्वे स्त्रियामभ्रं व्योम पुष्करमम्बरम् । नभोऽन्तरिक्षं गगनमनन्तं सुरवर्त्म खम् ॥',
    meaningEn: 'Sky, firmament, space, ether, infinite expanse.',
    meaningHi: 'आकाश, व्योम, अम्बर, नभ, अन्तरिक्ष, गगन, अनन्त, ख।',
  },
  {
    id: 'amara-dik-1',
    varga: 'Dik',
    vargaSa: 'दिग्वर्गः',
    headwordDeva: 'दिक्',
    headwordIast: 'dik',
    lingaSa: 'स्त्रीलिङ्गः',
    lingaEn: 'Feminine (consonant-ending दिश्)',
    lingaHi: 'स्त्रीलिङ्ग (शकारान्त दिश्)',
    synonymsDeva: ['दिशा', 'ककुभ्', 'काष्ठा', 'आशा', 'हरित्'],
    synonymsIast: ['diśā', 'kakubh', 'kāṣṭhā', 'āśā', 'harit'],
    verseLineDeva: 'दिशस्तु ककुभः काष्ठा आशाश्च हरितश्च ताः । प्राच्यवाचीप्रतीच्यस्ताः पूर्वदक्षिणपश्चिमाः ॥',
    meaningEn: 'Cardinal direction, quarter of the horizon (Prācī = East, Avācī = South, Pratīcī = West, Udīcī = North).',
    meaningHi: 'दिशा, ककुभ्, काष्ठा, आशा, हरित् (प्राची=पूर्व, अवाची=दक्षिण, प्रतीची=पश्चिम, उदीची=उत्तर)।',
  },
  {
    id: 'amara-kala-1',
    varga: 'Kāla',
    vargaSa: 'कालवर्गः',
    headwordDeva: 'कालः',
    headwordIast: 'kālaḥ',
    lingaSa: 'पुँल्लिङ्गः',
    lingaEn: 'Masculine',
    lingaHi: 'पुँल्लिङ्ग',
    synonymsDeva: ['दिष्टः', 'अनेहा', 'समयः', 'वेला', 'अवसरः'],
    synonymsIast: ['diṣṭaḥ', 'anehā', 'samayaḥ', 'velā', 'avasaraḥ'],
    verseLineDeva: 'कालो दिष्टोऽप्यनेहापि समयोऽप्यथ पक्षतिः । प्रतिपद्द्वे इमे स्त्रीत्वे तदाद्यास्तिथयो द्वयोः ॥',
    meaningEn: 'Time, season, appointed hour, duration.',
    meaningHi: 'काल, समय, दिष्ट, अनेहा, वेला, अवसर।',
  },
  {
    id: 'amara-dhi-1',
    varga: 'Dhī',
    vargaSa: 'धीवर्गः',
    headwordDeva: 'बुद्धिः',
    headwordIast: 'buddhiḥ',
    lingaSa: 'स्त्रीलिङ्गः',
    lingaEn: 'Feminine',
    lingaHi: 'स्त्रीलिङ्ग',
    synonymsDeva: ['मनीषा', 'धिषणा', 'धीः', 'प्रज्ञा', 'शेमुषी', 'मतिः', 'मेधा', 'चेतना'],
    synonymsIast: ['manīṣā', 'dhiṣaṇā', 'dhīḥ', 'prajñā', 'śemuṣī', 'matiḥ', 'medhā', 'cetanā'],
    verseLineDeva: 'बुद्धिर्मनीषा धिषणा धीः प्रज्ञा शेमुषी मतिः । प्रेक्षोपलब्धिश्चित्संवित्प्रतिपज्ज्ञप्तिचेतनाः ॥',
    meaningEn: 'Intellect, discerning wisdom, retentive understanding, lucid comprehension.',
    meaningHi: 'बुद्धि, मनीषा, धिषणा, धी, प्रज्ञा, शेमुषी, मति, संवित्, चेतना।',
  },
  {
    id: 'amara-shabda-1',
    varga: 'Śabda',
    vargaSa: 'शब्दादिवर्गः',
    headwordDeva: 'वाक्',
    headwordIast: 'vāk',
    lingaSa: 'स्त्रीलिङ्गः',
    lingaEn: 'Feminine (चकारान्त वाच्)',
    lingaHi: 'स्त्रीलिङ्ग (चकारान्त वाच्)',
    synonymsDeva: ['ब्राह्मी', 'भारती', 'भाषा', 'गीः', 'वाणी', 'सरस्वती', 'व्याहारः', 'उक्तिः'],
    synonymsIast: ['brāhmī', 'bhāratī', 'bhāṣā', 'gīḥ', 'vāṇī', 'sarasvatī', 'vyāhāraḥ', 'uktiḥ'],
    verseLineDeva: 'ब्राह्मी तु भारती भाषा गीर्वाग्वानी सरस्वती । व्याहार उक्तिर्लपितं भाषितं वचनं वचः ॥',
    meaningEn: 'Speech, articulate utterance, sacred language, eloquence, Goddess Sarasvatī.',
    meaningHi: 'वाक्, ब्राह्मी, भारती, भाषा, गीः, वाणी, सरस्वती, उक्ति, वचन।',
  },
  {
    id: 'amara-nr-1',
    varga: 'Nṛ',
    vargaSa: 'मनुष्यवर्गः',
    headwordDeva: 'मनुष्यः',
    headwordIast: 'manuṣyaḥ',
    lingaSa: 'पुँल्लिङ्गः',
    lingaEn: 'Masculine',
    lingaHi: 'पुँल्लिङ्ग',
    synonymsDeva: ['मानुषः', 'मर्त्यः', 'मनुजः', 'मानवः', 'नरः', 'पुमान्', 'जनः'],
    synonymsIast: ['mānuṣaḥ', 'martyaḥ', 'manujaḥ', 'mānavaḥ', 'naraḥ', 'pumān', 'janaḥ'],
    verseLineDeva: 'मनुष्या मानुषा मर्त्या मनुजा मानवा नराः । स्युः पुमांसः पञ्चजनाः पुरुषाः पूरुषा नरः ॥',
    meaningEn: 'Human being, descendant of Manu, mortal person.',
    meaningHi: 'मनुष्य, मानुष, मर्त्य, मनुज, मानव, नर, पुरुष।',
  },
  {
    id: 'amara-vanaushadhi-1',
    varga: 'Vanauṣadhi',
    vargaSa: 'वनौषधिवर्गः',
    headwordDeva: 'वृक्षः',
    headwordIast: 'vṛkṣaḥ',
    lingaSa: 'पुँल्लिङ्गः',
    lingaEn: 'Masculine',
    lingaHi: 'पुँल्लिङ्ग',
    synonymsDeva: ['महीरुहः', 'शाखी', 'विटपी', 'पादपः', 'तरुः', 'अनोकहः', 'द्रुमः', 'अगमः'],
    synonymsIast: ['mahīruhaḥ', 'śākhī', 'viṭapī', 'pādapaḥ', 'taruḥ', 'anokahaḥ', 'drumaḥ', 'agamaḥ'],
    verseLineDeva: 'वृक्षो महीरुहः शाखी विटपी पादपस्तरुः । अनोकहः कुटः शालः पलाशी द्रुद्रुमागमाः ॥',
    meaningEn: 'Tree (earth-born mahīruha, root-drinker pādapa, branch-bearer śākhin).',
    meaningHi: 'वृक्ष, महीरुह, शाखी, विटपी, पादप (जड़ों से जल पीने वाला), तरु, द्रुम।',
  },
];

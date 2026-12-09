export type PanchangaLimb =
  | 'mula_shuddhi'
  | 'padaccheda_sandhi'
  | 'prakriya_rupa'
  | 'anvaya_karaka'
  | 'artha_kosa';

export interface CurriculumDrill {
  id: string;
  kind: 'sandhi' | 'pratyahaara' | 'vibhakti' | 'sutra_cloze' | 'anvaya' | 'dictation' | 'kosa';
  limb?: PanchangaLimb;
  shalaka?: 1 | 2 | 3 | 4 | 5;
  promptSa: string;
  promptIast: string;
  promptEn: string;
  promptHi: string;
  expectedAnswer: string;
  acceptedAnswers: string[];
  sutraRef: string;
  tikaEn: string;
  tikaHi: string;
  anuvritti: string[];
  choices?: string[];
}

export interface ParadigmRow {
  labelSa: string;
  labelEn: string;
  labelHi: string;
  forms: string[];
}

export interface CurriculumWeek {
  weekNumber: number;
  sopanaNumber: 1 | 2 | 3 | 4 | 5;
  sanskritTitle: string;
  iastTitle: string;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  pathasaraEn: string;
  pathasaraHi: string;
  keyTextSource: string;
  sutraCount: number;
  prerequisiteWeeks: number[];
  paradigmTable: ParadigmRow[];
  drills: CurriculumDrill[];
}

export interface SopanaMeta {
  sopanaNumber: 1 | 2 | 3 | 4 | 5;
  weeksRange: string;
  sanskritName: string;
  iastName: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
}

export const SOPANAS: SopanaMeta[] = [
  {
    sopanaNumber: 1,
    weeksRange: '1–10',
    sanskritName: 'प्रथम-सोपानम्',
    iastName: 'Prathama-Sopāna',
    titleEn: 'Śikṣā, Devanāgarī & Saṃbhāṣaṇam',
    titleHi: 'शिक्षा, देवनागरी एवं सम्भाषणम्',
    descriptionEn:
      'Uccāraṇa-sthāna articulation, 14 Māheśvara Sūtras, Pratyāhāras, direct-method spoken dialogues, 30 Subhāṣitas, core Ajanta Śabdarūpas, pronouns, 5 Lakāras, and 22 Upasargas.',
    descriptionHi:
      'उच्चारण-स्थान, १४ माहेश्वर सूत्र, प्रत्याहार, प्रत्यक्ष सम्भाषण, ३० सुभाषित, अजन्त शब्दरूप, सर्वनाम, ५ मुख्य लकार एवं २२ उपसर्ग।',
  },
  {
    sopanaNumber: 2,
    weeksRange: '11–20',
    sanskritName: 'द्वितीय-सोपानम्',
    iastName: 'Dvitīya-Sopāna',
    titleEn: 'Amarakośa, Kāraka & Epic Prose',
    titleHi: 'अमरकोशः, कारकम् एवं आर्ष-गद्यम्',
    descriptionEn:
      'Amarakośa Vargas via FSRS, Pāṇinian Kāraka syntax, Kartari/Karmani/Bhāve Prayoga, essential Kṛdantas, unadapted Pañcatantra prose, and Saṃkṣepa Rāmāyaṇam (100 ślokas).',
    descriptionHi:
      'अमरकोश वर्ग स्मरण, पाणिनीय कारक-प्रकरण, कर्तरि-कर्मणि-भावे प्रयोग, प्रमुख कृदन्त, पञ्चतन्त्र गद्य एवं सङ्क्षेपरामायणम् (१०० श्लोक)।',
  },
  {
    sopanaNumber: 3,
    weeksRange: '21–32',
    sanskritName: 'तृतीय-सोपानम्',
    iastName: 'Tṛtīya-Sopāna',
    titleEn: 'Laghu Siddhānta Kaumudī (Sandhi, Subanta & Tiṅanta)',
    titleHi: 'लघुसिद्धान्तकौमुदी (सन्धिः, सुबन्तं तिङन्तं च)',
    descriptionEn:
      'Varadarāja’s Saṃjñā & Paribhāṣā sūtras, complete Ac/Hal/Visarga Sandhi, Halanta consonant stems, Parasmaipada/Ātmanepada roots, Ṇic causatives, and Bhagavad Gītā Chapters 1–3 Pada-paricaya.',
    descriptionHi:
      'वरदराजप्रणीत संज्ञा-परिभाषा सूत्र, सम्पूर्ण अच्-हल्-विसर्ग सन्धि, हलन्त शब्दरूप, परस्मैपदी-आत्मनेपदी धातु, णिजन्त तथा भगवद्गीता अध्याय १–३ पदपरिचय।',
  },
  {
    sopanaNumber: 4,
    weeksRange: '33–42',
    sanskritName: 'चतुर्थ-सोपानम्',
    iastName: 'Caturtha-Sopāna',
    titleEn: 'Classical Kāvya Anvaya, Chandas & Alaṅkāra',
    titleHi: 'काव्यान्वयः, छन्दःशास्त्रम् अलङ्कारश्च',
    descriptionEn:
      'Deep Ślokānvaya reconstruction and Chandas meter scanning across Bhartṛhari’s Nīti Śatakam and Kālidāsa’s Raghuvaṃśa (Cantos 1–2), core Alaṅkāras, and Sarala-ṭīkā Sanskrit paraphrase.',
    descriptionHi:
      'भर्तृहरि के नीतिशतक तथा कालिदास के रघुवंशम् (सर्ग १–२) में श्लोकान्वय, छन्दःपरीक्षण, प्रमुख अलङ्कार एवं संस्कृत सरल-टीका लेखन।',
  },
  {
    sopanaNumber: 5,
    weeksRange: '43–52',
    sanskritName: 'पञ्चम-सोपानम्',
    iastName: 'Pañcama-Sopāna',
    titleEn: 'Aṣṭādhyāyī Architecture, Samāsa & Śalākā-Parīkṣā',
    titleHi: 'अष्टाध्यायी-संरचना, समासः शलाका-परीक्षा च',
    descriptionEn:
      'Direct Aṣṭādhyāyī Adhikāra, Anuvṛtti & Vipratiṣedha mechanics, full 6-fold Samāsa Vigraha-vākya, Taddhita & Strī-pratyaya, Taittirīya Upaniṣad (Śikṣāvallī), and the Śalākā-Parīkṣā capstone.',
    descriptionHi:
      'अष्टाध्यायी के अधिकार-अनुवृत्ति-विप्रतिषेध नियम, षड्विध समास-विग्रह, तद्धित-स्त्रीप्रत्यय, तैत्तिरीयोपनिषद् (शिक्षावल्ली) एवं अन्तिम शलाका-परीक्षा।',
  },
];

interface RawWeekSpec {
  w: number;
  s: 1 | 2 | 3 | 4 | 5;
  sa: string;
  iast: string;
  en: string;
  hi: string;
  src: string;
  sutras: number;
  prereq: number[];
  psEn: string;
  psHi: string;
  paradigm: ParadigmRow[];
  drills: CurriculumDrill[];
}

const RAW_52_WEEKS: RawWeekSpec[] = [
  // ==================== STAGE 1: WEEKS 1-10 ====================
  {
    w: 1, s: 1,
    sa: 'उच्चारणस्थानानि प्रयत्नाश्च', iast: 'Uccāraṇa-sthānāni Prayatnāśca',
    en: 'Articulatory Phonetics (Śikṣā) & Devanāgarī Precision',
    hi: 'उच्चारण-स्थान, प्रयत्न एवं शुद्ध देवनागरी उच्चारण',
    src: 'Pāṇinīya Śikṣā', sutras: 8, prereq: [],
    psEn: 'Sanskrit phonology maps every sound to exact anatomical loci (Kaṇṭha, Tālu, Mūrdhan, Danta, Oṣṭha, Nāsikā) and two efforts (Ābhyantara & Bāhya Prayatna). Unlike modern Hindi, every word-final inherent अ (akāra) is fully pronounced unless closed by a halanta (्), and final visarga (ः) carries a gentle echo of the preceding vowel.',
    psHi: 'पाणिनीय शिक्षा में प्रत्येक वर्ण का उच्चारण-स्थान (कण्ठ, तालु, मूर्धा, दन्त, ओष्ठ, नासिका) तथा आभ्यन्तर-बाह्य प्रयत्न सुनिश्चित है। हिन्दी के विपरीत संस्कृत में अकारान्त शब्दों के अन्त का "अ" पूर्ण उच्चरित होता है (राम ≠ राम्) और पदान्त विसर्ग (ः) का स्पष्ट उच्चारण अनिवार्य है।',
    paradigm: [
      { labelSa: 'कण्ठ्यः', labelEn: 'Velar / Throat', labelHi: 'कण्ठ', forms: ['अ आ', 'क ख ग घ ङ', 'ह ः'] },
      { labelSa: 'तालव्यः', labelEn: 'Palatal', labelHi: 'तालु', forms: ['इ ई', 'च छ ज झ ञ', 'य श'] },
      { labelSa: 'मूर्धन्यः', labelEn: 'Retroflex', labelHi: 'मूर्धा', forms: ['ऋ ॠ', 'ट ठ ड ढ ण', 'र ष'] },
      { labelSa: 'दन्त्यः', labelEn: 'Dental', labelHi: 'दन्त', forms: ['ऌ', 'त थ द ध न', 'ल स'] },
    ],
    drills: [
      {
        id: 'w1-d1', kind: 'dictation',
        promptSa: 'रामः वनं गच्छति', promptIast: 'rāmaḥ vanaṃ gacchati',
        promptEn: 'Write the exact nominative singular of राम with mandatory final Visarga (do not omit ः).',
        promptHi: '"राम" का प्रथमा एकवचन शुद्ध विसर्ग (ः) सहित लिखें (हिन्दी की भाँति विसर्ग न छोड़ें)।',
        expectedAnswer: 'रामः', acceptedAnswers: ['रामः'], sutraRef: '8.3.15 खरवसानयोर्विसर्जनीयः',
        tikaEn: 'Masculine a-stem nominative singular terminates in visarga (ः).',
        tikaHi: 'अकारान्त पुँल्लिङ्ग प्रथमा एकवचन में विसर्ग (ः) अनिवार्य है।',
        anuvritti: ['पदस्य (8.1.16)'], choices: ['रामः', 'राम', 'राम्', 'रामं'],
      },
      {
        id: 'w1-d2', kind: 'dictation',
        promptSa: 'विषयः (श / ष / स भेदः)', promptIast: 'viṣayaḥ (ś / ṣ / s)',
        promptEn: 'Select the orthographically pure form with retroflex mūrdhanya ष्.',
        promptHi: 'मूर्धन्य "ष" से युक्त शुद्ध संस्कृत वर्तनी चुनें।',
        expectedAnswer: 'विषयः', acceptedAnswers: ['विषयः'], sutraRef: 'ऋटुरषाणां मूर्धा',
        tikaEn: 'After इ/उ, the sibilant is retroflex ष् (mūrdhanya), not dental स् or palatal श्.',
        tikaHi: 'इकार के अनन्तर यहाँ मूर्धन्य "ष" होता है, दन्त्य "स" या तालव्य "श" नहीं।',
        anuvritti: ['उच्चारणस्थानम्'], choices: ['विषयः', 'विसयः', 'विशयः', 'विषय'],
      },
      {
        id: 'w1-d3', kind: 'dictation',
        promptSa: 'अकार-पूर्णता (Schwa Retention)', promptIast: 'akāra-pūrṇatā',
        promptEn: 'Type the vocative singular of राम with full final inherent अ (no trailing halanta).',
        promptHi: '"राम" का सम्बोधन एकवचन लिखें — अन्तिम "अ" पूर्ण रखें (हलन्त न लगाएँ)।',
        expectedAnswer: 'राम', acceptedAnswers: ['राम'], sutraRef: 'Śikṣā · Akāra-pūrṇatā',
        tikaEn: 'In Sanskrit, राम ends in a full short vowel अ, whereas राम् is an ungrammatical consonant stop.',
        tikaHi: 'संस्कृत में "राम" अकारान्त है; हिन्दी के प्रभाव से "राम्" लिखना या पढ़ना अशुद्ध है।',
        anuvritti: ['सम्बोधने च'], choices: ['राम', 'राम्', 'रामः', 'रामम्'],
      },
    ],
  },
  {
    w: 2, s: 1,
    sa: 'माहेश्वरसूत्राणि प्रत्याहाराश्च', iast: 'Māheśvara-Sūtrāṇi Pratyāhārāśca',
    en: 'The 14 Māheśvara Sūtras & Pratyāhāra Algebra',
    hi: 'चतुर्दश माहेश्वर सूत्र एवं प्रत्याहार निर्माण',
    src: 'Aṣṭādhyāyī · Pratyāhāra Sūtras', sutras: 14, prereq: [1],
    psEn: 'Pāṇini organizes the entire Sanskrit phoneme inventory into 14 aphoristic sequences ending in halanta It-markers (ण्, क्, ङ्, च्...). By combining any phoneme with a later It-marker (1.1.71 आदिरन्त्येन सहेता), Pāṇini generates compact sets called Pratyāhāras: अच् (all vowels), हल् (all consonants), इक् (i, u, ṛ, ḷ), यण् (y, v, r, l).',
    psHi: 'आचार्य पाणिनि ने समस्त संस्कृत वर्णमाला को १४ माहेश्वर सूत्रों में निबद्ध किया है। "आदिरन्त्येन सहेता" (१.१.७१) से किसी आदि वर्ण को अन्तिम इत्-संज्ञक वर्ण के साथ जोड़ने पर प्रत्याहार बनता है — जैसे अच् (सभी स्वर), हल् (सभी व्यञ्जन), इक् (इ, उ, ऋ, ऌ), यण् (य्, व्, र्, ल्)।',
    paradigm: [
      { labelSa: 'अच् (1–4)', labelEn: 'All Vowels', labelHi: 'समस्त स्वर', forms: ['अ इ उ', 'ऋ ऌ', 'ए ओ', 'ऐ औ'] },
      { labelSa: 'इक् (1–2)', labelEn: 'Simple non-a vowels', labelHi: 'इक् प्रत्याहार', forms: ['इ', 'उ', 'ऋ', 'ऌ'] },
      { labelSa: 'यण् (5–6)', labelEn: 'Semivowels', labelHi: 'अन्तःस्थ वर्ण', forms: ['य्', 'व्', 'र्', 'ल्'] },
      { labelSa: 'जश् (10)', labelEn: 'Voiced unaspirated stops', labelHi: 'वर्ग तृतीय वर्ण', forms: ['ज्', 'ब्', 'ग्', 'ड्', 'द्'] },
    ],
    drills: [
      {
        id: 'w2-d1', kind: 'pratyahaara',
        promptSa: 'अइउण् · ऋऌक् · एओङ् · ऐऔच्', promptIast: 'a i u ṇ · ṛ ḷ k · e o ṅ · ai au c',
        promptEn: 'Which Pratyāhāra denotes all 9 Sanskrit vowels (Svaras)?',
        promptHi: 'समस्त नौ संस्कृत स्वरों का बोधक प्रत्याहार कौन-सा है?',
        expectedAnswer: 'अच्', acceptedAnswers: ['अच्', 'ac'], sutraRef: '1.1.71 आदिरन्त्येन सहेता',
        tikaEn: 'Starts at अ (Sūtra 1) and closes at It-marker च् (Sūtra 4).',
        tikaHi: 'प्रथम सूत्र के "अ" से चतुर्थ सूत्र के इत् "च्" तक — अच्।',
        anuvritti: ['स्वस्य रूपम् (1.1.68)'], choices: ['अच्', 'हल्', 'अक्', 'एच्'],
      },
      {
        id: 'w2-d2', kind: 'pratyahaara',
        promptSa: 'हयवरट् · लण्', promptIast: 'ha ya va ra ṭ · la ṇ',
        promptEn: 'Which Pratyāhāra collects the four semivowels य्, व्, र्, ल्?',
        promptHi: 'चारों अन्तःस्थ वर्णों (य्, व्, र्, ल्) का प्रत्याहार लिखें।',
        expectedAnswer: 'यण्', acceptedAnswers: ['यण्', 'yaR'], sutraRef: '6.1.77 इको यणचि',
        tikaEn: 'Starts at य (Sūtra 5) and ends at ण् (Sūtra 6), excluding intermediate ट्.',
        tikaHi: 'पाँचवें सूत्र के "य" से छठे सूत्र के "ण्" तक — यण् (बीच का ट् इत् होने से लुप्त)।',
        anuvritti: ['आदिरन्त्येन सहेता'], choices: ['यण्', 'इक्', 'जश्', 'खर्'],
      },
      {
        id: 'w2-d3', kind: 'pratyahaara',
        promptSa: 'एओङ् · ऐऔच्', promptIast: 'e o ṅ · ai au c',
        promptEn: 'Which Pratyāhāra encompasses the four diphthongs ए, ओ, ऐ, औ?',
        promptHi: 'चारों सन्ध्यक्षर (ए, ओ, ऐ, औ) किस प्रत्याहार में आते हैं?',
        expectedAnswer: 'एच्', acceptedAnswers: ['एच्', 'ec'], sutraRef: '6.1.78 एचोऽयवायावः',
        tikaEn: 'Spans Sūtra 3 (ए ओ ङ्) through Sūtra 4 (ऐ औ च्).',
        tikaHi: 'तृतीय सूत्र के "ए" से चतुर्थ सूत्र के "च्" तक — एच्।',
        anuvritti: ['अचि (6.1.77)'], choices: ['एच्', 'ऐच्', 'एङ्', 'अक्'],
      },
    ],
  },
  {
    w: 3, s: 1,
    sa: 'संयुक्ताक्षरलेखनं सम्भाषणपरिचयश्च', iast: 'Saṃyuktākṣara-Lekhanam & Saṃbhāṣaṇam',
    en: 'Devanāgarī Conjuncts & Direct-Method Conversation',
    hi: 'संयुक्ताक्षर लेखन एवं प्रत्यक्ष सम्भाषण परिचय',
    src: 'Saṃbhāṣaṇa-Sāra', sutras: 4, prereq: [1, 2],
    psEn: 'Master high-frequency ligatures (क्ष = क्+ष, त्र = त्+र, ज्ञ = ज्+ञ, द्य = द्+य, श्र = श्+र) while speaking directly in Sanskrit: मम नाम..., भवतः नाम किम्?, एषः कः?, एषा का?, एतत् किम्?.',
    psHi: 'प्रमुख संयुक्ताक्षरों (क्ष = क्+ष, त्र = त्+र, ज्ञ = ज्+ञ, द्य = द्+य, श्र = श्+र) का शुद्ध विश्लेषण सीखते हुए प्रत्यक्ष संस्कृत सम्भाषण (मम नाम..., भवतः नाम किम्?) का अभ्यास करें।',
    paradigm: [
      { labelSa: 'पुँल्लिङ्गः', labelEn: 'Masculine Proximal/Distal', labelHi: 'पुँल्लिङ्ग निर्देश', forms: ['एषः (this)', 'सः (that)', 'कः (who?)'] },
      { labelSa: 'स्त्रीलिङ्गः', labelEn: 'Feminine Proximal/Distal', labelHi: 'स्त्रीलिङ्ग निर्देश', forms: ['एषा (this)', 'सा (that)', 'का (who?)'] },
      { labelSa: 'नपुंसकलिङ्गः', labelEn: 'Neuter Proximal/Distal', labelHi: 'नपुंसकलिङ्ग निर्देश', forms: ['एतत् (this)', 'तत् (that)', 'किम् (what?)'] },
    ],
    drills: [
      {
        id: 'w3-d1', kind: 'dictation',
        promptSa: 'क् + ष् + अ = ?', promptIast: 'k + ṣ + a = ?',
        promptEn: 'Identify the conjunct ligature formed by क् + ष् + अ.',
        promptHi: 'क् + ष् + अ के संयोग से कौन-सा संयुक्ताक्षर बनता है?',
        expectedAnswer: 'क्ष', acceptedAnswers: ['क्ष'], sutraRef: '1.1.7 हलोऽनन्तराः संयोगः',
        tikaEn: 'क्ष is a conjunct of velar क् and retroflex ष्, never a separate independent letter.',
        tikaHi: 'क्ष कोई स्वतन्त्र वर्ण नहीं, अपितु क् + ष् का संयुक्ताक्षर है।',
        anuvritti: ['संयोगसंज्ञा'], choices: ['क्ष', 'त्र', 'ज्ञ', 'श्र'],
      },
      {
        id: 'w3-d2', kind: 'vibhakti',
        promptSa: '___ नाम शारदा अस्ति। (My name is Śāradā)', promptIast: '___ nāma śāradā asti.',
        promptEn: 'Fill the 6th-case singular pronoun for "my" (अस्मद् षष्ठी एकवचन).',
        promptHi: '"मेरा नाम शारदा है" — रिक्त स्थान में अस्मद् षष्ठी एकवचन भरें।',
        expectedAnswer: 'मम', acceptedAnswers: ['मम'], sutraRef: '7.2.96 तवममौ ङसि',
        tikaEn: 'मम is the genitive singular of अस्मद् (I).',
        tikaHi: 'अस्मद् सर्वनाम का षष्ठी एकवचन रूप "मम" होता है।',
        anuvritti: ['अस्मदः'], choices: ['मम', 'अहम्', 'माम्', 'मयि'],
      },
    ],
  },
  {
    w: 4, s: 1,
    sa: 'लट्-लकारः सुभाषितसङ्ग्रहश्च', iast: 'Laṭ-Lakāra & Foundational Subhāṣitas',
    en: 'Present Tense (Laṭ-Lakāra) & 10 Core Subhāṣitas',
    hi: 'लट्-लकार (वर्तमानकाल) एवं १० आधारभूत सुभाषित',
    src: 'Subhāṣita-Ratna-Bhāṇḍāgāra', sutras: 6, prereq: [3],
    psEn: 'Verbs agree with their subject in Puruṣa (3rd Prathama, 2nd Madhyama, 1st Uttama) and Vacana (Eka, Dvi, Bahu): पठति / पठतः / पठन्ति; पठसि / पठथः / पठथ; पठामि / पठावः / पठामः.',
    psHi: 'लट्-लकार वर्तमानकाल की क्रिया का विधान करता है (३.२.१२३ वर्तमाने लट्)। कर्ता के पुरुष व वचन के अनुसार तिङ् प्रत्यय जुड़ते हैं: पठति, पठतः, पठन्ति; पठसि, पठथः, पठथ; पठामि, पठावः, पठामः।',
    paradigm: [
      { labelSa: 'प्रथमपुरुषः', labelEn: '3rd Person', labelHi: 'सः / तौ / ते', forms: ['पठति', 'पठतः', 'पठन्ति'] },
      { labelSa: 'मध्यमपुरुषः', labelEn: '2nd Person', labelHi: 'त्वम् / युवाम् / यूयम्', forms: ['पठसि', 'पठथः', 'पठथ'] },
      { labelSa: 'उत्तमपुरुषः', labelEn: '1st Person', labelHi: 'अहम् / आवाम् / वयम्', forms: ['पठामि', 'पठावः', 'पठामः'] },
    ],
    drills: [
      {
        id: 'w4-d1', kind: 'vibhakti',
        promptSa: 'अहं संस्कृतं ___ । (पठ् · लट्)', promptIast: 'ahaṃ saṃskṛtaṃ ___ (paṭh · laṭ)',
        promptEn: 'Conjugate पठ् in Uttama-puruṣa Ekavacana (Laṭ-lakāra).',
        promptHi: '"अहम्" कर्ता के साथ पठ् धातु का लट्-लकार उत्तमपुरुष एकवचन लिखें।',
        expectedAnswer: 'पठामि', acceptedAnswers: ['पठामि'], sutraRef: '3.2.123 वर्तमाने लट्',
        tikaEn: 'Before म्/व् endings (मिप्/वस्/मस्), the thematic अ lengthens to आ (7.3.101 अतो दीर्घो यञि).',
        tikaHi: 'अतो दीर्घो यञि (७.३.१०१) सूत्र से मिप्, वस्, मस् परे होने पर अकार को दीर्घ आ हो जाता है।',
        anuvritti: ['लस्य (3.4.77)'], choices: ['पठामि', 'पठति', 'पठसि', 'पठामः'],
      },
      {
        id: 'w4-d2', kind: 'anvaya',
        promptSa: 'विद्या ददाति विनयम्', promptIast: 'vidyā dadāti vinayam',
        promptEn: 'In "विद्या ददाति विनयम्", which word is the Karma (Direct Object)?',
        promptHi: '"विद्या ददाति विनयम्" में कर्मपद (द्वितीया विभक्ति) कौन-सा है?',
        expectedAnswer: 'विनयम्', acceptedAnswers: ['विनयम्'], sutraRef: '2.3.2 कर्मणि द्वितीया',
        tikaEn: 'विद्या (1st) is the Kartā; विनयम् (2nd) is the Karma receiving the action ददाति.',
        tikaHi: 'यहाँ "विद्या" कर्ता है और "विनयम्" द्वितीयान्त कर्मपद है।',
        anuvritti: ['अनभिहिते (2.3.1)'], choices: ['विनयम्', 'विद्या', 'ददाति', 'विनयः'],
      },
    ],
  },
  {
    w: 5, s: 1,
    sa: 'अजन्त-पुँल्लिङ्गः (राम, हरि, गुरु)', iast: 'Ajanta-Puṃliṅga (Rāma, Hari, Guru)',
    en: 'Masculine Vowel-Ending Declensions (Rāma, Hari, Guru)',
    hi: 'अजन्त पुँल्लिङ्ग शब्दरूप (राम, हरि, गुरु)',
    src: 'Śabdarūpāvalī', sutras: 8, prereq: [4],
    psEn: 'Master the three primary masculine vowel stems across all 7 Vibhaktis + Sambodhana: अकारान्त (रामः, रामम्, रामेण, रामाय, रामात्, रामस्य, रामे), इकारान्त (हरिः, हरिम्, हरिणा, हरये, हरेः, हरेः, हरौ), and उकारान्त (गुरुः, गुरुम्, गुरुणा, गुरवे, गुरोः, गुरोः, गुरौ).',
    psHi: 'अकारान्त (राम), इकारान्त (हरि) तथा उकारान्त (गुरु) पुँल्लिङ्ग शब्दों के सातों विभक्तियों व तीनों वचनों के रूप कण्ठस्थ करें। णत्व नियम (रामेण, हरिणा, गुरुणा) पर विशेष ध्यान दें।',
    paradigm: [
      { labelSa: 'प्रथमा / द्वितीया', labelEn: 'Nom / Acc (Sg)', labelHi: 'प्रथमा / द्वितीया (एक.)', forms: ['रामः / रामम्', 'हरिः / हरिम्', 'गुरुः / गुरुम्'] },
      { labelSa: 'तृतीया / चतुर्थी', labelEn: 'Ins / Dat (Sg)', labelHi: 'तृतीया / चतुर्थी (एक.)', forms: ['रामेण / रामाय', 'हरिणा / हरये', 'गुरुणा / गुरवे'] },
      { labelSa: 'षष्ठी / सप्तमी', labelEn: 'Gen / Loc (Sg)', labelHi: 'षष्ठी / सप्तमी (एक.)', forms: ['रामस्य / रामे', 'हरेः / हरौ', 'गुरोः / गुरौ'] },
    ],
    drills: [
      {
        id: 'w5-d1', kind: 'vibhakti',
        promptSa: 'गुरु (चतुर्थी एकवचन — नमः योगे)', promptIast: 'guru (4th singular — with namaḥ)',
        promptEn: 'Give the 4th-case (Caturthī) singular of गुरु used in "___ नमः".',
        promptHi: '"___ नमः" वाक्य हेतु "गुरु" का चतुर्थी एकवचन रूप लिखें।',
        expectedAnswer: 'गुरवे', acceptedAnswers: ['गुरवे'], sutraRef: '2.3.16 नमःस्वस्तिस्वाहास्वधालंवषड्योगाच्च',
        tikaEn: 'In u-stems, ङे triggers guṇa (उ→ओ) + अव् substitution: गुरु + ए → गुरवे.',
        tikaHi: 'नमः के योग में चतुर्थी होती है; घेर्ङिति (७.३.१११) से उ का गुण ओ तथा अवादेश होकर "गुरवे" बनता है।',
        anuvritti: ['चतुर्थी'], choices: ['गुरवे', 'गुरोः', 'गुरुणा', 'गुरौ'],
      },
      {
        id: 'w5-d2', kind: 'vibhakti',
        promptSa: 'राम (तृतीया एकवचन)', promptIast: 'rāma (3rd singular)',
        promptEn: 'Provide the exact 3rd-case singular of राम applying the ṇatva rule (र → ण).',
        promptHi: 'णत्व नियम का पालन करते हुए "राम" का तृतीया एकवचन लिखें।',
        expectedAnswer: 'रामेण', acceptedAnswers: ['रामेण'], sutraRef: '8.4.2 अट्कुप्वाङ्नुम्व्यवायेऽपि',
        tikaEn: 'र triggers retroflexion of dental न to ण across intervening vowels and labials (म).',
        tikaHi: 'रकार के कारण व्यवधान रहते हुए भी दन्त्य नकार का मूर्धन्य णकार होकर "रामेण" सिद्ध होता है।',
        anuvritti: ['रषाभ्यां नो णः समानपदे (8.4.1)'], choices: ['रामेण', 'रामेन', 'रामाय', 'रामस्य'],
      },
    ],
  },
  {
    w: 6, s: 1,
    sa: 'अजन्त-स्त्रीलिङ्गः नपुंसकलिङ्गश्च', iast: 'Ajanta-Strīliṅga & Napuṃsakaliṅga',
    en: 'Feminine (Latā, Nadī) & Neuter (Phala, Vāri) Stems',
    hi: 'अजन्त स्त्रीलिङ्ग (लता, नदी) एवं नपुंसकलिङ्ग (फल)',
    src: 'Śabdarūpāvalī', sutras: 6, prereq: [5],
    psEn: 'Feminine ā-stems (लता, लताम्, लतया, लतायै, लतायाः, लतायाम्) and ī-stems (नदी, नदीम्, नद्या, नद्यै, नद्याः, नद्याम्) contrast with neuter a-stems where 1st and 2nd cases are identical (फलम्, फले, फलानि) and 3rd–7th match masculine राम.',
    psHi: 'आकारान्त स्त्रीलिङ्ग (लता) एवं ईकारान्त स्त्रीलिङ्ग (नदी) के साथ अकारान्त नपुंसकलिङ्ग (फलम्, फले, फलानि) का तुलनात्मक अभ्यास करें। नपुंसकलिङ्ग में तृतीया से सप्तमी तक रूप पुँल्लिङ्गवत् चलते हैं।',
    paradigm: [
      { labelSa: 'लता (आ-स्त्री.)', labelEn: '1st / 3rd / 4th / 7th', labelHi: 'प्रथमा / तृतीया / चतुर्थी / सप्तमी', forms: ['लता', 'लतया', 'लतायै', 'लतायाम्'] },
      { labelSa: 'नदी (ई-स्त्री.)', labelEn: '1st / 3rd / 4th / 7th', labelHi: 'प्रथमा / तृतीया / चतुर्थी / सप्तमी', forms: ['नदी', 'नद्या', 'नद्यै', 'नद्याम्'] },
      { labelSa: 'फल (अ-नपुं.)', labelEn: '1st-2nd Sg / Du / Pl', labelHi: 'प्रथमा-द्वितीया तीनों वचन', forms: ['फलम्', 'फले', 'फलानि'] },
    ],
    drills: [
      {
        id: 'w6-d1', kind: 'vibhakti',
        promptSa: 'लता (सप्तमी एकवचन)', promptIast: 'latā (7th singular)',
        promptEn: 'Form the Locative singular (Saptamī) of लता ("on the creeper").',
        promptHi: '"लता" शब्द का सप्तमी एकवचन रूप लिखें।',
        expectedAnswer: 'लतायाम्', acceptedAnswers: ['लतायाम्'], sutraRef: '7.3.116 ङेराम्नद्याम्नीभ्यः',
        tikaEn: 'Ā-stem feminine nouns receive the augment याट् + आम् → लतायाम्.',
        tikaHi: 'आकारान्त स्त्रीलिङ्ग में याट् आगम और आम् आदेश होकर "लतायाम्" बनता है।',
        anuvritti: ['आप्-नदी-नीभ्यः'], choices: ['लतायाम्', 'लते', 'लतायाः', 'लतया'],
      },
    ],
  },
  {
    w: 7, s: 1,
    sa: 'सर्वनामशब्दाः (अस्मद्, युष्मद्, तद्, किम्)', iast: 'Sarvanāma-Śabdāḥ',
    en: 'Pronouns across Three Genders (Asmad, Yuṣmad, Tad, Kim)',
    hi: 'सर्वनाम शब्दरूप (अस्मद्, युष्मद्, तद्, एतद्, किम्)',
    src: 'Laghu Siddhānta · Sarvanāma', sutras: 6, prereq: [6],
    psEn: 'Personal pronouns अस्मद् (अहम्, आवाम्, वयम्) and युष्मद् (त्वम्, युवाम्, यूयम्) are gender-invariant, while demonstrative/interrogative pronouns तद्, एतद्, किम् inflect across masculine (सः/कः), feminine (सा/का), and neuter (तत्/किम्), featuring special pronominal endings like तस्मै, तस्मात्, तस्मिन्, तेषाम्.',
    psHi: 'अस्मद् व युष्मद् तीनों लिङ्गों में समान रहते हैं, जबकि तद्, एतद् और किम् के रूप तीनों लिङ्गों में पृथक् चलते हैं। सर्वनाम की विशिष्ट विभक्तियाँ (तस्मै, तस्मात्, तस्मिन्, तेषाम्) स्मरण रखें।',
    paradigm: [
      { labelSa: 'अस्मद्', labelEn: '1st / 2nd / 3rd / 6th (Sg)', labelHi: 'प्रथमा / द्वितीया / तृतीया / षष्ठी', forms: ['अहम्', 'माम्', 'मया', 'मम'] },
      { labelSa: 'युष्मद्', labelEn: '1st / 2nd / 3rd / 6th (Sg)', labelHi: 'प्रथमा / द्वितीया / तृतीया / षष्ठी', forms: ['त्वम्', 'त्वाम्', 'त्वया', 'तव'] },
      { labelSa: 'तद् (पुँ.)', labelEn: '1st / 4th / 5th / 7th (Sg)', labelHi: 'प्रथमा / चतुर्थी / पञ्चमी / सप्तमी', forms: ['सः', 'तस्मै', 'तस्मात्', 'तस्मिन्'] },
    ],
    drills: [
      {
        id: 'w7-d1', kind: 'vibhakti',
        promptSa: 'तद् पुँल्लिङ्ग · चतुर्थी एकवचन ("to him")', promptIast: 'tad masc · 4th singular',
        promptEn: 'Give the Dative singular of masculine तद्.',
        promptHi: 'पुँल्लिङ्ग "तद्" का चतुर्थी एकवचन रूप लिखें।',
        expectedAnswer: 'तस्मै', acceptedAnswers: ['तस्मै'], sutraRef: '7.1.14 सर्वनाम्नः स्मै',
        tikaEn: 'By 7.1.14, pronominal 4th singular takes स्मै rather than nominal आय.',
        tikaHi: 'सर्वनाम्नः स्मै (७.१.१४) से सर्वनाम के चतुर्थी एकवचन में "स्मै" आदेश होता है।',
        anuvritti: ['अतः (7.1.9)'], choices: ['तस्मै', 'ताय', 'तस्मात्', 'तस्मिन्'],
      },
    ],
  },
  {
    w: 8, s: 1,
    sa: 'लृट्-लकारः लङ्-लकारश्च', iast: 'Lṛṭ (Future) & Laṅ (Imperfect Past)',
    en: 'Future (Lṛṭ) & Past (Laṅ) Tense Conjugation',
    hi: 'लृट्-लकार (भविष्यत्काल) एवं लङ्-लकार (अनद्यतन भूतकाल)',
    src: 'Tiṅanta-Prakaraṇa', sutras: 6, prereq: [7],
    psEn: 'Lṛṭ-lakāra expresses future action using the suffix स्य/इष्य (पठिष्यति, गमिष्यति). Laṅ-lakāra marks past action by prefixing the augment अ- (अट्) before the verbal stem and using secondary endings (अपठत्, अपठताम्, अपठन्).',
    psHi: 'भविष्यत्काल हेतु लृट्-लकार में स्य/इष्य जुड़ता है (पठिष्यति, गमिष्यति)। अनद्यतन भूतकाल हेतु लङ्-लकार में धातु से पूर्व "अ" (अट् आगम) जुड़ता है (अपठत्, अपठताम्, अपठन्)।',
    paradigm: [
      { labelSa: 'लृट् (भविष्यत्)', labelEn: '3rd Sg / Du / Pl', labelHi: 'प्रथमपुरुष तीनों वचन', forms: ['पठिष्यति', 'पठिष्यतः', 'पठिष्यन्ति'] },
      { labelSa: 'लङ् (भूतकाल)', labelEn: '3rd Sg / Du / Pl', labelHi: 'प्रथमपुरुष तीनों वचन', forms: ['अपठत्', 'अपठताम्', 'अपठन्'] },
    ],
    drills: [
      {
        id: 'w8-d1', kind: 'vibhakti',
        promptSa: 'छात्रः ह्यः ग्रन्थम् ___ । (पठ् · लङ्)', promptIast: 'chātraḥ hyaḥ grantham ___ (paṭh · laṅ)',
        promptEn: 'Conjugate पठ् in Laṅ-lakāra (past) 3rd person singular.',
        promptHi: '"छात्र ने कल ग्रन्थ पढ़ा" — पठ् का लङ्-लकार प्रथमपुरुष एकवचन लिखें।',
        expectedAnswer: 'अपठत्', acceptedAnswers: ['अपठत्'], sutraRef: '3.2.111 अनद्यतने लङ् / 6.4.71 लुङ्लङ्लृङ्क्ष्वडुदात्तः',
        tikaEn: 'Prefix अ- augment and attach secondary 3rd singular ending -त् (note final halanta!).',
        tikaHi: 'अट् आगम (अ-) तथा पदान्त हलन्त त् के साथ "अपठत्" रूप सिद्ध होता है।',
        anuvritti: ['भूते (3.2.84)'], choices: ['अपठत्', 'अपठत', 'पठति', 'अपठन्'],
      },
    ],
  },
  {
    w: 9, s: 1,
    sa: 'लोट्-लकारः विधिलिङ् च', iast: 'Loṭ (Imperative) & Vidhiliṅ (Potential)',
    en: 'Imperative (Loṭ) & Optative / Potential (Vidhiliṅ)',
    hi: 'लोट्-लकार (आज्ञा/प्रार्थना) एवं विधिलिङ् (चाहिए अर्थ)',
    src: 'Tiṅanta-Prakaraṇa', sutras: 6, prereq: [8],
    psEn: 'Loṭ-lakāra issues commands, blessings, and polite requests (पठतु, पठ, पठानि — e.g. सत्यं वद, धर्मं चर). Vidhiliṅ expresses injunction, ethical duty, or possibility ("should / may": पठेत्, पठेताम्, पठेयुः).',
    psHi: 'आज्ञा, आशीर्वाद और प्रार्थना में लोट्-लकार होता है (सत्यं वद, धर्मं चर, भवान् पठतु)। विधि, निमन्त्रण व "चाहिए" अर्थ में विधिलिङ् का प्रयोग होता है (पठेत्, पठेताम्, पठेयुः)।',
    paradigm: [
      { labelSa: 'लोट् (आज्ञा)', labelEn: '3rd / 2nd / 1st Sg', labelHi: 'प्रथम / मध्यम / उत्तम (एक.)', forms: ['पठतु', 'पठ', 'पठानि'] },
      { labelSa: 'विधिलिङ्', labelEn: '3rd / 2nd / 1st Sg', labelHi: 'प्रथम / मध्यम / उत्तम (एक.)', forms: ['पठेत्', 'पठेः', 'पठेयम्'] },
    ],
    drills: [
      {
        id: 'w9-d1', kind: 'vibhakti',
        promptSa: 'शिष्यः नित्यं स्वाध्यायं ___ । (पठ् · विधिलिङ्)', promptIast: 'śiṣyaḥ nityaṃ svādhyāyaṃ ___ (vidhiliṅ)',
        promptEn: 'Give Vidhiliṅ 3rd singular of पठ् ("The student should study daily").',
        promptHi: '"शिष्य को नित्य स्वाध्याय पढ़ना चाहिए" — पठ् का विधिलिङ् प्रथमपुरुष एकवचन लिखें।',
        expectedAnswer: 'पठेत्', acceptedAnswers: ['पठेत्'], sutraRef: '3.3.161 विधिनिमन्त्रणामन्त्रणाधीष्टसंप्रश्नप्रार्थनेषु लिङ्',
        tikaEn: 'Vidhiliṅ 3rd singular ends in -एत् with explicit halanta.',
        tikaHi: 'विधिलिङ् प्रथमपुरुष एकवचन में हलन्त "पठेत्" बनता है।',
        anuvritti: ['लिङ्'], choices: ['पठेत्', 'पठतु', 'अपठत्', 'पठेः'],
      },
    ],
  },
  {
    w: 10, s: 1,
    sa: 'द्वाविंशतिः उपसर्गाः सुभाषितपारायणं च', iast: '22 Upasargas & Stage 1 Subhāṣita Review',
    en: 'The 22 Upasargas (Verbal Prefixes) & 30 Subhāṣitas Synthesis',
    hi: '२२ उपसर्ग एवं प्रथम-सोपान ३० सुभाषित समाहार',
    src: 'Aṣṭādhyāyī 1.4.59 · Subhāṣitāni', sutras: 5, prereq: [9],
    psEn: 'The 22 Upasargas (प्र, परा, अप, सम्, अनु, अव, निस्, निर्, दुस्, दुर्, वि, आङ्, नि, अधि, अपि, अति, सु, उत्, अभि, प्रति, परि, उप) transform verbal root semantics dramatically: हृ (to take) → प्रहर्ति (strikes), आहरति (brings), संहरति (destroys), विहरति (roams), परिहरति (avoids).',
    psHi: 'उपसर्गेण धात्वर्थो बलादन्यत्र नीयते — प्र, परा, अप, सम्, अनु आदि २२ उपसर्ग धातु के अर्थ को परिवर्तित कर देते हैं, जैसे "हृ" धातु से प्रहरति (प्रहार करता है), आहरति (लाता है), विहरति (भ्रमण करता है)।',
    paradigm: [
      { labelSa: 'गम् (जाना)', labelEn: 'With आ / अनु / प्रति / अव', labelHi: 'आ / अनु / प्रति / अव योग', forms: ['आगच्छति (comes)', 'अनुगच्छति (follows)', 'अवगच्छति (understands)'] },
      { labelSa: 'हृ (हरण)', labelEn: 'With प्र / आ / वि / परि', labelHi: 'प्र / आ / वि / परि योग', forms: ['प्रहरति', 'आहरति', 'विहरति', 'परिहरति'] },
    ],
    drills: [
      {
        id: 'w10-d1', kind: 'sandhi',
        promptSa: 'उपसर्गः "आ" + गच्छति', promptIast: 'ā + gacchati',
        promptEn: 'Which prefixed verb means "understands / comprehends" using अव + गच्छति?',
        promptHi: '"अव" उपसर्ग + "गच्छति" से "समझता है" अर्थ वाला क्रियापद लिखें।',
        expectedAnswer: 'अवगच्छति', acceptedAnswers: ['अवगच्छति'], sutraRef: '1.4.59 उपसर्गाः क्रियायोगे',
        tikaEn: 'अव + गम् denotes intellectual comprehension ("understands").',
        tikaHi: 'अव उपसर्ग के योग में गम् धातु का अर्थ "समझना / जानना" हो जाता है।',
        anuvritti: ['प्रादयः (1.4.58)'], choices: ['अवगच्छति', 'आगच्छति', 'निर्गच्छति', 'अनुगच्छति'],
      },
    ],
  },

  // ==================== STAGE 2: WEEKS 11-20 ====================
  {
    w: 11, s: 2,
    sa: 'अमरकोशः — स्वर्ग-व्योम-दिग्वर्गाः', iast: 'Amarakośa: Svarga, Vyoma & Dik Vargas',
    en: 'Amarakośa Lexicon I (Celestial, Sky & Direction Vargas)',
    hi: 'अमरकोशः १ — स्वर्ग, व्योम एवं दिग्वर्ग',
    src: 'Amarakośa · Kāṇḍa 1', sutras: 6, prereq: [10],
    psEn: 'Amarasimha’s Nāmaliṅgānuśāsanam (Amarakośa) teaches vocabulary together with grammatical gender (Liṅga) in metered Anuṣṭup verses. Memorize synonym clusters for Svarga (स्वर्ग, नाक, त्रिदिव), Vyoma (व्योम, अम्बर, नभः, गगनम्), and Dik (प्राची, अवाची, प्रतीची, उदीची).',
    psHi: 'अमरसिंह विरचित अमरकोश (नामलिङ्गानुशासनम्) श्लोकबद्ध पर्यायवाची तथा लिङ्गज्ञान का अद्वितीय ग्रन्थ है। इस सप्ताह स्वर्गवर्ग, व्योमवर्ग और दिग्वर्ग के पर्याय-समूह FSRS द्वारा कण्ठस्थ करें।',
    paradigm: [
      { labelSa: 'व्योम (आकाश)', labelEn: 'Sky synonyms', labelHi: 'आकाश पर्याय', forms: ['व्योम', 'अम्बरम्', 'नभः', 'गगनम्', 'खम्'] },
      { labelSa: 'दिशः', labelEn: 'East/South/West/North', labelHi: 'चारों दिशाएँ', forms: ['प्राची', 'अवाची', 'प्रतीची', 'उदीची'] },
    ],
    drills: [
      {
        id: 'w11-d1', kind: 'dictation',
        promptSa: 'प्राची दिशा (Amarakośa · Dik-varga)', promptIast: 'prācī diśā',
        promptEn: 'Which Amarakośa synonym denotes the East direction?',
        promptHi: 'अमरकोश के दिग्वर्ग में पूर्व दिशा का पारिभाषिक शब्द कौन-सा है?',
        expectedAnswer: 'प्राची', acceptedAnswers: ['प्राची'], sutraRef: 'Amarakośa 1.3.1',
        tikaEn: 'प्राची = East, अवाची = South, प्रतीची = West, उदीची = North.',
        tikaHi: 'प्राची (पूर्व), अवाची (दक्षिण), प्रतीची (पश्चिम), उदीची (उत्तर)।',
        anuvritti: ['दिग्वर्गः'], choices: ['प्राची', 'प्रतीची', 'उदीची', 'अवाची'],
      },
    ],
  },
  {
    w: 12, s: 2,
    sa: 'अमरकोशः — काल-धी-शब्द-नृ-वनौषधिवर्गाः', iast: 'Amarakośa: Kāla, Dhī, Śabda, Nṛ & Vanauṣadhi',
    en: 'Amarakośa Lexicon II (Time, Intellect, Speech, Humanity & Flora)',
    hi: 'अमरकोशः २ — काल, धी, शब्द, नृ एवं वनौषधिवर्ग',
    src: 'Amarakośa · Kāṇḍa 1–2', sutras: 6, prereq: [11],
    psEn: 'Expand active classical vocabulary across five high-frequency literary Vargas: Kāla (काल, समय, अनेहा), Dhī (बुद्धि, मनीषा, धिषणा, प्रज्ञा, शेमुषी), Śabda (ब्राह्मी, भारती, गीः, वाणी), Nṛ (मनुज, मर्त्य, नर), and Vanauṣadhi (पादप, महीरुह, शाखी, तरु).',
    psHi: 'काल, धी (बुद्धि), शब्द (वाक्), मनुष्य तथा वनौषधि (वृक्ष) वर्गों के साहित्यिक पर्यायवाची शब्दों व उनके लिङ्ग का अभ्यास करें।',
    paradigm: [
      { labelSa: 'धीवर्गः (स्त्री.)', labelEn: 'Intellect cluster', labelHi: 'बुद्धि पर्याय', forms: ['बुद्धिः', 'मनीषा', 'प्रज्ञा', 'शेमुषी'] },
      { labelSa: 'वनौषधि (पुँ.)', labelEn: 'Tree cluster', labelHi: 'वृक्ष पर्याय', forms: ['वृक्षः', 'पादपः', 'महीरुहः', 'शाखी'] },
    ],
    drills: [
      {
        id: 'w12-d1', kind: 'dictation',
        promptSa: 'बुद्धिर्मनीषा धिषणा धीः ___ शेमुषी मतिः', promptIast: 'buddhirmanīṣā dhiṣaṇā dhīḥ ___ śemuṣī matiḥ',
        promptEn: 'Complete the Amarakośa Dhī-varga line with the missing feminine synonym for wisdom.',
        promptHi: 'धीवर्ग के इस श्लोक में लुप्त "प्रज्ञा" पद भरें।',
        expectedAnswer: 'प्रज्ञा', acceptedAnswers: ['प्रज्ञा'], sutraRef: 'Amarakośa 1.5.1',
        tikaEn: 'All seven terms in this verse are feminine nouns denoting intellect.',
        tikaHi: 'इस श्लोक के सभी पद स्त्रीलिङ्ग में बुद्धि के पर्याय हैं।',
        anuvritti: ['धीवर्गः'], choices: ['प्रज्ञा', 'भारती', 'अम्बरम्', 'महीरुहः'],
      },
    ],
  },
  {
    w: 13, s: 2,
    sa: 'कारकप्रकरणम् १ — कर्ता, कर्म, करणम्', iast: 'Kāraka I: Kartā, Karma & Karaṇa',
    en: 'Pāṇinian Kāraka Syntax I (Agent, Object, Instrument)',
    hi: 'कारक-प्रकरण १ — कर्ता, कर्म एवं करण कारक',
    src: 'Aṣṭādhyāyī 1.4.23–55', sutras: 8, prereq: [12],
    psEn: 'Pāṇini separates semantic roles (Kārakas) from surface cases (Vibhaktis): स्वतन्त्रः कर्ता (1.4.54 — independent agent), कर्तुरीप्सिततमं कर्म (1.4.49 — direct goal), साधकतमं करणम् (1.4.42 — most effective instrument).',
    psHi: 'पाणिनि ने क्रिया से सीधे सम्बद्ध अर्थगत भूमिका को "कारक" कहा है: स्वतन्त्रः कर्ता (१.४.५४), कर्तुरीप्सिततमं कर्म (१.४.४९) तथा साधकतमं करणम् (१.४.४२)।',
    paradigm: [
      { labelSa: 'कर्ता (1.4.54)', labelEn: 'Independent Agent', labelHi: 'स्वतन्त्रः कर्ता', forms: ['प्रथमा (कर्तरि)', 'तृतीया (कर्मणि)'] },
      { labelSa: 'कर्म (1.4.49)', labelEn: 'Most desired goal', labelHi: 'कर्तुरीप्सिततमम्', forms: ['द्वितीया (कर्तरि)', 'प्रथमा (कर्मणि)'] },
      { labelSa: 'करणम् (1.4.42)', labelEn: 'Primary instrument', labelHi: 'साधकतमं करणम्', forms: ['तृतीया (लेखन्या लिखति)'] },
    ],
    drills: [
      {
        id: 'w13-d1', kind: 'sutra_cloze',
        promptSa: 'साधकतमं ___ । (1.4.42)', promptIast: 'sādhakatamaṃ ___ (1.4.42)',
        promptEn: 'Complete Pāṇini’s sūtra defining the Instrumental Kāraka.',
        promptHi: 'करण-संज्ञा विधायक पाणिनीय सूत्र पूर्ण करें।',
        expectedAnswer: 'करणम्', acceptedAnswers: ['करणम्'], sutraRef: '1.4.42 साधकतमं करणम्',
        tikaEn: 'The most instrumental means in accomplishing an action is designated Karaṇa (3rd case).',
        tikaHi: 'क्रिया की सिद्धि में सर्वाधिक सहायक साधन की करण संज्ञा होती है।',
        anuvritti: ['कारके (1.4.23)'], choices: ['करणम्', 'कर्म', 'अपादानम्', 'अधिकरणम्'],
      },
    ],
  },
  {
    w: 14, s: 2,
    sa: 'कारकप्रकरणम् २ — सम्प्रदानम्, अपादानम्, अधिकरणम्', iast: 'Kāraka II: Sampradāna, Apādāna & Adhikaraṇa',
    en: 'Pāṇinian Kāraka Syntax II (Recipient, Separation, Locus)',
    hi: 'कारक-प्रकरण २ — सम्प्रदान, अपादान एवं अधिकरण',
    src: 'Aṣṭādhyāyī 1.4.24–45', sutras: 8, prereq: [13],
    psEn: 'Master the remaining three Kārakas: कर्मणा यमभिप्रैति स सम्प्रदानम् (1.4.32 — recipient, 4th case), ध्रुवमपायेऽपादानम् (1.4.24 — fixed point of separation, 5th case: वृक्षात् पत्रं पतति), and आधारोऽधिकरणम् (1.4.45 — locus, 7th case: कटे आस्ते).',
    psHi: 'सम्प्रदान (चतुर्थी — दान का पात्र), अपादान (पञ्चमी — ध्रुवमपायेऽपादानम्: वृक्षात् पत्रं पतति) एवं अधिकरण (सप्तमी — आधारोऽधिकरणम्) के सूत्रों का प्रयोग सिद्ध करें।',
    paradigm: [
      { labelSa: 'सम्प्रदानम् (4th)', labelEn: 'Recipient of giving', labelHi: 'चतुर्थी सम्प्रदाने', forms: ['विप्राय गां ददाति'] },
      { labelSa: 'अपादानम् (5th)', labelEn: 'Fixed point of departure', labelHi: 'पञ्चमी अपादाने', forms: ['वृक्षात् पत्रं पतति'] },
      { labelSa: 'अधिकरणम् (7th)', labelEn: 'Support / Locus', labelHi: 'सप्तम्यधिकरणे च', forms: ['आसने उपविशति'] },
    ],
    drills: [
      {
        id: 'w14-d1', kind: 'vibhakti',
        promptSa: '___ पत्रं पतति । (वृक्ष · पञ्चमी)', promptIast: '___ patraṃ patati (vṛkṣa · 5th)',
        promptEn: 'Inflect वृक्ष in Apādāna (5th singular) for "A leaf falls from the tree."',
        promptHi: '"वृक्ष से पत्ता गिरता है" — वृक्ष का अपादान (पञ्चमी एकवचन) लिखें।',
        expectedAnswer: 'वृक्षात्', acceptedAnswers: ['वृक्षात्'], sutraRef: '1.4.24 ध्रुवमपायेऽपादानम्',
        tikaEn: 'The stationary point from which separation occurs takes 5th case (Apādāna).',
        tikaHi: 'अपाय (अलग होने) में जो अवधिभूत ध्रुव है, उसकी अपादान संज्ञा होकर पञ्चमी विभक्ति लगती है।',
        anuvritti: ['अपादाने पञ्चमी (2.3.28)'], choices: ['वृक्षात्', 'वृक्षेण', 'वृक्षस्य', 'वृक्षे'],
      },
    ],
  },
  {
    w: 15, s: 2,
    sa: 'वाच्यपरिवर्तनम् — कर्तरि, कर्मणि, भावे प्रयोगः', iast: 'Kartari, Karmani & Bhāve Prayoga',
    en: 'Voice Transformation: Active, Passive & Impersonal',
    hi: 'वाच्य-परिवर्तन — कर्तरि, कर्मणि एवं भावे प्रयोग',
    src: 'Aṣṭādhyāyī 3.1.67 · 1.3.13', sutras: 6, prereq: [14],
    psEn: 'In Kartari (Active), Kartā is 1st, Karma is 2nd, verb agrees with Kartā (रामः ग्रन्थं पठति). In Karmani (Passive), Kartā shifts to 3rd, Karma becomes 1st, and the verb takes यक् + Ātmanepada endings agreeing with Karma (रामेण ग्रन्थः पठ्यते). Intransitive verbs use Bhāve Prayoga (3rd singular neuter/impersonal: रामेण स्थीयते).',
    psHi: 'कर्तरि प्रयोग में कर्ता प्रथमा व कर्म द्वितीया में होता है (रामः ग्रन्थं पठति)। कर्मणि प्रयोग में कर्ता तृतीया, कर्म प्रथमा तथा धातु में यक् + आत्मनेपद प्रत्यय लगते हैं (रामेण ग्रन्थः पठ्यते)। अकर्मक धातु में भावे प्रयोग होता है (रामेण हस्यते)।',
    paradigm: [
      { labelSa: 'कर्तरि (Active)', labelEn: '1st + 2nd + Active', labelHi: 'कर्तृवाच्य', forms: ['शिष्यः वेदं पठति'] },
      { labelSa: 'कर्मणि (Passive)', labelEn: '3rd + 1st + -यते', labelHi: 'कर्मवाच्य', forms: ['शिष्येण वेदः पठ्यते'] },
      { labelSa: 'भावे (Impersonal)', labelEn: '3rd + 3rd Sg -यते', labelHi: 'भाववाच्य', forms: ['शिष्येण हस्यते'] },
    ],
    drills: [
      {
        id: 'w15-d1', kind: 'vibhakti',
        promptSa: 'रामेण ग्रन्थः ___ । (पठ् · कर्मणि)', promptIast: 'rāmeṇa granthaḥ ___ (paṭh · passive)',
        promptEn: 'Supply the Karmani (Passive) present verb agreeing with ग्रन्थः.',
        promptHi: 'कर्मवाच्य वाक्य "रामेण ग्रन्थः ___" को शुद्ध क्रियापद से पूर्ण करें।',
        expectedAnswer: 'पठ्यते', acceptedAnswers: ['पठ्यते'], sutraRef: '3.1.67 सार्वधातुके यक्',
        tikaEn: 'Add यक् (-य-) + Ātmanepada -ते to the root पठ् → पठ्यते.',
        tikaHi: 'सार्वधातुके यक् (३.१.६७) से यक् तथा भावकर्मणोः से आत्मनेपद होकर "पठ्यते" बनता है।',
        anuvritti: ['भावकर्मणोः (1.3.13)'], choices: ['पठ्यते', 'पठति', 'पठते', 'पठ्यन्ते'],
      },
    ],
  },
  {
    w: 16, s: 2,
    sa: 'कृदन्त-प्रत्ययाः १ — क्त्वा, ल्यप्, तुमुन्', iast: 'Kṛdanta I: Ktvā, Lyap & Tumun',
    en: 'Indeclinable Participles & Infinitives (Ktvā, Lyap, Tumun)',
    hi: 'अव्यय कृदन्त १ — क्त्वा, ल्यप् एवं तुमुन् प्रत्यय',
    src: 'Aṣṭādhyāyī 3.4.21 · 7.1.37', sutras: 6, prereq: [15],
    psEn: 'Ktvā (-त्वा) expresses a prior completed action by the same agent (पठित्वा = having read). When the root carries an Upasarga prefix, Ktvā is replaced by Lyap (-य) per 7.1.37 (आगम्य = having come, प्रणम्य = having bowed). Tumun (-तुम्) forms infinitives of purpose (पठितुम् = in order to read).',
    psHi: 'पूर्वकालिक क्रिया में "क्त्वा" (पठित्वा = पढ़कर) होता है। यदि धातु से पूर्व उपसर्ग हो, तो क्त्वा के स्थान पर "ल्यप्" (य) आदेश होता है (प्रणम्य = प्रणाम करके)। निमित्तार्थक क्रिया हेतु "तुमुन्" (पठितुम् = पढ़ने के लिए) प्रयुक्त होता है।',
    paradigm: [
      { labelSa: 'क्त्वा (Having done)', labelEn: 'Unprefixed root', labelHi: 'उपसर्ग-रहित धातु', forms: ['पठित्वा', 'गत्वा', 'दृष्ट्वा'] },
      { labelSa: 'ल्यप् (Having done)', labelEn: 'Prefixed root', labelHi: 'उपसर्ग-सहित धातु', forms: ['प्रणम्य', 'आगम्य', 'विजित्य'] },
      { labelSa: 'तुमुन् (To do)', labelEn: 'Infinitive', labelHi: 'निमित्तार्थक', forms: ['पठितुम्', 'गन्तुम्', 'द्रष्टुम्'] },
    ],
    drills: [
      {
        id: 'w16-d1', kind: 'vibhakti',
        promptSa: 'प्र + नम् + ल्यप् = ?', promptIast: 'pra + nam + lyap = ?',
        promptEn: 'Form the Lyap gerund ("having bowed down") from प्र + नम्.',
        promptHi: 'प्र + नम् + ल्यप् ("प्रणाम करके") का शुद्ध रूप लिखें।',
        expectedAnswer: 'प्रणम्य', acceptedAnswers: ['प्रणम्य'], sutraRef: '7.1.37 समासेऽनञ्पूर्वे क्त्वो ल्यप्',
        tikaEn: 'Prefix प्र triggers णत्व (न→ण) and replaces क्त्वा with ल्यप् (-य): प्रणम्य.',
        tikaHi: 'उपसर्ग होने से क्त्वा का ल्यप् तथा प्र के रकार से न का ण होकर "प्रणम्य" बनता है।',
        anuvritti: ['क्त्वः'], choices: ['प्रणम्य', 'प्रनत्वा', 'नत्वा', 'प्रणमितुम्'],
      },
    ],
  },
  {
    w: 17, s: 2,
    sa: 'कृदन्त-प्रत्ययाः २ — क्त, क्तवतु, तव्यत्, अनीयर्, शतृ-शानच्', iast: 'Kṛdanta II: Participles & Gerundives',
    en: 'Past, Potential & Present Participles (Kta, Ktavatu, Tavyat, Śatṛ)',
    hi: 'कृदन्त २ — क्त, क्तवतु, तव्यत्, अनीयर् तथा शतृ-शानच्',
    src: 'Aṣṭādhyāyī 1.1.26 · 3.1.96', sutras: 7, prereq: [16],
    psEn: 'Kta (-त) and Ktavatu (-तवत्) carry the Niṣṭhā technical name (1.1.26): पठितः (was read — passive) vs पठितवान् (has read — active). Tavyat/Anīyar express obligation (पठितव्यम् / पठनीयम् = ought to be read). Śatṛ/Śānac express simultaneous ongoing action (पठन् = while reading; सेवमानः = while serving).',
    psHi: 'क्त-क्तवतू निष्ठा (१.१.२६) भूतकालिक कृदन्त हैं: पठितः (पढ़ा गया) तथा पठितवान् (पढ़ा)। "चाहिए / योग्य" अर्थ में तव्यत्-अनीयर् (पठितव्यम्, पठनीयम्) तथा वर्तमान कालिक असमापिका क्रिया में शतृ-शानच् (पठन्, सेवमानः) होते हैं।',
    paradigm: [
      { labelSa: 'निष्ठा (Past)', labelEn: 'Passive (Kta) / Active (Ktavatu)', labelHi: 'क्त / क्तवतु', forms: ['पठितः', 'पठितवान्', 'पठितवती'] },
      { labelSa: 'कृत्य (Obligation)', labelEn: 'Tavyat / Anīyar', labelHi: 'तव्यत् / अनीयर्', forms: ['कर्तव्यम्', 'करणीयम्', 'पठनीयम्'] },
      { labelSa: 'वर्तमान (Ongoing)', labelEn: 'Śatṛ / Śānac', labelHi: 'शतृ / शानच्', forms: ['पठन्', 'गच्छन्', 'सेवमानः'] },
    ],
    drills: [
      {
        id: 'w17-d1', kind: 'vibhakti',
        promptSa: 'सः ग्रन्थं ___ । (पठ् + क्तवतु · पुँ. प्रथमा एक.)', promptIast: 'saḥ granthaṃ ___ (paṭh + ktavatu)',
        promptEn: 'Give the active past participle (Ktavatu masculine singular) of पठ्.',
        promptHi: '"उसने ग्रन्थ पढ़ा" — पठ् + क्तवतु (पुँल्लिङ्ग प्रथमा एकवचन) लिखें।',
        expectedAnswer: 'पठितवान्', acceptedAnswers: ['पठितवान्'], sutraRef: '1.1.26 क्तक्तवतू निष्ठा',
        tikaEn: 'Ktavatu declines like भगवत् → पठितवान् (note final halanta न्).',
        tikaHi: 'क्तवतु प्रत्यय का पुँल्लिङ्ग प्रथमा एकवचन हलन्त "पठितवान्" होता है।',
        anuvritti: ['भूते'], choices: ['पठितवान्', 'पठितः', 'पठितवान', 'पठन्'],
      },
    ],
  },
  {
    w: 18, s: 2,
    sa: 'पञ्चतन्त्र-गद्यपठनम् (मित्रभेदः)', iast: 'Unadapted Pañcatantra Prose Reading',
    en: 'Unadapted Pañcatantra Prose — Syntactic Reading',
    hi: 'मूल पञ्चतन्त्र गद्य-पठन एवं वाक्य-विश्लेषण',
    src: 'Viṣṇuśarmā · Pañcatantram', sutras: 4, prereq: [17],
    psEn: 'Read original narrative prose from Viṣṇuśarmā’s Pañcatantra (Kathāmukha & Mitrabheda), tracking long Ktvā/Lyap chains, Kta/Ktavatu narrative pasts, and idiomatic locative absolutes (सति सप्तमी).',
    psHi: 'विष्णुशर्मा प्रणीत पञ्चतन्त्र के मूल कथा-गद्य का पठन करें — विशेषकर क्त्वा/ल्यप् शृङ्खला, निष्ठा भूतकाल तथा सति सप्तमी (भावलक्षण सप्तमी) के प्रयोगों को पहचानें।',
    paradigm: [
      { labelSa: 'कथा-आरम्भः', labelEn: 'Opening formula', labelHi: 'कथा-सूत्र', forms: ['अस्ति दक्षिणात्ये जनपदे महिलारोप्यं नाम नगरम्'] },
      { labelSa: 'सति सप्तमी', labelEn: 'Locative Absolute', labelHi: 'भावलक्षण सप्तमी', forms: ['सूर्ये अस्तं गते (when the sun set)'] },
    ],
    drills: [
      {
        id: 'w18-d1', kind: 'anvaya',
        promptSa: 'अस्ति दक्षिणात्ये जनपदे महिलारोप्यं नाम नगरम्', promptIast: 'asti dakṣiṇātye janapade mahilāropyaṃ nāma nagaram',
        promptEn: 'Identify the grammatical Kartā (subject) of the opening Pañcatantra sentence.',
        promptHi: 'पञ्चतन्त्र के इस प्रारम्भिक वाक्य में कर्तृपद (प्रथमा विभक्ति) पहचानें।',
        expectedAnswer: 'नगरम्', acceptedAnswers: ['नगरम्'], sutraRef: '2.3.46 प्रातिपदिकार्थलिङ्गपरिमाणवचनमात्रे प्रथमा',
        tikaEn: 'नगरम् (neuter nominative singular) is the subject of अस्ति; दक्षिणात्ये जनपदे is Adhikaraṇa (7th).',
        tikaHi: '"नगरम्" प्रथमान्त कर्ता है तथा "दक्षिणात्ये जनपदे" सप्तम्यन्त अधिकरण है।',
        anuvritti: ['अधिकरणे सप्तमी'], choices: ['नगरम्', 'जनपदे', 'दक्षिणात्ये', 'अस्ति'],
      },
    ],
  },
  {
    w: 19, s: 2,
    sa: 'सङ्क्षेपरामायणम् १ (श्लोकाः १–५०)', iast: 'Saṃkṣepa Rāmāyaṇam (Ślokas 1–50)',
    en: 'Vālmīki’s Saṃkṣepa Rāmāyaṇam I (Bālakāṇḍa 1.1–50)',
    hi: 'वाल्मीकीय सङ्क्षेपरामायणम् १ (बालकाण्ड सर्ग १, श्लोक १–५०)',
    src: 'Vālmīki Rāmāyaṇa 1.1.1–50', sutras: 4, prereq: [18],
    psEn: 'Begin direct reading of Bālakāṇḍa Sarga 1 (तपःस्वाध्यायनिरतं तपस्वी वाग्विदां वरम्). Notice how Vālmīki stacks descriptive Bahuvrīhi & Tatpuruṣa epithets in Anuṣṭup meter while Nārada introduces the sixteen noble qualities of Śrī Rāma.',
    psHi: 'बालकाण्ड के प्रथम सर्ग (तपःस्वाध्यायनिरतं तपस्वी वाग्विदां वरम्) के प्रथम ५० श्लोकों का पदच्छेद, विशेषण-विशेष्य सम्बन्ध और अन्वय सहित अध्ययन करें।',
    paradigm: [
      { labelSa: 'मङ्गलाचरणम्', labelEn: 'Opening verse 1.1.1', labelHi: 'प्रथम श्लोक', forms: ['तपःस्वाध्यायनिरतं', 'तपस्वी', 'वाग्विदां वरम्', 'नारदं परिपप्रच्छ वाल्मीकिः'] },
    ],
    drills: [
      {
        id: 'w19-d1', kind: 'anvaya',
        promptSa: 'नारदं परिपप्रच्छ वाल्मीकिर्मुनिपुङ्गवम्', promptIast: 'nāradaṃ paripapraccha vālmīkirmunipuṅgavam',
        promptEn: 'Who is the Kartā (the one who asks) in Rāmāyaṇa 1.1.1?',
        promptHi: 'इस श्लोक में प्रश्न पूछने वाले कर्ता कौन हैं?',
        expectedAnswer: 'वाल्मीकिः', acceptedAnswers: ['वाल्मीकिः'], sutraRef: '1.4.54 स्वतन्त्रः कर्ता',
        tikaEn: 'वाल्मीकिः (1st case) asks नारदम् (2nd case, qualified by मुनिपुङ्गवम्).',
        tikaHi: 'प्रथमान्त "वाल्मीकिः" कर्ता हैं और द्वितीयान्त "नारदम्" कर्म हैं।',
        anuvritti: ['कर्तरि प्रथमा'], choices: ['वाल्मीकिः', 'नारदम्', 'मुनिपुङ्गवम्', 'परिपप्रच्छ'],
      },
    ],
  },
  {
    w: 20, s: 2,
    sa: 'सङ्क्षेपरामायणम् २ (श्लोकाः ५१–१००)', iast: 'Saṃkṣepa Rāmāyaṇam (Ślokas 51–100)',
    en: 'Vālmīki’s Saṃkṣepa Rāmāyaṇam II (Bālakāṇḍa 1.51–100)',
    hi: 'वाल्मीकीय सङ्क्षेपरामायणम् २ (बालकाण्ड सर्ग १, श्लोक ५१–१००)',
    src: 'Vālmīki Rāmāyaṇa 1.1.51–100', sutras: 4, prereq: [19],
    psEn: 'Complete all 100 ślokas of Bālakāṇḍa Sarga 1 through Rāma’s coronation (पट्टाभिषेकः) and Phalaśruti, consolidating Stage 2 mastery of Kāraka syntax, Kṛdantas, and Amarakośa vocabulary in living epic poetry.',
    psHi: 'बालकाण्ड सर्ग १ के श्लोक ५१ से १०० (रामपट्टाभिषेक व फलश्रुति पर्यन्त) पूर्ण करते हुए द्वितीय सोपान की कारक, कृदन्त और अमरकोश दक्षता को सुदृढ़ करें।',
    paradigm: [
      { labelSa: 'क्रियापदानि', labelEn: 'Epic Liṭ (Perfect) forms', labelHi: 'आर्ष लिट्-लकार', forms: ['उवाच (spoke)', 'बभूव (became)', 'जगाम (went)', 'ददर्श (saw)'] },
    ],
    drills: [
      {
        id: 'w20-d1', kind: 'dictation',
        promptSa: 'वच् धातुः · लिट् (प्रथमपुरुष एकवचन — "spoke")', promptIast: 'vac · liṭ (3rd sg)',
        promptEn: 'Identify the classical epic Perfect (Liṭ) verb meaning "spoke" used throughout the Rāmāyaṇa.',
        promptHi: 'रामायण में बहुप्रयुक्त वच् धातु का लिट्-लकार रूप ("कहा") चुनें।',
        expectedAnswer: 'उवाच', acceptedAnswers: ['उवाच'], sutraRef: '3.2.115 परोक्षे लिट्',
        tikaEn: 'By Samprasāraṇa (व → उ), वच् forms उवाच in Liṭ-lakāra.',
        tikaHi: 'सम्प्रसारण (व → उ) द्वारा वच् धातु का परोक्ष भूतकाल (लिट्) रूप "उवाच" सिद्ध होता है।',
        anuvritti: ['लिटि धातोः'], choices: ['उवाच', 'बभूव', 'जगाम', 'ददर्श'],
      },
    ],
  },

  // ==================== STAGE 3: WEEKS 21-32 (Laghu Siddhānta Kaumudī) ====================
  {
    w: 21, s: 3,
    sa: 'लघुसिद्धान्तकौमुदी — संज्ञाप्रकरणम्', iast: 'Laghu Siddhānta Kaumudī: Saṃjñā-Prakaraṇa',
    en: 'Varadarāja’s Saṃjñā Sūtras (Halantyam, Lopa, Savarṇa)',
    hi: 'लघुसिद्धान्तकौमुदी — संज्ञा-प्रकरणम्',
    src: 'Laghu Siddhānta Kaumudī · Saṃjñā', sutras: 14, prereq: [20],
    psEn: 'Enter formal Pāṇinian grammar via Varadarāja’s Laghu Siddhānta Kaumudī: हलन्त्यम् (1.3.3), अदर्शनं लोपः (1.1.60), तस्य लोपः (1.3.9), आदिरन्त्येन सहेता (1.1.71), तुल्यास्यप्रयत्नं सवर्णम् (1.1.9). These metalinguistic definitions govern every derivation ahead.',
    psHi: 'वरदराज विरचित लघुसिद्धान्तकौमुदी के संज्ञा-प्रकरण से शास्त्रप्रवेश करें: हलन्त्यम् (१.३.३), अदर्शनं लोपः (१.१.६०), तस्य लोपः (१.३.९), आदिरन्त्येन सहेता (१.१.७१), तुल्यास्यप्रयत्नं सवर्णम् (१.१.९)।',
    paradigm: [
      { labelSa: '1.3.3', labelEn: 'Final consonant in upadeśa is It', labelHi: 'उपदेश में अन्तिम हल् इत्', forms: ['हलन्त्यम्'] },
      { labelSa: '1.1.60', labelEn: 'Non-appearance is Lopa', labelHi: 'अदर्शन की लोप संज्ञा', forms: ['अदर्शनं लोपः'] },
      { labelSa: '1.1.9', labelEn: 'Equal place & internal effort = Savarṇa', labelHi: 'समान स्थान व प्रयत्न = सवर्ण', forms: ['तुल्यास्यप्रयत्नं सवर्णम्'] },
    ],
    drills: [
      {
        id: 'w21-d1', kind: 'sutra_cloze',
        promptSa: 'अदर्शनं ___ । (1.1.60)', promptIast: 'adarśanaṃ ___ (1.1.60)',
        promptEn: 'Complete Pāṇini’s definition of grammatical elision (zeroing).',
        promptHi: 'पाणिनीय लोप-संज्ञा सूत्र पूर्ण करें।',
        expectedAnswer: 'लोपः', acceptedAnswers: ['लोपः'], sutraRef: '1.1.60 अदर्शनं लोपः',
        tikaEn: 'Prasaktasya adarśanam — the non-appearance of an expected element is termed Lopa.',
        tikaHi: 'प्रसक्त (प्राप्त) वर्ण का न दिखाई देना या सुनाई न देना "लोप" कहलाता है।',
        anuvritti: ['संज्ञाधिकारः'], choices: ['लोपः', 'इत्', 'सवर्णम्', 'गुणः'],
      },
    ],
  },
  {
    w: 22, s: 3,
    sa: 'परिभाषासूत्राणि (तस्मिन्निति, तस्मादिति, स्थानेऽन्तरतमः)', iast: 'Paribhāṣā Metarules of Interpretation',
    en: 'Pāṇinian Paribhāṣā Metarules (6th/7th/5th Case Algebra)',
    hi: 'पाणिनीय परिभाषा-सूत्राणि (विभक्ति-निर्देश नियम)',
    src: 'Aṣṭādhyāyī 1.1.49–70', sutras: 8, prereq: [21],
    psEn: 'Decode how Pāṇini’s grammatical cases function as formal operators: षष्ठी स्थानेयोगा (1.1.49 — 6th marks the target replaced), तस्मिन्निति निर्दिष्टे पूर्वस्य (1.1.66 — 7th triggers change on the preceding element), तस्मादित्युत्तरस्य (1.1.67 — 5th triggers change on the following element), स्थानेऽन्तरतमः (1.1.50 — choose the closest phonetic substitute).',
    psHi: 'अष्टाध्यायी के परिभाषा-सूत्र व्याकरण की तर्क-प्रणाली हैं: षष्ठी स्थानेयोगा (१.१.४९), तस्मिन्निति निर्दिष्टे पूर्वस्य (१.१.६६ — सप्तमी पर-निमित्त), तस्मादित्युत्तरस्य (१.१.६७ — पञ्चमी पूर्व-निमित्त), स्थानेऽन्तरतमः (१.१.५०)।',
    paradigm: [
      { labelSa: 'षष्ठी (6th)', labelEn: 'Target replaced (Sthānin)', labelHi: 'स्थानी (जिसके स्थान पर)', forms: ['षष्ठी स्थानेयोगा (1.1.49)'] },
      { labelSa: 'सप्तमी (7th)', labelEn: 'Right-hand context', labelHi: 'पर-निमित्त (परे रहने पर)', forms: ['तस्मिन्निति निर्दिष्टे पूर्वस्य (1.1.66)'] },
      { labelSa: 'पञ्चमी (5th)', labelEn: 'Left-hand context', labelHi: 'पूर्व-निमित्त (से परे)', forms: ['तस्मादित्युत्तरस्य (1.1.67)'] },
    ],
    drills: [
      {
        id: 'w22-d1', kind: 'sutra_cloze',
        promptSa: 'तस्मिन्निति निर्दिष्टे ___ । (1.1.66)', promptIast: 'tasminniti nirdiṣṭe ___ (1.1.66)',
        promptEn: 'When a condition is stated in the 7th case (Locative), the operation applies to which element?',
        promptHi: 'सप्तमी विभक्ति में निर्दिष्ट निमित्त होने पर कार्य किसके स्थान पर होता है?',
        expectedAnswer: 'पूर्वस्य', acceptedAnswers: ['पूर्वस्य'], sutraRef: '1.1.66 तस्मिन्निति निर्दिष्टे पूर्वस्य',
        tikaEn: 'Locative (7th) denotes the right-hand environment acting on the immediately preceding (पूर्वस्य) element.',
        tikaHi: 'सप्तमी-निर्दिष्ट कार्य व्यवधानरहित पूर्व वर्ण के स्थान पर होता है।',
        anuvritti: ['परिभाषा'], choices: ['पूर्वस्य', 'उत्तरस्य', 'अन्त्यस्य', 'आदेः'],
      },
    ],
  },
  {
    w: 23, s: 3,
    sa: 'अच्-सन्धिः १ — यण् एवं अयादि', iast: 'Ac-Sandhi I: Yaṇ & Ayādi',
    en: 'Vowel Sandhi I: Yaṇ (6.1.77) & Ayādi (6.1.78)',
    hi: 'अच्-सन्धिः १ — यण् (इको यणचि) एवं अयादि',
    src: 'Laghu Siddhānta · Ac-Sandhi', sutras: 10, prereq: [22],
    psEn: 'Derive सुधी + उपास्यः → सुध्युपास्यः and इति + आदि → इत्यादि by इको यणचि (6.1.77), and हरे + ए → हरये, विष्णो + ए → विष्णवे, नै + अकः → नायकः by एचोऽयवायावः (6.1.78).',
    psHi: 'इको यणचि (६.१.७७) से इ, उ, ऋ, ऌ का य्, व्, र्, ल् आदेश (इति + आदि = इत्यादि; सु + आगतम् = स्वागतम्) तथा एचोऽयवायावः (६.१.७८) से ए, ओ, ऐ, औ का अय्, अव्, आय्, आव् आदेश (हरे + ए = हरये) सिद्ध करें।',
    paradigm: [
      { labelSa: 'यण् (6.1.77)', labelEn: 'ik + vowel → yaṇ', labelHi: 'इक् → यण्', forms: ['इति + आदि = इत्यादि', 'सु + आगतम् = स्वागतम्'] },
      { labelSa: 'अयादि (6.1.78)', labelEn: 'ec + vowel → ay/av/āy/āv', labelHi: 'एच् → अयवायावः', forms: ['हरे + ए = हरये', 'नै + अकः = नायकः'] },
    ],
    drills: [
      {
        id: 'w23-d1', kind: 'sandhi',
        promptSa: 'इति + आदि = ?', promptIast: 'iti + ādi = ?',
        promptEn: 'Apply Yaṇ-Sandhi (6.1.77 इको यणचि) to इति + आदि.',
        promptHi: '"इति + आदि" की यण्-सन्धि (६.१.७७) करें।',
        expectedAnswer: 'इत्यादि', acceptedAnswers: ['इत्यादि'], sutraRef: '6.1.77 इको यणचि',
        tikaEn: 'Final इ before dissimilar आ converts to palatal य् → इत् + य् + आदि = इत्यादि.',
        tikaHi: 'असवर्ण स्वर "आ" परे होने पर "इ" के स्थान पर "य्" आदेश होकर "इत्यादि" बनता है।',
        anuvritti: ['संहितायाम् (6.1.72)'], choices: ['इत्यादि', 'इतादि', 'इतेदि', 'इत्यादी'],
      },
      {
        id: 'w23-d2', kind: 'sandhi',
        promptSa: 'सु + आगतम् = ?', promptIast: 'su + āgatam = ?',
        promptEn: 'Apply Yaṇ-Sandhi (6.1.77) to सु + आगतम्.',
        promptHi: '"सु + आगतम्" में इको यणचि से सन्धि रूप लिखें।',
        expectedAnswer: 'स्वागतम्', acceptedAnswers: ['स्वागतम्'], sutraRef: '6.1.77 इको यणचि',
        tikaEn: 'उ before आ becomes labiodental व् → स् + व् + आगतम् = स्वागतम्.',
        tikaHi: 'आ परे रहने पर उकार का वकार (व्) आदेश होकर "स्वागतम्" सिद्ध होता है।',
        anuvritti: ['स्थानेऽन्तरतमः (1.1.50)'], choices: ['स्वागतम्', 'सुआगतम्', 'सोगतम्', 'स्वागतम'],
      },
    ],
  },
  {
    w: 24, s: 3,
    sa: 'अच्-सन्धिः २ — गुण, वृद्धि, दीर्घ एवं पूर्वरूप', iast: 'Ac-Sandhi II: Guṇa, Vṛddhi, Dīrgha & Pūrvarūpa',
    en: 'Vowel Sandhi II: Guṇa, Vṛddhi, Savarṇa-dīrgha & Pūrvarūpa',
    hi: 'अच्-सन्धिः २ — गुण, वृद्धि, सवर्णदीर्घ एवं पूर्वरूप',
    src: 'Laghu Siddhānta · Ac-Sandhi', sutras: 12, prereq: [23],
    psEn: 'Master single-substitute (Ekādeśa) vowel rules: आद्गुणः (6.1.87: देव + इन्द्रः = देवेन्द्रः), वृद्धिरेचि (6.1.88: सदा + एव = सदैव), अकः सवर्णे दीर्घः (6.1.101: विद्या + आलयः = विद्यालयः), and एङः पदान्तादति (6.1.109: हरे + अव = हरेऽव).',
    psHi: 'पूर्व-पर एकादेश सन्धि-नियम सिद्ध करें: आद्गुणः (देव + इन्द्रः = देवेन्द्रः), वृद्धिरेचि (सदा + एव = सदैव), अकः सवर्णे दीर्घः (विद्या + आलयः = विद्यालयः), एङः पदान्तादति (हरे + अव = हरेऽव)।',
    paradigm: [
      { labelSa: 'गुणः (6.1.87)', labelEn: 'a/ā + i/u/ṛ → e/o/ar', labelHi: 'आद्गुणः', forms: ['देव + इन्द्रः = देवेन्द्रः', 'महा + उत्सवः = महोत्सवः'] },
      { labelSa: 'वृद्धिः (6.1.88)', labelEn: 'a/ā + e/o → ai/au', labelHi: 'वृद्धिरेचि', forms: ['सदा + एव = सदैव', 'महा + ओषधिः = महौषधिः'] },
      { labelSa: 'दीर्घः (6.1.101)', labelEn: 'ak + savarṇa → long', labelHi: 'अकः सवर्णे दीर्घः', forms: ['विद्या + आलयः = विद्यालयः', 'कवि + इन्द्रः = कवीन्द्रः'] },
    ],
    drills: [
      {
        id: 'w24-d1', kind: 'sandhi',
        promptSa: 'देव + इन्द्रः = ?', promptIast: 'deva + indraḥ = ?',
        promptEn: 'Join देव + इन्द्रः using आद्गुणः (6.1.87).',
        promptHi: 'आद्गुणः (६.१.८७) से "देव + इन्द्रः" की सन्धि करें।',
        expectedAnswer: 'देवेन्द्रः', acceptedAnswers: ['देवेन्द्रः'], sutraRef: '6.1.87 आद्गुणः',
        tikaEn: 'अ + इ coalesce into single Guṇa vowel ए → देवेन्द्रः.',
        tikaHi: 'अ तथा इ के स्थान पर गुण एकादेश "ए" होकर "देवेन्द्रः" बनता है।',
        anuvritti: ['एकः पूर्वपरयोः (6.1.84)'], choices: ['देवेन्द्रः', 'देवेन्द्र', 'देवैन्द्रः', 'देवीन्द्रः'],
      },
      {
        id: 'w24-d2', kind: 'sandhi',
        promptSa: 'सदा + एव = ?', promptIast: 'sadā + eva = ?',
        promptEn: 'Join सदा + एव using वृद्धिरेचि (6.1.88).',
        promptHi: 'वृद्धिरेचि (६.१.८८) से "सदा + एव" का सन्धि-रूप लिखें।',
        expectedAnswer: 'सदैव', acceptedAnswers: ['सदैव'], sutraRef: '6.1.88 वृद्धिरेचि',
        tikaEn: 'आ + ए yields Vṛddhi substitute ऐ → सदैव.',
        tikaHi: 'आ और ए के स्थान पर वृद्धि एकादेश "ऐ" होकर "सदैव" सिद्ध होता है।',
        anuvritti: ['आत् (6.1.87)', 'एकः पूर्वपरयोः (6.1.84)'], choices: ['सदैव', 'सदेव', 'सदाव', 'सदैव्'],
      },
    ],
  },
  {
    w: 25, s: 3,
    sa: 'हल्-सन्धिः — श्चुत्व, ष्टुत्व, जश्त्व एवं अनुस्वारः', iast: 'Hal-Sandhi (Consonant Assimilation)',
    en: 'Consonant Sandhi: Ścutva, Ṣṭutva, Jaśtva & Anusvāra',
    hi: 'हल्-सन्धिः — श्चुत्व, ष्टुत्व, जश्त्व एवं अनुस्वार',
    src: 'Laghu Siddhānta · Hal-Sandhi', sutras: 12, prereq: [24],
    psEn: 'Master consonant assimilation in the Tripādī: स्तोः श्चुना श्चुः (8.4.40: सत् + चित् = सच्चित्), ष्टुना ष्टुः (8.4.41: तत् + टीका = तट्टीका), झलां जशोऽन्ते (8.2.39: वाक् + ईशः = वागीशः), मोऽनुस्वारः (8.3.23), and अनुस्वारस्य ययि परसवर्णः (8.4.58).',
    psHi: 'हल्-सन्धि के प्रमुख नियम: स्तोः श्चुना श्चुः (सत् + चित् = सच्चित्), ष्टुना ष्टुः (तत् + टीका = तट्टीका), झलां जशोऽन्ते (वाक् + ईशः = वागीशः), मोऽनुस्वारः तथा परसवर्ण सन्धि।',
    paradigm: [
      { labelSa: 'श्चुत्वम् (8.4.40)', labelEn: 's/t-class → ś/c-class', labelHi: 'स/तवर्ग → श/चवर्ग', forms: ['सत् + चित् = सच्चित्', 'रामस् + शेते = रामश्शेते'] },
      { labelSa: 'जश्त्वम् (8.2.39)', labelEn: 'Final stop → 3rd voiced stop', labelHi: 'पदान्त झल् → जश्', forms: ['वाक् + ईशः = वागीशः', 'जगत् + ईशः = जगदीशः'] },
    ],
    drills: [
      {
        id: 'w25-d1', kind: 'sandhi',
        promptSa: 'वाक् + ईशः = ?', promptIast: 'vāk + īśaḥ = ?',
        promptEn: 'Apply Jaśtva (8.2.39 झलां जशोऽन्ते) to वाक् + ईशः.',
        promptHi: 'झलां जशोऽन्ते (८.२.३९) द्वारा "वाक् + ईशः" की सन्धि करें।',
        expectedAnswer: 'वागीशः', acceptedAnswers: ['वागीशः'], sutraRef: '8.2.39 झलां जशोऽन्ते',
        tikaEn: 'Word-final क् voices to its 3rd velar stop ग् before vowel ई → वागीशः.',
        tikaHi: 'पदान्त ककार के स्थान पर कवर्ग का तृतीय वर्ण गकार होकर "वागीशः" बनता है।',
        anuvritti: ['पदस्य (8.1.16)'], choices: ['वागीशः', 'वाकीशः', 'वाघीशः', 'वागीश'],
      },
      {
        id: 'w25-d2', kind: 'sandhi',
        promptSa: 'सत् + चित् = ?', promptIast: 'sat + cit = ?',
        promptEn: 'Apply Ścutva (8.4.40 स्तोः श्चुना श्चुः) to सत् + चित्.',
        promptHi: 'श्चुत्व नियम (८.४.४०) से "सत् + चित्" का रूप लिखें।',
        expectedAnswer: 'सच्चित्', acceptedAnswers: ['सच्चित्'], sutraRef: '8.4.40 स्तोः श्चुना श्चुः',
        tikaEn: 'Dental त् assimilates to palatal च् in contact with च् → सच्चित्.',
        tikaHi: 'चवर्ग (च्) के योग में तवर्ग (त्) का च् होकर "सच्चित्" सिद्ध होता है।',
        anuvritti: ['संहितायाम्'], choices: ['सच्चित्', 'सत्चित्', 'सज्जित्', 'सच्चित'],
      },
    ],
  },
  {
    w: 26, s: 3,
    sa: 'विसर्गसन्धिः — सत्व, उत्व, रुत्व एवं लोपः', iast: 'Visarga-Sandhi Complete System',
    en: 'Complete Visarga-Sandhi (Satva, Utva, Rutva & Elision)',
    hi: 'विसर्ग-सन्धिः — सत्व, उत्व, रुत्व एवं विसर्गलोप',
    src: 'Laghu Siddhānta · Visarga-Sandhi', sutras: 10, prereq: [25],
    psEn: 'Track the four pathways of word-final visarga (ः): (1) Satva/Ścutva/Ṣṭutva before voiceless stops (नमः + ते = नमस्ते; रामः + च = रामश्च), (2) Utva before अ or voiced consonants (रामः + अपि = रामोऽपि; शिवः + वन्द्यः = शिवो वन्द्यः), (3) Rutva after non-a vowels (मुनिः + अयम् = मुनिरयम्), (4) Lopa (सः + गच्छति = स गच्छति).',
    psHi: 'विसर्ग के चारों परिवर्तन पथ सिद्ध करें: सत्व (नमः + ते = नमस्ते), उत्व (रामः + अपि = रामोऽपि; बालः + हसति = बालो हसति), रुत्व (गुरुः + अयम् = गुरुरयम्) एवं लोप (सः + गच्छति = स गच्छति)।',
    paradigm: [
      { labelSa: 'सत्वम् (8.3.34)', labelEn: 'ः + त/थ → स्', labelHi: 'विसर्जनीयस्य सः', forms: ['नमः + ते = नमस्ते', 'इतः + ततः = इतस्ततः'] },
      { labelSa: 'उत्वम् (6.1.113–114)', labelEn: 'अः + अ/हश् → ओ', labelHi: 'अतो रोरप्लुतात् / हशि च', forms: ['रामः + अपि = रामोऽपि', 'मनः + हरः = मनोहरः'] },
    ],
    drills: [
      {
        id: 'w26-d1', kind: 'sandhi',
        promptSa: 'रामः + अपि = ?', promptIast: 'rāmaḥ + api = ?',
        promptEn: 'Apply Visarga Utva + Pūrvarūpa (6.1.113 & 6.1.109) to रामः + अपि.',
        promptHi: '"रामः + अपि" की विसर्ग उत्व + पूर्वरूप सन्धि लिखें (अवग्रह ऽ सहित)।',
        expectedAnswer: 'रामोऽपि', acceptedAnswers: ['रामोऽपि'], sutraRef: '6.1.113 / 6.1.109',
        tikaEn: 'रामः → रामर् → राम उ → रामो + अपि → रामोऽपि (avagraha marks elided अ).',
        tikaHi: 'विसर्ग → रु → उ → गुण (ओ) तथा परवर्ती अ का पूर्वरूप अवग्रह (ऽ) होकर "रामोऽपि" बनता है।',
        anuvritti: ['रोः (6.1.113)'], choices: ['रामोऽपि', 'रामअपि', 'रामरपि', 'रामोपि'],
      },
    ],
  },
  {
    w: 27, s: 3,
    sa: 'हलन्त-सुबन्ताः १ (राजन्, भवत्, विद्वस्)', iast: 'Halanta Subantas I (Rājan, Bhavat, Vidvas)',
    en: 'Consonant-Ending Declensions I (Rājan, Bhavat, Vidvas)',
    hi: 'हलन्त पुँल्लिङ्ग सुबन्त १ (राजन्, भवत्, विद्वस्)',
    src: 'Laghu Siddhānta · Halanta-Puṃliṅga', sutras: 10, prereq: [26],
    psEn: 'Consonant stems exhibit strong/weak stem gradation (Sarvanāmasthāna vs Bha/Pada stems): राजन् → राजा, राजानम्, राज्ञा, राज्ञे, राज्ञः, राज्ञि / राजनि; भवत् → भवान्, भवन्तम्, भवता, भवते; विद्वस् → विद्वान्, विद्वांसम्, विदुषा.',
    psHi: 'हलन्त प्रातिपदिकों में सर्वनामस्थान (सु, औ, जस्, अम्, औट्) व भ-संज्ञक प्रत्ययों के कारण अङ्ग-परिवर्तन होता है: राजन् (राजा, राजानम्, राज्ञा, राज्ञः), भवत् (भवान्, भवता), विद्वस् (विद्वान्, विदुषा)।',
    paradigm: [
      { labelSa: 'राजन्', labelEn: '1st / 3rd / 6th (Sg)', labelHi: 'प्रथमा / तृतीया / षष्ठी', forms: ['राजा', 'राज्ञा', 'राज्ञः'] },
      { labelSa: 'विद्वस्', labelEn: '1st / 2nd / 3rd (Sg)', labelHi: 'प्रथमा / द्वितीया / तृतीया', forms: ['विद्वान्', 'विद्वांसम्', 'विदुषा'] },
    ],
    drills: [
      {
        id: 'w27-d1', kind: 'vibhakti',
        promptSa: 'राजन् · षष्ठी एकवचन ("of the king")', promptIast: 'rājan · 6th singular',
        promptEn: 'Give the Genitive singular of consonant-stem राजन्.',
        promptHi: 'नकारान्त "राजन्" का षष्ठी एकवचन लिखें।',
        expectedAnswer: 'राज्ञः', acceptedAnswers: ['राज्ञः'], sutraRef: '6.4.134 अल्लोपोऽनः',
        tikaEn: 'Before vowel-initial weak endings, the अ of अन् elides (राज् + न् → राज्ञ् by Ścutva) → राज्ञः.',
        tikaHi: 'अल्लोपोऽनः से अन् के अ का लोप तथा ज्+न् का श्चुत्व (ज्ञ्) होकर "राज्ञः" सिद्ध होता है।',
        anuvritti: ['भस्य (6.4.129)'], choices: ['राज्ञः', 'राजनस्य', 'राजाः', 'राज्नः'],
      },
    ],
  },
  {
    w: 28, s: 3,
    sa: 'हलन्त-सुबन्ताः २ (मनस्, वाच्, पथिन्)', iast: 'Halanta Subantas II (Manas, Vāc, Pathin)',
    en: 'Consonant-Ending Declensions II (Manas, Vāc, Pathin)',
    hi: 'हलन्त सुबन्त २ — मनस्, वाच् एवं पथिन्',
    src: 'Laghu Siddhānta · Halanta', sutras: 9, prereq: [27],
    psEn: 'Master high-frequency philosophical and Vedic consonant stems: neuter सकारान्त मनस् (मनः, मनसी, मनांसि, मनसा, मनसि), feminine चकारान्त वाच् (वाक्, वाचम्, वाचा, वाग्भिः, वाक्षु), and irregular पथिन् (पन्थाः, पन्थानम्, पथा).',
    psHi: 'सकारान्त नपुंसकलिङ्ग "मनस्" (मनः, मनसी, मनांसि, मनसा), चकारान्त स्त्रीलिङ्ग "वाच्" (वाक्, वाचा, वाग्भिः) तथा "पथिन्" (पन्थाः, पथा) के रूप सिद्ध करें।',
    paradigm: [
      { labelSa: 'मनस् (नपुं.)', labelEn: '1st Sg/Du/Pl · 3rd Sg', labelHi: 'प्रथमा तीनों वचन · तृतीया', forms: ['मनः', 'मनसी', 'मनांसि', 'मनसा'] },
      { labelSa: 'वाच् (स्त्री.)', labelEn: '1st / 2nd / 3rd / 7th Pl', labelHi: 'प्रथमा / द्वितीया / तृतीया / सप्तमी बहु.', forms: ['वाक्', 'वाचम्', 'वाचा', 'वाक्षु'] },
    ],
    drills: [
      {
        id: 'w28-d1', kind: 'vibhakti',
        promptSa: 'मनस् · तृतीया एकवचन ("by the mind")', promptIast: 'manas · 3rd singular',
        promptEn: 'Decline मनस् in Instrumental singular.',
        promptHi: 'सकारान्त "मनस्" का तृतीया एकवचन लिखें।',
        expectedAnswer: 'मनसा', acceptedAnswers: ['मनसा'], sutraRef: '4.1.2 स्वौजसमौट्...',
        tikaEn: 'Consonant stems attach the naked टा (-आ) ending directly: मनस् + आ → मनसा.',
        tikaHi: 'हलन्त होने से मनस् में सीधा "टा" (आ) प्रत्यय जुड़कर "मनसा" बनता है (मनसेन अशुद्ध है)।',
        anuvritti: ['सुप् प्रत्ययाः'], choices: ['मनसा', 'मनसेन', 'मनसः', 'मनसि'],
      },
    ],
  },
  {
    w: 29, s: 3,
    sa: 'तिङन्तप्रकरणम् १ — दशगणाः परस्मैपदं च', iast: 'Tiṅanta I: The 10 Verbal Gaṇas & Parasmaipada',
    en: 'The 10 Dhātupāṭha Gaṇas & Thematic vs Athematic Conjugation',
    hi: 'तिङन्त प्रकरण १ — दश धातुगण एवं परस्मैपद',
    src: 'Laghu Siddhānta · Bhvādi to Curādi', sutras: 10, prereq: [28],
    psEn: 'Sanskrit organizes ~2,000 verbal roots into 10 Gaṇas distinguished by their Vikaraṇa (stem-forming infix): Thematic Gaṇas 1 (भ्वादि -अ), 4 (दिवादि -य), 6 (तुदादि -अ), 10 (चुरादि -अय) vs Athematic Gaṇas 2 (अदादि Ø), 3 (जुहोत्यादि redup.), 5 (स्वादि -नु), 7 (रुधादि -न-), 8 (तनादि -उ), 9 (क्र्यादि -ना).',
    psHi: 'धातुपाठ के दश गणों का विकरण-भेद समझें: भ्वादि (शप्), अदादि (शपो लुक् — अस्ति), जुहोत्यादि (ददाति), दिवादि (श्यन् — नृत्यति), स्वादि (श्नु — शृणोति), तुदादि (श — लिखति), रुधादि (श्नम् — रुणद्धि), तनादि (उ — करोति), क्र्यादि (श्ना — जानाति), चुरादि (णिच् — चोरयति)।',
    paradigm: [
      { labelSa: 'अदादि (2) / जुहोत्यादि (3)', labelEn: 'अस् / दा (3rd Sg)', labelHi: 'अस् / दा लट्', forms: ['अस्ति / सन्ति', 'ददाति / ददति'] },
      { labelSa: 'तनादि (8) / क्र्यादि (9)', labelEn: 'कृ / ज्ञा (3rd Sg)', labelHi: 'कृ / ज्ञा लट्', forms: ['करोति / कुर्वन्ति', 'जानाति / जानन्ति'] },
    ],
    drills: [
      {
        id: 'w29-d1', kind: 'vibhakti',
        promptSa: 'ज्ञा (क्र्यादि गण) · लट् प्रथमपुरुष एकवचन ("knows")', promptIast: 'jñā (Class 9) · 3rd sg',
        promptEn: 'Conjugate ज्ञा in Laṭ 3rd singular using the Class 9 Vikaraṇa श्ना (-ना-).',
        promptHi: 'क्र्यादि गण की "ज्ञा" धातु का लट् प्रथमपुरुष एकवचन लिखें।',
        expectedAnswer: 'जानाति', acceptedAnswers: ['जानाति'], sutraRef: '3.1.81 क्र्यादिभ्यः श्ना / 7.3.79 ज्ञाजनोर्जा',
        tikaEn: 'By 7.3.79, ज्ञा substitutes जा before श्ना → जानाति.',
        tikaHi: 'ज्ञाजनोर्जा (७.३.७९) से ज्ञा का जा आदेश और श्ना विकरण होकर "जानाति" बनता है।',
        anuvritti: ['सार्वधातुके'], choices: ['जानाति', 'ज्ञाति', 'ज्ञायति', 'जानति'],
      },
    ],
  },
  {
    w: 30, s: 3,
    sa: 'तिङन्तप्रकरणम् २ — आत्मनेपदं णिजन्तं च', iast: 'Tiṅanta II: Ātmanepada & Ṇic Causatives',
    en: 'Ātmanepada Roots (Labh, Sev, Vṛt) & Ṇic Causatives',
    hi: 'तिङन्त प्रकरण २ — आत्मनेपद एवं णिजन्त (प्रेरणार्थक)',
    src: 'Aṣṭādhyāyī 1.3.12 · 3.1.26', sutras: 8, prereq: [29],
    psEn: 'Ātmanepada ("for oneself") inflects with ते, इते, अन्ते (सेवते, लभते, वर्तते). Causatives (हेतुमति च 3.1.26) attach णिच् (-अय-) to express "causes someone to do": पठति → पाठयति (teaches), करोति → कारयति, गच्छति → गमयति.',
    psHi: 'आत्मनेपदी धातुएँ (सेवते, लभते, वर्तते) ते-इते-अन्ते प्रत्यय लेती हैं। प्रेरणार्थक क्रिया (हेतुमति च ३.१.२६) में णिच् प्रत्यय जुड़कर उपधा वृद्धि होती है: पठति → पाठयति, करोति → कारयति।',
    paradigm: [
      { labelSa: 'सेव् (आत्मनेपद)', labelEn: '3rd Sg / Du / Pl', labelHi: 'लट् प्रथमपुरुष', forms: ['सेवते', 'सेवेते', 'सेवन्ते'] },
      { labelSa: 'णिजन्त (Causative)', labelEn: 'Simple → Causative', labelHi: 'मूल → प्रेरणार्थक', forms: ['पठति → पाठयति', 'करोति → कारयति', 'पश्यति → दर्शयति'] },
    ],
    drills: [
      {
        id: 'w30-d1', kind: 'vibhakti',
        promptSa: 'आचार्यः शिष्यं वेदं ___ । (पठ् + णिच् · "teaches")', promptIast: 'ācāryaḥ śiṣyaṃ vedaṃ ___ (paṭh + ṇic)',
        promptEn: 'Form the Ṇic causative present 3rd singular of पठ् ("causes to read / teaches").',
        promptHi: 'पठ् धातु का णिजन्त (प्रेरणार्थक — "पढ़ाते हैं") रूप लिखें।',
        expectedAnswer: 'पाठयति', acceptedAnswers: ['पाठयति'], sutraRef: '3.1.26 हेतुमति च / 7.2.116 अत उपधायाः',
        tikaEn: 'Penultimate short अ undergoes Vṛddhi to आ before णिच् → पाठयति.',
        tikaHi: 'अत उपधायाः (७.२.११६) से उपधा अ की वृद्धि आ होकर "पाठयति" बनता है।',
        anuvritti: ['णिच्'], choices: ['पाठयति', 'पठयति', 'पठति', 'पाठते'],
      },
    ],
  },
  {
    w: 31, s: 3,
    sa: 'भगवद्गीता पदपरिचयः १ (अध्यायः १–२)', iast: 'Bhagavad Gītā Pada-Paricaya I (Ch. 1–2)',
    en: 'Grammatical Parsing of Bhagavad Gītā Chapters 1–2',
    hi: 'श्रीमद्भगवद्गीता अध्याय १–२ का व्याकरणिक पदपरिचय',
    src: 'Bhagavad Gītā 1–2', sutras: 6, prereq: [30],
    psEn: 'Apply Laghu Siddhānta Kaumudī directly to Bhagavad Gītā Chapters 1–2 (धर्मक्षेत्रे कुरुक्षेत्रे; क्लैब्यं मा स्म गमः पार्थ; वासांसि जीर्णानि यथा विहाय), parsing every Sandhi junction, Halanta noun, and Ātmanepada/Liṅ verb.',
    psHi: 'लघुसिद्धान्तकौमुदी के समस्त नियमों को भगवद्गीता के प्रथम व द्वितीय अध्याय में प्रत्यक्ष घटित करें — प्रत्येक सन्धि, हलन्त रूप (वासांसि), मा-योगे लुङ् (मा स्म गमः) एवं कृदन्त (विहाय) का पदपरिचय लिखें।',
    paradigm: [
      { labelSa: 'गीता २.२२', labelEn: 'वासांसि · विहाय', labelHi: 'सकारान्त व ल्यप्', forms: ['वासस् (नपुं. प्र./द्वि. बहु.)', 'वि + हा + ल्यप् = विहाय'] },
      { labelSa: 'गीता २.४७', labelEn: 'कर्मण्येवाधिकारस्ते', labelHi: 'यण् + दीर्घ + विसर्ग', forms: ['कर्मणि + एव + अधिकारः + ते'] },
    ],
    drills: [
      {
        id: 'w31-d1', kind: 'sandhi',
        promptSa: 'कर्मणि + एव = ? (गीता २.४७)', promptIast: 'karmaṇi + eva = ? (Gītā 2.47)',
        promptEn: 'Join कर्मणि + एव as found in Gītā 2.47 using Yaṇ-Sandhi.',
        promptHi: 'गीता २.४७ के "कर्मणि + एव" में यण्-सन्धि का रूप लिखें।',
        expectedAnswer: 'कर्मण्येव', acceptedAnswers: ['कर्मण्येव'], sutraRef: '6.1.77 इको यणचि',
        tikaEn: 'Locative singular कर्मणि loses its इ to य् before एव → कर्मण्येव.',
        tikaHi: 'इकार के परे असवर्ण ए होने से य् आदेश होकर "कर्मण्येव" बनता है।',
        anuvritti: ['संहितायाम्'], choices: ['कर्मण्येव', 'कर्मणैव', 'कर्मणेव', 'कर्मण्यैव'],
      },
    ],
  },
  {
    w: 32, s: 3,
    sa: 'भगवद्गीता पदपरिचयः २ (अध्यायः ३ · कर्मयोगः)', iast: 'Bhagavad Gītā Pada-Paricaya II (Ch. 3)',
    en: 'Grammatical Parsing of Bhagavad Gītā Chapter 3 (Karma-Yoga)',
    hi: 'श्रीमद्भगवद्गीता अध्याय ३ (कर्मयोग) पदपरिचय एवं तृतीय-सोपान सिद्धि',
    src: 'Bhagavad Gītā Ch. 3', sutras: 6, prereq: [31],
    psEn: 'Complete Stage 3 by parsing Bhagavad Gītā Chapter 3 (न हि कश्चित्क्षणमपि जातु तिष्ठत्यकर्मकृत्; नियतं कुरु कर्म त्वम्), verifying full mastery of Ac/Hal/Visarga Sandhi, Halanta stems, and all 10 verbal Gaṇas.',
    psHi: 'कर्मयोग (अध्याय ३) के श्लोकों का पूर्ण व्याकरणिक पदपरिचय करते हुए लघुसिद्धान्तकौमुदी (तृतीय सोपान) की समग्र सिद्धि प्रमाणित करें।',
    paradigm: [
      { labelSa: 'गीता ३.५', labelEn: 'कश्चित् · तिष्ठत्यकर्मकृत्', labelHi: 'विसर्ग श्चुत्व व यण्', forms: ['कः + चित् = कश्चित्', 'तिष्ठति + अकर्मकृत्'] },
    ],
    drills: [
      {
        id: 'w32-d1', kind: 'sandhi',
        promptSa: 'कः + चित् = ? (गीता ३.५)', promptIast: 'kaḥ + cit = ?',
        promptEn: 'Join कः + चित् via Visarga Satva + Ścutva.',
        promptHi: '"कः + चित्" की विसर्ग-श्चुत्व सन्धि करें।',
        expectedAnswer: 'कश्चित्', acceptedAnswers: ['कश्चित्'], sutraRef: '8.3.34 / 8.4.40',
        tikaEn: 'Visarga before च् becomes स् (8.3.34), then palatalizes to श् (8.4.40) → कश्चित्.',
        tikaHi: 'विसर्ग का स् तथा च् के योग में श्चुत्व श् होकर "कश्चित्" बनता है।',
        anuvritti: ['विसर्जनीयस्य'], choices: ['कश्चित्', 'कस्चित्', 'कोचित्', 'कश्चित'],
      },
    ],
  },

  // ==================== STAGE 4: WEEKS 33-42 (Kāvya, Chandas, Alaṅkāra) ====================
  {
    w: 33, s: 4,
    sa: 'छन्दःशास्त्रम् १ — लघु-गुरु, गणव्यवस्था, अनुष्टुप्', iast: 'Chandas I: Laghu/Guru, Gaṇas & Anuṣṭup',
    en: 'Prosody Foundations: Laghu/Guru Weights, 8 Gaṇas & Anuṣṭup',
    hi: 'छन्दःशास्त्रम् १ — लघु-गुरु नियम, अष्टगण एवं अनुष्टुप्',
    src: 'Piṅgala Chandaḥśāstra · Vṛttaratnākara', sutras: 6, prereq: [32],
    psEn: 'Master the quantitative prosody of Sanskrit poetry: a syllable is Guru (—) if it contains a long vowel, precedes a conjunct consonant (संयोगे गुरु), carries anusvāra/visarga, or closes a pāda optionally. Remember the mnemonic यमाताराजभानसलगाः encoding all 8 tri-syllabic Gaṇas.',
    psHi: 'छन्दःशास्त्र में दीर्घ स्वर, अनुस्वार-विसर्ग युक्त तथा संयुक्ताक्षर से पूर्व स्थित अक्षर गुरु (—) होता है, शेष लघु (U)। "यमाताराजभानसलगाः" सूत्र से आठों गणों (य, म, त, र, ज, भ, न, स) का निश्चय होता है।',
    paradigm: [
      { labelSa: 'य / म / त / र', labelEn: 'LGG / GGG / GGL / GLG', labelHi: 'आदिलघु / सर्वगुरु / अन्तलघु / मध्यलघु', forms: ['U——', '———', '——U', '—U—'] },
      { labelSa: 'ज / भ / न / स', labelEn: 'LGL / GLL / LLL / LLG', labelHi: 'मध्यगुरु / आदिगुरु / सर्वलघु / अन्तगुरु', forms: ['U—U', '—UU', 'UUU', 'UU—'] },
    ],
    drills: [
      {
        id: 'w33-d1', kind: 'dictation',
        promptSa: 'संयुक्ताक्षरात् पूर्वस्थः ह्रस्वः वर्णः किं भवति?', promptIast: 'Short vowel before conjunct consonant',
        promptEn: 'In "धर्म", the first syllable "ध" has a short अ followed by conjunct र्म. Is it लघु or गुरु?',
        promptHi: '"धर्म" शब्द में संयुक्ताक्षर "र्म" से पूर्व स्थित ह्रस्व "ध" छन्द में लघु है या गुरु?',
        expectedAnswer: 'गुरु', acceptedAnswers: ['गुरु', 'गुरुः'], sutraRef: 'सानुस्वारश्च दीर्घश्च विसर्जी च गुरुर्भवेत् · वर्णः संयोगपूर्वश्च',
        tikaEn: 'By Saṃyoge guru, any short vowel immediately preceding a consonant cluster becomes metrically Guru (—).',
        tikaHi: '"संयोगे गुरु" नियम से संयुक्ताक्षर से पूर्व आने वाला ह्रस्व अक्षर भी गुरु (—) गिना जाता है।',
        anuvritti: ['छन्दोलक्षणम्'], choices: ['गुरु', 'लघु', 'प्लुत', 'यति'],
      },
    ],
  },
  {
    w: 34, s: 4,
    sa: 'छन्दःशास्त्रम् २ — इन्द्रवज्रा, उपेन्द्रवज्रा, उपजातिः, वसन्ततिलका', iast: 'Chandas II: 11- & 14-Syllable Classical Meters',
    en: 'Classical Meters: Indravajrā, Upendravajrā, Upajāti & Vasantatilakā',
    hi: 'प्रमुख वार्णिक वृत्त — इन्द्रवज्रा, उपेन्द्रवज्रा, उपजाति व वसन्ततिलका',
    src: 'Vṛttaratnākara', sutras: 6, prereq: [33],
    psEn: 'Recognize and chant the stately 11-syllable Triṣṭubh meters — Indravajrā (त त ज ग ग), Upendravajrā (ज त ज ग ग), and their blend Upajāti — alongside the lyrical 14-syllable Vasantatilakā (त भ ज ज ग ग).',
    psHi: '११-अक्षरी इन्द्रवज्रा (स्यादिन्द्रवज्रा यदि तौ जगौ गः), उपेन्द्रवज्रा (जतजास्ततो गौ), उपजाति तथा १४-अक्षरी वसन्ततिलका (उक्ता वसन्ततिलका तभजा जगौ गः) का सस्वर छन्द-परीक्षण करें।',
    paradigm: [
      { labelSa: 'इन्द्रवज्रा (11)', labelEn: 'ta ta ja ga ga', labelHi: 'त त ज ग ग', forms: ['——U ——U U—U ——'] },
      { labelSa: 'वसन्ततिलका (14)', labelEn: 'ta bha ja ja ga ga', labelHi: 'त भ ज ज ग ग', forms: ['——U —UU U—U U—U ——'] },
    ],
    drills: [
      {
        id: 'w34-d1', kind: 'dictation',
        promptSa: 'उक्ता वसन्ततिलका तभजा जगौ गः (अक्षरसङ्ख्या)', promptIast: 'Vasantatilakā syllable count per pāda',
        promptEn: 'How many syllables per pāda define the Vasantatilakā meter (त + भ + ज + ज + ग + ग)?',
        promptHi: 'वसन्ततिलका छन्द (त, भ, ज, ज, ग, ग) के प्रत्येक पाद में कितने अक्षर होते हैं?',
        expectedAnswer: '14', acceptedAnswers: ['14', '१४', 'चतुर्दश'], sutraRef: 'Vṛttaratnākara · Śakvarī',
        tikaEn: '4 Gaṇas (4 × 3 = 12) + 2 Guru syllables = 14 syllables per pāda.',
        tikaHi: 'चार गण (१२ अक्षर) + दो गुरु = प्रति पाद १४ अक्षर।',
        anuvritti: ['शक्वरी जातिः'], choices: ['14', '11', '15', '19'],
      },
    ],
  },
  {
    w: 35, s: 4,
    sa: 'छन्दःशास्त्रम् ३ — मालिनी, शिखरिणी, शार्दूलविक्रीडितम्', iast: 'Chandas III: Mālinī, Śikhariṇī & Śārdūlavikrīḍita',
    en: 'Grand Kāvya Meters: Mālinī (15), Śikhariṇī (17) & Śārdūlavikrīḍita (19)',
    hi: 'बृहद् वृत्त — मालिनी (१५), शिखरिणी (१७) एवं शार्दूलविक्रीडितम् (१९)',
    src: 'Vṛttaratnākara', sutras: 6, prereq: [34],
    psEn: 'Master the three grand lyrical meters of Kālidāsa and Bhartṛhari, paying close attention to Yati (metrical caesura): Mālinī (न न म य य; yati 8+7), Śikhariṇī (य म न स भ ल ग; yati 6+11), and Śārdūlavikrīḍita (म स ज स त त ग; yati 12+7).',
    psHi: 'कालिदास व भर्तृहरि के प्रिय बृहद् छन्दों में यति-स्थान सहित वाचन करें: मालिनी (१५ अक्षर, ८+७ यति), शिखरिणी (१७ अक्षर, ६+११ यति) तथा शार्दूलविक्रीडितम् (१९ अक्षर, १२+७ यति)।',
    paradigm: [
      { labelSa: 'मालिनी (15)', labelEn: 'na na ma ya ya (8+7)', labelHi: 'न न म य य', forms: ['UUU UUU ——— U—— U——'] },
      { labelSa: 'शार्दूलविक्रीडितम् (19)', labelEn: 'ma sa ja sa ta ta ga (12+7)', labelHi: 'म स ज स त त ग', forms: ['——— UU— U—U UU— ——U ——U —'] },
    ],
    drills: [
      {
        id: 'w35-d1', kind: 'dictation',
        promptSa: 'सूर्याश्वैर्यदि मः सजौ सततगाः ___', promptIast: '19-syllable meter with yati at 12 (sūrya) & 7 (aśva)',
        promptEn: 'Name the 19-syllable meter with Yati at 12 (Sūryas) and 7 (Aśvas).',
        promptHi: 'सूर्य (१२) व अश्व (७) पर यति वाले १९-अक्षरी छन्द का नाम लिखें।',
        expectedAnswer: 'शार्दूलविक्रीडितम्', acceptedAnswers: ['शार्दूलविक्रीडितम्', 'शार्दूलविक्रीडित'], sutraRef: 'Vṛttaratnākara · Atidhṛti',
        tikaEn: 'Śārdūlavikrīḍita ("tiger’s play") is the signature meter of Bhartṛhari’s Śatakatraya.',
        tikaHi: 'भर्तृहरि के नीतिशतक में सर्वाधिक प्रयुक्त १९-अक्षरी छन्द शार्दूलविक्रीडितम् है।',
        anuvritti: ['अतिधृति छन्दः'], choices: ['शार्दूलविक्रीडितम्', 'शिखरिणी', 'मालिनी', 'वसन्ततिलका'],
      },
    ],
  },
  {
    w: 36, s: 4,
    sa: 'भर्तृहरि-नीतिशतकम् १ — श्लोकान्वयः', iast: 'Bhartṛhari’s Nīti Śatakam I (Ślokānvaya)',
    en: 'Bhartṛhari’s Nīti Śatakam I: Vidyā & Mānāśauryapaddhati',
    hi: 'भर्तृहरि-नीतिशतकम् १ — विद्वत्पद्धति व श्लोकान्वय',
    src: 'Bhartṛhari · Nīti Śatakam', sutras: 5, prereq: [35],
    psEn: 'Master the disciplined 4-step Ślokānvaya method on Nīti Śatakam: (1) Locate the finite Kriyā (verb), (2) Ask कः? to find Kartā, (3) Ask किम्? to find Karma and attach matching Viśeṣaṇas (matching gender, number, case), (4) Link Ktvā/Lyap clauses and Avyayas.',
    psHi: 'श्लोकान्वय की प्रामाणिक गुरुकुल विधि: सर्वप्रथम क्रियापद खोजें → "कः?" प्रश्न से कर्ता → "किम्?" से कर्म → समान लिङ्ग-वचन-विभक्ति वाले विशेषणों को विशेष्य के पूर्व रखकर अन्वय सिद्ध करें।',
    paradigm: [
      { labelSa: 'अन्वय-क्रमः', labelEn: 'Canonical Prose Order', labelHi: 'शास्त्रीय अन्वय क्रम', forms: ['विशेषणम् → कर्ता → अधिकरणम् → कर्म → क्रिया'] },
    ],
    drills: [
      {
        id: 'w36-d1', kind: 'anvaya',
        promptSa: 'वाण्येका समलङ्करोति पुरुषं या संस्कृता धार्यते', promptIast: 'vāṇyekā samalaṅkaroti puruṣaṃ yā saṃskṛtā dhāryate',
        promptEn: 'Identify the main finite verb (Kriyā) anchoring the principal clause.',
        promptHi: 'प्रधान वाक्य का मुख्य क्रियापद पहचानें।',
        expectedAnswer: 'समलङ्करोति', acceptedAnswers: ['समलङ्करोति'], sutraRef: 'Nīti Śatakam 19',
        tikaEn: 'संस्कृता वाणी एका (Kartā) पुरुषम् (Karma) समलङ्करोति (Kriyā).',
        tikaHi: 'संस्कृता वाणी एका (कर्ता) पुरुषम् (कर्म) समलङ्करोति (क्रिया)।',
        anuvritti: ['अन्वयविधानम्'], choices: ['समलङ्करोति', 'धार्यते', 'वाण्येका', 'पुरुषम्'],
      },
    ],
  },
  {
    w: 37, s: 4,
    sa: 'भर्तृहरि-नीतिशतकम् २ — धैर्य-कर्मपद्धतिः', iast: 'Bhartṛhari’s Nīti Śatakam II (Dhairya & Karma)',
    en: 'Bhartṛhari’s Nīti Śatakam II: Perseverance & Ethical Conduct',
    hi: 'भर्तृहरि-नीतिशतकम् २ — धैर्य व कर्मपद्धति अन्वय',
    src: 'Bhartṛhari · Nīti Śatakam', sutras: 5, prereq: [36],
    psEn: 'Analyze complex multi-clause Śārdūlavikrīḍita and Vasantatilakā stanzas (प्रारभ्यते न खलु विघ्नभयेन नीचैः; न्यार्यात्पथः प्रविचलन्ति पदं न धीराः), mapping passive Karmani verbs and compound adjectives.',
    psHi: 'प्रारभ्यते न खलु विघ्नभयेन नीचैः तथा न्यार्यात्पथः प्रविचलन्ति पदं न धीराः जैसे सुप्रसिद्ध पद्यखण्डों का पदच्छेद, समास-विग्रह व श्लोकान्वय अभ्यास करें।',
    paradigm: [
      { labelSa: 'नीतिशतकम् २७', labelEn: 'Three types of actors', labelHi: 'उत्तम-मध्यम-अधम जन', forms: ['नीचैः (विघ्नभयेन न प्रारभ्यते)', 'मध्यैः (विरमन्ति)', 'उत्तमजनाः (न परित्यजन्ति)'] },
    ],
    drills: [
      {
        id: 'w37-d1', kind: 'vibhakti',
        promptSa: 'प्रारभ्यते न खलु विघ्नभयेन नीचैः (वाच्यम्)', promptIast: 'prārabhyate na khalu vighnabhayena nīcaiḥ',
        promptEn: 'Identify the grammatical Prayoga (voice) of प्रारभ्यते with instrumental agent नीचैः.',
        promptHi: 'तृतीयान्त "नीचैः" कर्ता व "प्रारभ्यते" क्रिया में कौन-सा प्रयोग (वाच्य) है?',
        expectedAnswer: 'कर्मणि', acceptedAnswers: ['कर्मणि', 'कर्मणि प्रयोगः'], sutraRef: '3.1.67 सार्वधातुके यक्',
        tikaEn: 'Agent in 3rd case (नीचैः) + verb with यक्-आत्मनेपद (प्रारभ्यते) marks Karmani Prayoga.',
        tikaHi: 'तृतीयान्त कर्ता और यक्-युक्त आत्मनेपद क्रिया होने से यह कर्मणि प्रयोग है।',
        anuvritti: ['भावकर्मणोः'], choices: ['कर्मणि', 'कर्तरि', 'भावे', 'णिजन्ते'],
      },
    ],
  },
  {
    w: 38, s: 4,
    sa: 'रघुवंशम् १ — सर्गः १ (मङ्गलाचरणं दिलीपवर्णनम्)', iast: 'Kālidāsa’s Raghuvaṃśa Canto 1 (Part I)',
    en: 'Kālidāsa’s Raghuvaṃśa Canto 1 — Invocation & King Dilīpa',
    hi: 'कालिदास-रघुवंशम् सर्ग १ (पूर्वार्ध) — मङ्गलाचरण व दिलीप-चरित',
    src: 'Kālidāsa · Raghuvaṃśa 1.1–45', sutras: 6, prereq: [37],
    psEn: 'Read Kālidāsa’s opening canto alongside Mallinātha’s Sañjīvinī commentary method: वागर्थाविव सम्पृक्तौ (1.1), क्व सूर्यप्रभवो वंशः क्व चाल्पविषया मतिः (1.2), unpacking compact poetic compounds and refined Upamā similes.',
    psHi: 'मल्लिनाथ की सञ्जीविनी टीका की पद्धति से रघुवंशम् प्रथम सर्ग का अध्ययन करें: वागर्थाविव सम्पृक्तौ (१.१) से महाराज दिलीप की वसिष्ठाश्रम यात्रा तक।',
    paradigm: [
      { labelSa: 'रघुवंशम् १.१', labelEn: 'वागर्थाविव = वाक् + अर्थौ + इव', labelHi: 'जश्त्व + अयादि सन्धि', forms: ['वाक् + अर्थौ → वागर्थौ', 'वागर्थौ + इव → वागर्थाविव'] },
    ],
    drills: [
      {
        id: 'w38-d1', kind: 'sandhi',
        promptSa: 'वागर्थौ + इव = ? (रघुवंशम् १.१)', promptIast: 'vāgarthau + iva = ?',
        promptEn: 'Join वागर्थौ + इव by Ayādi-Sandhi (6.1.78 एचोऽयवायावः).',
        promptHi: 'एचोऽयवायावः (६.१.७८) से "वागर्थौ + इव" की सन्धि लिखें।',
        expectedAnswer: 'वागर्थाविव', acceptedAnswers: ['वागर्थाविव'], sutraRef: '6.1.78 एचोऽयवायावः',
        tikaEn: 'औ before vowel इ substitutes आव् → वागर्थ् + आव् + इव = वागर्थाविव.',
        tikaHi: 'इकार परे होने पर औ का आव् आदेश होकर "वागर्थाविव" बनता है।',
        anuvritti: ['अचि (6.1.77)'], choices: ['वागर्थाविव', 'वागर्थौव', 'वागर्थेव', 'वागर्थाव'],
      },
    ],
  },
  {
    w: 39, s: 4,
    sa: 'रघुवंशम् २ — सर्गः १ उत्तरार्धः (वसिष्ठाश्रमः)', iast: 'Kālidāsa’s Raghuvaṃśa Canto 1 (Part II)',
    en: 'Kālidāsa’s Raghuvaṃśa Canto 1 — Vasiṣṭha’s Hermitage',
    hi: 'कालिदास-रघुवंशम् सर्ग १ (उत्तरार्ध) — वसिष्ठाश्रम प्रवेश',
    src: 'Kālidāsa · Raghuvaṃśa 1.46–95', sutras: 5, prereq: [38],
    psEn: 'Study Kālidāsa’s serene twilight description of Vasiṣṭha’s āśrama and the dialogue introducing the celestial cow Nandinī, focusing on subtle verbal roots, participles, and Upajāti closing stanzas.',
    psHi: 'वसिष्ठाश्रम के सायङ्कालीन सौन्दर्य तथा कामधेनु-पुत्री नन्दिनी की कथा का अन्वय व छन्द-विश्लेषण करें।',
    paradigm: [
      { labelSa: 'सर्गान्त-छन्दः', labelEn: 'Canto-closing meter shift', labelHi: 'सर्गान्त छन्द परिवर्तन', forms: ['अनुष्टुप् (1–94) → प्रहर्षिणी (95)'] },
    ],
    drills: [
      {
        id: 'w39-d1', kind: 'dictation',
        promptSa: 'रघुवंशस्य सुप्रसिद्धः टीकाकारः कः?', promptIast: 'Famous commentator on Raghuvaṃśa',
        promptEn: 'Name the classical commentator whose Sañjīvinī Ṭīkā sets the standard for Kālidāsa’s Mahākāvyas.',
        promptHi: 'रघुवंशम् की प्रमाणभूत "सञ्जीविनी" टीका के रचयिता आचार्य कौन हैं?',
        expectedAnswer: 'मल्लिनाथः', acceptedAnswers: ['मल्लिनाथः', 'मल्लिनाथ'], sutraRef: 'सञ्जीविनी टीका',
        tikaEn: 'Kolācala Mallinātha Sūri wrote Sañjīvinī following the vow "नामूलं लिख्यते किञ्चित्" (nothing written without authority).',
        tikaHi: 'आचार्य मल्लिनाथ ने "नामूलं लिख्यते किञ्चित्" प्रतिज्ञा के साथ सञ्जीविनी टीका लिखी।',
        anuvritti: ['काव्यटीका'], choices: ['मल्लिनाथः', 'वरदराजः', 'अमरसिंहः', 'भर्तृहरिः'],
      },
    ],
  },
  {
    w: 40, s: 4,
    sa: 'रघुवंशम् ३ — सर्गः २ (नन्दिनीसेवा व सिंहसंवादः)', iast: 'Kālidāsa’s Raghuvaṃśa Canto 2',
    en: 'Kālidāsa’s Raghuvaṃśa Canto 2 — Nandinī & the Lion Dialogue',
    hi: 'कालिदास-रघुवंशम् सर्ग २ — नन्दिनी-सेवा व सिंहसंवाद',
    src: 'Kālidāsa · Raghuvaṃśa Canto 2', sutras: 6, prereq: [39],
    psEn: 'Read Canto 2 composed entirely in Upajāti meter (अथ प्रजानामधिपः प्रभाते), tracking King Dilīpa’s selfless offer of his own body to the lion Kumbhodara and Kālidāsa’s celebrated moral eloquence.',
    psHi: 'उपजाति छन्द में निबद्ध द्वितीय सर्ग (अथ प्रजानामधिपः प्रभाते) में महाराज दिलीप की नन्दिनी-सेवा तथा कुम्भोदर सिंह से धर्म-संवाद का अन्वय करें।',
    paradigm: [
      { labelSa: 'रघुवंशम् २.२', labelEn: 'छाया इव तां भूपतिरन्वगच्छत्', labelHi: 'उपमा अलङ्कार', forms: ['भूपतिः (कर्ता)', 'ताम् (कर्म)', 'छाया इव (उपमा)', 'अन्वगच्छत् (लङ्)'] },
    ],
    drills: [
      {
        id: 'w40-d1', kind: 'sandhi',
        promptSa: 'अनु + अगच्छत् = ? (रघुवंशम् २.६)', promptIast: 'anu + agacchat = ?',
        promptEn: 'Join अनु + अगच्छत् via Yaṇ-Sandhi (उ + अ → व्).',
        promptHi: '"अनु + अगच्छत्" की यण्-सन्धि करें।',
        expectedAnswer: 'अन्वगच्छत्', acceptedAnswers: ['अन्वगच्छत्'], sutraRef: '6.1.77 इको यणचि',
        tikaEn: 'Final उ of उपसर्ग अनु converts to व् before augment अ → अन्वगच्छत्.',
        tikaHi: 'अनु के उकार का यण् आदेश (व्) होकर "अन्वगच्छत्" रूप बनता है।',
        anuvritti: ['इको यणचि'], choices: ['अन्वगच्छत्', 'अनुगच्छत्', 'अन्वागच्छत्', 'अन्वगच्छत'],
      },
    ],
  },
  {
    w: 41, s: 4,
    sa: 'अलङ्कारशास्त्रम् — उपमा, रूपकम्, उत्प्रेक्षा, श्लेषः, अनुप्रासः', iast: 'Core Alaṅkāras (Poetic Figures)',
    en: 'Classical Alaṅkāras: Upamā, Rūpaka, Utprekṣā, Śleṣa & Anuprāsa',
    hi: 'प्रमुख अलङ्कार — उपमा, रूपक, उत्प्रेक्षा, श्लेष एवं अनुप्रास',
    src: 'Kāvyaprakāśa · Sāhityadarpaṇa', sutras: 6, prereq: [40],
    psEn: 'Identify the five essential poetic figures: Anuprāsa (consonant chime), Upamā (explicit simile with इव/यथा — उपमा कालिदासस्य), Rūpaka (direct identification without इव — वाग्भूषणम्), Utprekṣā (poetic fancy with मन्ये/शङ्के/नूनम्/इव + verb), and Śleṣa (double meaning via punning splits).',
    psHi: 'शब्दालङ्कार अनुप्रास तथा चार प्रमुख अर्थालङ्कारों की पहचान सिद्ध करें: उपमा (इव/यथा द्वारा सादृश्य), रूपक (अभेद आरोप), उत्प्रेक्षा (सम्भावना — मन्ये, नूनम्), श्लेष (एक पद में अनेक अर्थ)।',
    paradigm: [
      { labelSa: 'उपमा (Simile)', labelEn: 'Upameya + Upamāna + इव', labelHi: 'इव/यथा वाचक शब्द', forms: ['वागर्थाविव सम्पृक्तौ'] },
      { labelSa: 'रूपकम् (Metaphor)', labelEn: 'Non-difference (Abheda)', labelHi: 'अभेद आरोप', forms: ['वाग्भूषणं भूषणम्'] },
      { labelSa: 'उत्प्रेक्षा (Fancy)', labelEn: 'Poetic imagining', labelHi: 'सम्भावना (मन्ये/इव)', forms: ['लिम्पतीव तमोऽङ्गानि'] },
    ],
    drills: [
      {
        id: 'w41-d1', kind: 'dictation',
        promptSa: 'वागर्थाविव सम्पृक्तौ — अत्र कः अलङ्कारः?', promptIast: 'vāgarthāviva sampṛktau — which Alaṅkāra?',
        promptEn: 'Identify the Alaṅkāra in "वागर्थाविव सम्पृक्तौ" (united like word and meaning).',
        promptHi: '"वागर्थाविव सम्पृक्तौ" में कौन-सा अर्थालङ्कार है?',
        expectedAnswer: 'उपमा', acceptedAnswers: ['उपमा', 'उपमालङ्कारः'], sutraRef: 'साधर्म्यमुपमा भेदे',
        tikaEn: 'Explicit comparison marked by इव between Pārvatī-Parameśvara and Vāk-Artha is Upamā.',
        tikaHi: '"इव" वाचक पद द्वारा वाक्-अर्थ के साथ सादृश्य वर्णित होने से यहाँ उपमा अलङ्कार है।',
        anuvritti: ['अर्थालङ्कारः'], choices: ['उपमा', 'रूपकम्', 'श्लेषः', 'उत्प्रेक्षा'],
      },
    ],
  },
  {
    w: 42, s: 4,
    sa: 'सरल-संस्कृत-टीका लेखनम्', iast: 'Sarala-Ṭīkā (Sanskrit-to-Sanskrit Paraphrase)',
    en: 'Writing Sanskrit-to-Sanskrit Paraphrase (Sarala-Ṭīkā)',
    hi: 'सरल-संस्कृत-टीका (संस्कृत से संस्कृत व्याख्या) लेखन',
    src: 'Traditional Bhāṣya-Śailī', sutras: 4, prereq: [41],
    psEn: 'Bridge from translation to thinking directly inside Sanskrit: replace poetic compounds with Vigraha-vākyas, substitute rare Amarakośa nouns with everyday Sanskrit glosses (e.g. महीरुहः = वृक्षः), and supply understood elliptical verbs (अध्याहारः).',
    psHi: 'अनुवाद पर निर्भरता त्यागकर संस्कृत पद की व्याख्या संस्कृत में ही करने का अभ्यास करें — समास-विग्रह, अमरकोश से सरल पर्याय (महीरुहः = वृक्षः) और अध्याहृत क्रियापदों का संयोजन।',
    paradigm: [
      { labelSa: 'टीका-पद्धतिः', labelEn: '5 Classical Commentary Steps', labelHi: 'पञ्चाङ्ग व्याख्या', forms: ['पदच्छेदः', 'पदार्थोक्तिः', 'विग्रहः', 'वाक्ययोजना (अन्वयः)', 'आक्षेपाणां समाधानम्'] },
    ],
    drills: [
      {
        id: 'w42-d1', kind: 'dictation',
        promptSa: 'पञ्चाङ्ग-व्याख्यायां प्रथमं किम्? (पदच्छेदः / विग्रहः / अन्वयः)', promptIast: 'First step of 5-fold Sanskrit commentary',
        promptEn: 'What is the very first step in traditional five-fold Sanskrit commentary (व्याख्या)?',
        promptHi: 'पारम्परिक पञ्चाङ्ग संस्कृत-व्याख्या का प्रथम चरण कौन-सा है?',
        expectedAnswer: 'पदच्छेदः', acceptedAnswers: ['पदच्छेदः'], sutraRef: 'पदच्छेदः पदार्थोक्तिर्विग्रहो वाक्ययोजना',
        tikaEn: 'Padaccheda (splitting Sandhi into individual words) always precedes glossing and Anvaya.',
        tikaHi: 'सन्धि-विच्छेद (पदच्छेदः) सर्वप्रथम चरण है, तदनन्तर पदार्थोक्ति, विग्रह और अन्वय होता है।',
        anuvritti: ['व्याख्यालक्षणम्'], choices: ['पदच्छेदः', 'विग्रहः', 'अन्वयः', 'समाधानम्'],
      },
    ],
  },

  // ==================== STAGE 5: WEEKS 43-52 (Aṣṭādhyāyī, Samāsa & Śalākā-Parīkṣā) ====================
  {
    w: 43, s: 5,
    sa: 'अष्टाध्यायी-संरचना — अधिकारः, अनुवृत्तिः, विप्रतिषेधः', iast: 'Aṣṭādhyāyī Mechanics: Adhikāra, Anuvṛtti & Vipratiṣedha',
    en: 'Direct Aṣṭādhyāyī Reading: Adhikāra, Anuvṛtti & Rule Conflict',
    hi: 'अष्टाध्यायी-संरचना — अधिकार, अनुवृत्ति एवं विप्रतिषेध नियम',
    src: 'Aṣṭādhyāyī 1.3.11 · 1.4.2 · 8.2.1', sutras: 8, prereq: [42],
    psEn: 'Navigate the 3,995 sūtras of the Aṣṭādhyāyī directly: Adhikāra heading rules (e.g. प्रत्ययः 3.1.1, कारके 1.4.23), Anuvṛtti vertical inheritance across consecutive sūtras, Vipratiṣedhe paraṃ kāryam (1.4.2 — later rule wins in conflict), and the Sapādasaptādhyāyī vs Tripādī boundary (8.2.1 पूर्वत्रासिद्धम्).',
    psHi: 'अष्टाध्यायी के प्रत्यक्ष अध्ययन की कुञ्जी: अधिकार सूत्र (जैसे प्रत्ययः ३.१.१, कारके १.४.२३), अनुवृत्ति-परम्परा, विप्रतिषेधे परं कार्यम् (१.४.२) तथा सपादसप्ताध्यायी बनाम त्रिपादी (पूर्वत्रासिद्धम् ८.२.१)।',
    paradigm: [
      { labelSa: '1.4.2', labelEn: 'In conflict, later rule prevails', labelHi: 'विप्रतिषेध में पर-सूत्र बलवान्', forms: ['विप्रतिषेधे परं कार्यम्'] },
      { labelSa: '8.2.1', labelEn: 'Tripādī invisible to 1.1–8.1', labelHi: 'सपादसप्ताध्यायी प्रति त्रिपादी असिद्ध', forms: ['पूर्वत्रासिद्धम्'] },
    ],
    drills: [
      {
        id: 'w43-d1', kind: 'sutra_cloze',
        promptSa: 'विप्रतिषेधे ___ कार्यम् । (1.4.2)', promptIast: 'vipratiṣedhe ___ kāryam (1.4.2)',
        promptEn: 'Complete Pāṇini’s rule-conflict resolution sūtra (1.4.2).',
        promptHi: 'दो तुल्यबल सूत्रों के विरोध (विप्रतिषेध) का समाधान सूत्र पूर्ण करें।',
        expectedAnswer: 'परम्', acceptedAnswers: ['परम्', 'परं'], sutraRef: '1.4.2 विप्रतिषेधे परं कार्यम्',
        tikaEn: 'When two rules of equal force apply simultaneously in the same context, the later (परम्) rule takes effect.',
        tikaHi: 'समान बल वाले दो नियमों के एक साथ प्राप्त होने पर परवर्ती (बाद वाला) नियम प्रवृत्त होता है।',
        anuvritti: ['आकडारादेका संज्ञा'], choices: ['परम्', 'पूर्वम्', 'नित्यम्', 'असिद्धम्'],
      },
    ],
  },
  {
    w: 44, s: 5,
    sa: 'समासप्रकरणम् १ — अव्ययीभावः', iast: 'Samāsa I: Avyayībhāva Compounds',
    en: 'Samāsa I: Avyayībhāva (Indeclinable Adverbial Compounds)',
    hi: 'समास-प्रकरण १ — अव्ययीभाव समास एवं विग्रह-वाक्य',
    src: 'Aṣṭādhyāyī 2.1.5–21', sutras: 8, prereq: [43],
    psEn: 'In Avyayībhāva, the first member (an Avyaya/Upasarga) is semantically primary (पूर्वपदार्थप्रधानः) and the whole compound becomes neuter singular indeclinable: उपगङ्गम् (गङ्गायाः समीपम्), यथाशक्ति (शक्तिम् अनतिक्रम्य), प्रतिदिनम् (दिनं दिनं प्रति), निर्मक्षिकम् (मक्षिकाणाम् अभावः).',
    psHi: 'अव्ययीभाव समास पूर्वपदार्थ-प्रधान और नित्य नपुंसकलिङ्ग अव्यय होता है: यथाशक्ति (शक्तिम् अनतिक्रम्य), उपगङ्गम् (गङ्गायाः समीपम्), प्रतिदिनम् (दिनं दिनं प्रति), निर्मक्षिकम् (मक्षिकाणाम् अभावः)।',
    paradigm: [
      { labelSa: 'यथाशक्ति', labelEn: 'According to power', labelHi: 'अनतिक्रम अर्थ', forms: ['शक्तिम् अनतिक्रम्य'] },
      { labelSa: 'उपगङ्गम्', labelEn: 'Near the Gaṅgā', labelHi: 'सामीप्य अर्थ', forms: ['गङ्गायाः समीपम्'] },
    ],
    drills: [
      {
        id: 'w44-d1', kind: 'dictation',
        promptSa: 'यथाशक्ति — लौकिक विग्रहवाक्यम् लिखत', promptIast: 'yathāśakti — Vigraha-vākya',
        promptEn: 'Give the classical Laukika Vigraha-vākya (dissolution) of यथाशक्ति.',
        promptHi: '"यथाशक्ति" का शुद्ध लौकिक विग्रह-वाक्य चुनें या लिखें।',
        expectedAnswer: 'शक्तिम् अनतिक्रम्य', acceptedAnswers: ['शक्तिम् अनतिक्रम्य', 'शक्तिमनतिक्रम्य'], sutraRef: '2.1.6 अव्ययं विभक्तिसमीप...',
        tikaEn: 'यथा here denotes non-transgression (अनतिक्रम्य) of one’s capacity.',
        tikaHi: 'पदार्थानतिवृत्ति अर्थ में "यथा" के योग से "शक्तिम् अनतिक्रम्य" विग्रह होता है।',
        anuvritti: ['अव्ययीभावः (2.1.5)'], choices: ['शक्तिम् अनतिक्रम्य', 'शक्तेः समीपम्', 'शक्तिः च सा', 'शक्त्या युक्तः'],
      },
    ],
  },
  {
    w: 45, s: 5,
    sa: 'समासप्रकरणम् २ — तत्पुरुषः (द्वितीयादि सप्तमीपर्यन्तम्)', iast: 'Samāsa II: Tatpuruṣa Compounds',
    en: 'Samāsa II: Case-Determined Tatpuruṣa (2nd–7th Vibhakti & Nañ)',
    hi: 'समास-प्रकरण २ — विभक्ति तत्पुरुष एवं नञ्-तत्पुरुष',
    src: 'Aṣṭādhyāyī 2.1.22–2.2.22', sutras: 10, prereq: [44],
    psEn: 'Tatpuruṣa is उत्तरपदार्थप्रधानः (second member primary, determining gender/number): शरणमापन्नः = शरणापन्नः (2nd), शङ्कुलया खण्डः = शङ्कुलाखण्डः (3rd), यूपाय दारु = यूपदारु (4th), चोरात् भयम् = चोरभयम् (5th), राज्ञः पुरुषः = राजपुरुषः (6th), अक्षेषु शौण्डः = अक्षशौण्डः (7th), न ब्राह्मणः = अब्राह्मणः (Nañ).',
    psHi: 'तत्पुरुष समास उत्तरपदार्थ-प्रधान होता है तथा पूर्वपद की विभक्ति के आधार पर द्वितीया से सप्तमी तक तथा नञ्-तत्पुरुष कहलाता है: राज्ञः पुरुषः = राजपुरुषः, चोरात् भयम् = चोरभयम्, न सत्यम् = असत्यम्।',
    paradigm: [
      { labelSa: 'षष्ठी तत्पुरुषः', labelEn: 'Genitive Tatpuruṣa (2.2.8)', labelHi: 'षष्ठी (२.२.८)', forms: ['राज्ञः पुरुषः → राजपुरुषः'] },
      { labelSa: 'पञ्चमी तत्पुरुषः', labelEn: 'Ablative Tatpuruṣa (2.1.37)', labelHi: 'पञ्चमी भयेन', forms: ['चोरात् भयम् → चोरभयम्'] },
    ],
    drills: [
      {
        id: 'w45-d1', kind: 'dictation',
        promptSa: 'राजपुरुषः — विग्रहवाक्यम् लिखत', promptIast: 'rājapuruṣaḥ — Vigraha-vākya',
        promptEn: 'Dissolve the Ṣaṣṭhī-Tatpuruṣa compound राजपुरुषः.',
        promptHi: '"राजपुरुषः" का शुद्ध षष्ठी-तत्पुरुष विग्रह-वाक्य लिखें।',
        expectedAnswer: 'राज्ञः पुरुषः', acceptedAnswers: ['राज्ञः पुरुषः'], sutraRef: '2.2.8 षष्ठी',
        tikaEn: 'Consonant stem राजन् drops its final न् inside the compound (8.2.7 नलोपः प्रातिपदिकान्तस्य).',
        tikaHi: 'राज्ञः पुरुषः में नलोपः प्रातिपदिकान्तस्य (८.२.७) से नकार का लोप होकर "राजपुरुषः" बनता है।',
        anuvritti: ['तत्पुरुषः (2.1.22)'], choices: ['राज्ञः पुरुषः', 'राजा च असौ पुरुषः', 'राजा पुरुषः यस्य सः', 'राजा च पुरुषः च'],
      },
    ],
  },
  {
    w: 46, s: 5,
    sa: 'समासप्रकरणम् ३ — कर्मधारयः एवं द्विगुः', iast: 'Samāsa III: Karmadhāraya & Dvigu',
    en: 'Samāsa III: Karmadhāraya (Appositional) & Dvigu (Numerical)',
    hi: 'समास-प्रकरण ३ — कर्मधारय एवं द्विगु समास',
    src: 'Aṣṭādhyāyī 1.2.42 · 2.1.52–57', sutras: 8, prereq: [45],
    psEn: 'Karmadhāraya is a Samānādhikaraṇa Tatpuruṣa where both members share the same grammatical case: नीलम् उत्पलम् = नीलोत्पलम् (qualifier-qualified), घन इव श्यामः = घनश्यामः (Upamāna). When the first member is a numeral denoting an aggregate, it becomes Dvigu: त्रयाणां भुवनानां समाहारः = त्रिभुवनम्.',
    psHi: 'समानाधिकरण तत्पुरुष ही कर्मधारय है (नीलम् उत्पलम् = नीलोत्पलम्; घन इव श्यामः = घनश्यामः)। संख्यापूर्व कर्मधारय समाहार अर्थ में द्विगु कहलाता है (त्रयाणां भुवनानां समाहारः = त्रिभुवनम्, पञ्चानां गवां समाहारः = पञ्चगवम्)।',
    paradigm: [
      { labelSa: 'कर्मधारयः', labelEn: 'Qualifier + Noun', labelHi: 'विशेषण-विशेष्य', forms: ['नीलम् उत्पलम् → नीलोत्पलम्', 'महान् राजा → महाराजः'] },
      { labelSa: 'द्विगुः', labelEn: 'Numeral Aggregate', labelHi: 'संख्यापूर्वो द्विगुः', forms: ['त्रिभुवनम्', 'पञ्चवटी', 'सप्तशती'] },
    ],
    drills: [
      {
        id: 'w46-d1', kind: 'dictation',
        promptSa: 'नीलोत्पलम् — समासनाम चिनुत', promptIast: 'nīlotpalam — identify Samāsa',
        promptEn: 'Identify the Samāsa type of नीलोत्पलम् (नीलम् उत्पलम् = blue lotus).',
        promptHi: '"नीलोत्पलम्" (नीलम् उत्पलम्) में कौन-सा समास है?',
        expectedAnswer: 'कर्मधारयः', acceptedAnswers: ['कर्मधारयः', 'कर्मधारय'], sutraRef: '2.1.57 विशेषणं विशेष्येण बहुलम्',
        tikaEn: 'Both members are nominative neuter referring to the same lotus (Samānādhikaraṇa).',
        tikaHi: 'विशेषण (नीलम्) और विशेष्य (उत्पलम्) समानाधिकरण होने से यह कर्मधारय है।',
        anuvritti: ['तत्पुरुषः'], choices: ['कर्मधारयः', 'बहुव्रीहिः', 'द्वन्द्वः', 'अव्ययीभावः'],
      },
    ],
  },
  {
    w: 47, s: 5,
    sa: 'समासप्रकरणम् ४ — बहुव्रीहिः एवं द्वन्द्वः', iast: 'Samāsa IV: Bahuvrīhi & Dvandva',
    en: 'Samāsa IV: Bahuvrīhi (Exocentric) & Dvandva (Copulative)',
    hi: 'समास-प्रकरण ४ — बहुव्रीहि एवं द्वन्द्व समास',
    src: 'Aṣṭādhyāyī 2.2.23–29', sutras: 8, prereq: [46],
    psEn: 'Bahuvrīhi (अनेकमन्यपदार्थे 2.2.24) points to an external referent not named inside the compound: पीतम् अम्बरं यस्य सः = पीताम्बरः (Viṣṇu). Dvandva (चार्थे द्वन्द्वः 2.2.29) joins co-equal terms: रामश्च लक्ष्मणश्च = रामलक्ष्मणौ (Itaretara, dual/plural) and पाणी च पादौ च तेषां समाहारः = पाणिपादम् (Samāhāra, neuter singular).',
    psHi: 'अन्यपदार्थ-प्रधान समास बहुव्रीहि है (पीतम् अम्बरं यस्य सः = पीताम्बरः; चक्रं पाणौ यस्य सः = चक्रपाणिः)। उभयपदार्थ-प्रधान समास द्वन्द्व है — इतरेतर द्वन्द्व (रामलक्ष्मणौ) तथा समाहार द्वन्द्व (पाणिपादम्)।',
    paradigm: [
      { labelSa: 'बहुव्रीहिः (2.2.24)', labelEn: 'External referent (यस्य सः)', labelHi: 'अन्यपदार्थ-प्रधान', forms: ['पीताम्बरः', 'चक्रपाणिः', 'दशाननः'] },
      { labelSa: 'द्वन्द्वः (2.2.29)', labelEn: 'Itaretara & Samāhāra', labelHi: 'चार्थे द्वन्द्वः', forms: ['रामलक्ष्मणौ', 'मातापितरौ', 'पाणिपादम्'] },
    ],
    drills: [
      {
        id: 'w47-d1', kind: 'dictation',
        promptSa: 'पीतम् अम्बरं यस्य सः = ?', promptIast: 'pītam ambaraṃ yasya saḥ = ?',
        promptEn: 'Form the Bahuvrīhi compound referring to Viṣṇu ("whose garment is yellow").',
        promptHi: '"पीतम् अम्बरं यस्य सः" का समस्त पद लिखें।',
        expectedAnswer: 'पीताम्बरः', acceptedAnswers: ['पीताम्बरः'], sutraRef: '2.2.24 अनेकमन्यपदार्थे',
        tikaEn: 'Unlike Karmadhāraya पीताम्बरम् (neuter: yellow cloth), Bahuvrīhi takes the masculine gender of its external referent: पीताम्बरः.',
        tikaHi: 'कर्मधारय में नपुंसक "पीताम्बरम्" (पीला वस्त्र) होता है, किन्तु बहुव्रीहि में अन्यपदार्थ (विष्णु) के अनुसार पुँल्लिङ्ग "पीताम्बरः" होता है।',
        anuvritti: ['शेषो बहुव्रीहिः (2.2.23)'], choices: ['पीताम्बरः', 'पीताम्बरम्', 'पीताम्बरौ', 'पीताम्बरा'],
      },
    ],
  },
  {
    w: 48, s: 5,
    sa: 'तद्धित-प्रत्ययाः (अपत्य, मतुप्, भावप्रत्ययाः)', iast: 'Taddhita Secondary Nominal Derivatives',
    en: 'Taddhita Suffixes (Patronymics, Possessives & Abstract Nouns)',
    hi: 'तद्धित प्रत्यय — अपत्यार्थक अण्, मतुप् तथा त्व/तल् भावप्रत्यय',
    src: 'Aṣṭādhyāyī Adhyāyas 4–5', sutras: 8, prereq: [47],
    psEn: 'Taddhita suffixes attach to nominals (Prātipadikas) to build vast classical vocabulary: Patronymic अण्/इञ् with initial Vṛddhi (वसुदेव → वासुदेवः; दशरथ → दाशरथिः; मनु → मानवः), Possessive मतुप्/वत् (बुद्धि → बुद्धिमान्; धन → धनवान्), and Abstract भाव त्व (neuter: गुरुत्वम्) / तल् (feminine: गुरुता).',
    psHi: 'प्रातिपदिकों से जुड़ने वाले तद्धित प्रत्यय: अपत्य अण्/इञ् (आदि-वृद्धि सहित — वसुदेव → वासुदेवः, दशरथ → दाशरथिः), मतुप् (बुद्धिमान्, धनवान्), तथा भावार्थक त्व (नपुं. — महत्त्वम्) व तल् (स्त्री. — महत्ता)।',
    paradigm: [
      { labelSa: 'अपत्य (अण् / इञ्)', labelEn: 'Initial Vṛddhi derivative', labelHi: 'आदि-वृद्धि तद्धित', forms: ['वसुदेव → वासुदेवः', 'दशरथ → दाशरथिः', 'कुन्ती → कौन्तेयः'] },
      { labelSa: 'भाव (त्व / तल्)', labelEn: 'Abstract noun (-ness)', labelHi: 'भाववाचक संज्ञा', forms: ['गुरुत्वम् / गुरुता', 'विद्वत्त्वम् / विद्वत्ता'] },
    ],
    drills: [
      {
        id: 'w48-d1', kind: 'dictation',
        promptSa: 'दशरथस्य अपत्यं पुमान् (दशरथ + इञ्) = ?', promptIast: 'daśaratha + iñ = ?',
        promptEn: 'Form the patronymic Taddhita ("son of Daśaratha") with initial Vṛddhi.',
        promptHi: '"दशरथ का पुत्र" — इञ् तद्धित प्रत्यय से निष्पन्न पद लिखें।',
        expectedAnswer: 'दाशरथिः', acceptedAnswers: ['दाशरथिः'], sutraRef: '4.1.95 अत इञ् / 7.2.117 तद्धितेष्वचामादेः',
        tikaEn: 'Initial अ of दशरथ lengthens to Vṛddhi आ before ञित् suffix इञ् → दाशरथिः.',
        tikaHi: 'तद्धितेष्वचामादेः (७.२.११७) से आदि अकार की वृद्धि आ होकर "दाशरथिः" बनता है।',
        anuvritti: ['तस्यापत्यम् (4.1.92)'], choices: ['दाशरथिः', 'दशरथिः', 'दाशरथः', 'दाशरथेयः'],
      },
    ],
  },
  {
    w: 49, s: 5,
    sa: 'स्त्रीप्रत्ययाः (टाप्, ङीप्, ङीष्)', iast: 'Strī-Pratyaya (Feminine Suffixes)',
    en: 'Feminine Derivational Suffixes (Ṭāp, Ṅīp, Ṅīṣ)',
    hi: 'स्त्रीप्रत्यय प्रकरण — टाप्, ङीप् एवं ङीष्',
    src: 'Aṣṭādhyāyī 4.1.3–81', sutras: 6, prereq: [48],
    psEn: 'Derive exact feminine stems under the Adhikāra स्त्रियाम् (4.1.3): अजाद्यतष्टाप् (4.1.4 — -आ: बाल → बाला, अजा, चटका; note इकार-आगम in कारक → कारिका), ऋन्नेभ्यो ङीप् (4.1.5 — -ई: कर्तृ → कर्त्री, दण्डिन् → दण्डिनी, भवत् → भवती), and गौरादिभ्यश्च (4.1.41 — गौर → गौरी, नर्तक → नर्तकी).',
    psHi: '"स्त्रियाम्" अधिकार में मुख्य स्त्रीप्रत्यय: टाप् (बाल → बाला, शिक्षक → शिक्षिका), ङीप् (कर्तृ → कर्त्री, विद्वस् → विदुषी, भवत् → भवती) तथा ङीष् (गौर → गौरी, नर्तक → नर्तकी)।',
    paradigm: [
      { labelSa: 'टाप् (-आ)', labelEn: '4.1.4 अजाद्यतष्टाप्', labelHi: 'अकारान्त → आ', forms: ['बाल → बाला', 'नायक → नायिका'] },
      { labelSa: 'ङीप् / ङीष् (-ई)', labelEn: '4.1.5 / 4.1.41', labelHi: 'ऋकारान्त / नकारान्त / गौरादि', forms: ['कर्तृ → कर्त्री', 'विद्वस् → विदुषी', 'गौर → गौरी'] },
    ],
    drills: [
      {
        id: 'w49-d1', kind: 'dictation',
        promptSa: 'विद्वस् + ङीप् (स्त्रीलिङ्ग प्रथमा एकवचन)', promptIast: 'vidvas + ṅīp (feminine scholar)',
        promptEn: 'Give the feminine singular form of विद्वस् ("learned woman").',
        promptHi: '"विद्वस्" का स्त्रीलिङ्ग प्रथमा एकवचन रूप लिखें।',
        expectedAnswer: 'विदुषी', acceptedAnswers: ['विदुषी'], sutraRef: '4.1.6 उगितश्च / 6.4.131 वसोः सम्प्रसारणम्',
        tikaEn: 'Samprasāraṇa (व → उ) + ष् (after उ) + ङीप् (-ई) yields विदुषी.',
        tikaHi: 'वसु-सम्प्रसारण (व→उ), षत्व तथा ङीप् प्रत्यय होकर "विदुषी" सिद्ध होता है।',
        anuvritti: ['स्त्रियाम् (4.1.3)'], choices: ['विदुषी', 'विद्वसी', 'विद्वाना', 'विदुशी'],
      },
    ],
  },
  {
    w: 50, s: 5,
    sa: 'तैत्तिरीयोपनिषद् १ — शिक्षावल्ली (अनुवाकाः १–६)', iast: 'Taittirīya Upaniṣad: Śikṣāvallī I',
    en: 'Taittirīya Upaniṣad I — Śikṣāvallī (Anuvākas 1–6)',
    hi: 'तैत्तिरीयोपनिषद् १ — शिक्षावल्ली (अनुवाक १–६)',
    src: 'Kṛṣṇa Yajurveda · Taittirīya Upaniṣad', sutras: 6, prereq: [49],
    psEn: 'Study the ancient Gurukul manifesto of phonetics and study (शीक्षां व्याख्यास्यामः — वर्णः स्वरः मात्रा बलम् साम सन्तानः), connecting the Vedic phonetic triad directly back to Week 1 Pāṇinīya Śikṣā.',
    psHi: 'तैत्तिरीयोपनिषद् की शिक्षावल्ली (शीक्षां व्याख्यास्यामः — वर्णः स्वरः मात्रा बलं साम सन्तानः) का पदच्छेद, सस्वर पाठ एवं भाष्य-अर्थ सहित अध्ययन करें।',
    paradigm: [
      { labelSa: 'षड् शिक्षा-अङ्गानि', labelEn: 'Six Pillars of Śikṣā', labelHi: 'शिक्षा के षड् अङ्ग', forms: ['वर्णः', 'स्वरः', 'मात्रा', 'बलम्', 'साम', 'सन्तानः'] },
    ],
    drills: [
      {
        id: 'w50-d1', kind: 'sutra_cloze',
        promptSa: 'वर्णः स्वरः मात्रा बलं साम ___ । (शिक्षावल्ली १.२)', promptIast: 'varṇaḥ svaraḥ mātrā balaṃ sāma ___',
        promptEn: 'Complete the sixth pillar of Vedic Śikṣā denoting continuous euphonic junction (Sandhi).',
        promptHi: 'शिक्षावल्ली के छठे शिक्षा-अङ्ग ("सन्तानः" — संहिता) से वाक्य पूर्ण करें।',
        expectedAnswer: 'सन्तानः', acceptedAnswers: ['सन्तानः'], sutraRef: 'Taittirīya Upaniṣad 1.2',
        tikaEn: 'सन्तानः refers to uninterrupted Saṃhitā (Sandhi continuity) during Vedic recitation.',
        tikaHi: 'सन्तानः का तात्पर्य वेदमन्त्रों में पद-संहिता (सन्धि की अविच्छिन्नता) से है।',
        anuvritti: ['शिक्षाध्यायः'], choices: ['सन्तानः', 'छन्दः', 'समासः', 'विग्रहः'],
      },
    ],
  },
  {
    w: 51, s: 5,
    sa: 'तैत्तिरीयोपनिषद् २ — समावर्तनोपदेशः (अनुवाकः ११)', iast: 'Taittirīya Upaniṣad II: Convocation Address',
    en: 'Taittirīya Upaniṣad II — The Gurukul Convocation (Anuvāka 11)',
    hi: 'तैत्तिरीयोपनिषद् २ — गुरुकुल समावर्तन-उपदेश (अनुवाक ११)',
    src: 'Taittirīya Upaniṣad 1.11', sutras: 5, prereq: [50],
    psEn: 'Read the timeless Gurukul graduation discourse: सत्यं वद । धर्मं चर । स्वाध्यायान्मा प्रमदः । मातृदेवो भव । पितृदेवो भव । आचार्यदेवो भव । अतिथिदेवो भव — analyzing every Loṭ imperative, Apādāna ablative (स्वाध्यायात्), and Bahuvrīhi compound (आचार्यदेवः).',
    psHi: 'गुरुकुल के समावर्तन-उपदेश (सत्यं वद, धर्मं चर, स्वाध्यायान्मा प्रमदः, आचार्यदेवो भव) का व्याकरणिक विश्लेषण करें — लोट्-लकार, पञ्चमी अपादान और बहुव्रीहि समास।',
    paradigm: [
      { labelSa: 'समावर्तन-वाक्यानि', labelEn: 'Convocation Imperatives', labelHi: 'आचार्य-अनुशासन', forms: ['सत्यं वद', 'धर्मं चर', 'स्वाध्यायान्मा प्रमदः', 'आचार्यदेवो भव'] },
    ],
    drills: [
      {
        id: 'w51-d1', kind: 'sandhi',
        promptSa: 'स्वाध्यायात् + मा = ? (तैत्तिरीय १.११)', promptIast: 'svādhyāyāt + mā = ?',
        promptEn: 'Join स्वाध्यायात् + मा via Anunāsika-Sandhi (8.4.45 यरोऽनुनासिकेऽनुनासिको वा).',
        promptHi: 'अनुनासिक सन्धि (८.४.४५) से "स्वाध्यायात् + मा" का रूप लिखें।',
        expectedAnswer: 'स्वाध्यायान्मा', acceptedAnswers: ['स्वाध्यायान्मा'], sutraRef: '8.4.45 यरोऽनुनासिकेऽनुनासिको वा',
        tikaEn: 'Before nasal म्, word-final dental त् becomes nasal न् → स्वाध्यायान्मा.',
        tikaHi: 'अनुनासिक "म्" परे होने पर पदान्त त् का अनुनासिक न् होकर "स्वाध्यायान्मा" बनता है।',
        anuvritti: ['पदान्तस्य'], choices: ['स्वाध्यायान्मा', 'स्वाध्यायाद्मा', 'स्वाध्यायात्मा', 'स्वाध्यायान्माः'],
      },
    ],
  },
  {
    w: 52, s: 5,
    sa: 'शलाका-परीक्षा — वार्षिक-समावर्तन-मूल्याङ्कनम्', iast: 'Śalākā-Parīkṣā · Capstone Mastery Examination',
    en: 'Śalākā-Parīkṣā Capstone Examination (52-Week Synthesis)',
    hi: 'शलाका-परीक्षा — वार्षिक पूर्ण-दक्षता महापरीक्षा',
    src: 'Traditional Gurukul Śalākā-Parīkṣā', sutras: 10, prereq: [51],
    psEn: 'In the classical Śalākā-Parīkṣā, an examiner inserts a golden needle (Śalākā) into any page of a manuscript, and the scholar must immediately perform Padaccheda, cite the governing Pāṇinian sūtra, scan the Chandas meter, construct the Ślokānvaya, and compose pure Sanskrit prose. Complete all capstone derivations below to seal your 1-year Gurukul course.',
    psHi: 'पारम्परिक शलाका-परीक्षा में परीक्षक किसी भी ग्रन्थ-पृष्ठ पर शलाका रखकर पदच्छेद, पाणिनीय सूत्र-उद्धरण, छन्दःपरीक्षण, समास-विग्रह, श्लोकान्वय एवं शुद्ध संस्कृत रचना की परीक्षा लेते हैं। नीचे चारों महाप्रश्न सिद्ध कर वार्षिक पाठ्यक्रम पूर्ण करें।',
    paradigm: [
      { labelSa: 'परीक्षा-अङ्गानि', labelEn: '5 Capstone Competencies', labelHi: 'पञ्च परीक्षा-स्तम्भ', forms: ['पदच्छेदः', 'सूत्रोल्लेखः', 'छन्दःपरीक्षणम्', 'समासविग्रहः', 'श्लोकान्वयः'] },
    ],
    drills: [
      {
        id: 'w52-d1', kind: 'sandhi',
        promptSa: 'सुधी + उपास्यः = ? (लघुसिद्धान्त प्रथम उदाहरणम्)', promptIast: 'sudhī + upāsyaḥ = ?',
        promptEn: 'Capstone Derivation 1: Join सुधी + उपास्यः citing इको यणचि (6.1.77).',
        promptHi: 'शलाका प्रश्न १: इको यणचि (६.१.७७) द्वारा "सुधी + उपास्यः" सिद्ध करें।',
        expectedAnswer: 'सुध्युपास्यः', acceptedAnswers: ['सुध्युपास्यः'], sutraRef: '6.1.77 इको यणचि',
        tikaEn: 'ई before उ becomes य् → सुध् + य् + उपास्यः = सुध्युपास्यः.',
        tikaHi: 'उकार परे रहने पर ईकार का य् आदेश होकर "सुध्युपास्यः" बनता है।',
        anuvritti: ['संहितायाम्'], choices: ['सुध्युपास्यः', 'सुधोपास्यः', 'सुधीपास्यः', 'सुध्युपास्य'],
      },
      {
        id: 'w52-d2', kind: 'pratyahaara',
        promptSa: 'झलां जशोऽन्ते — "जश्" प्रत्याहारस्य पञ्च वर्णाः के?', promptIast: 'Count/Name Pratyāhāra जश्',
        promptEn: 'Capstone Derivation 2: Enter the Pratyāhāra standing for all 33 consonants.',
        promptHi: 'शलाका प्रश्न २: समस्त ३३ व्यञ्जनों का बोधक प्रत्याहार लिखें।',
        expectedAnswer: 'हल्', acceptedAnswers: ['हल्', 'hal'], sutraRef: '1.1.71 आदिरन्त्येन सहेता',
        tikaEn: 'Starts at ह (Sūtra 5) and closes at final ल् (Sūtra 14) → हल्.',
        tikaHi: 'पाँचवें सूत्र के ह से चतुर्दश सूत्र के ल् तक — हल्।',
        anuvritti: ['माहेश्वरसूत्राणि'], choices: ['हल्', 'अच्', 'झल्', 'जश्'],
      },
      {
        id: 'w52-d3', kind: 'dictation',
        promptSa: 'त्रिभुवनम् — समास-प्रकारः कः?', promptIast: 'tribhuvanam — Samāsa classification',
        promptEn: 'Capstone Derivation 3: Classify the compound त्रिभुवनम् (त्रयाणां भुवनानां समाहारः).',
        promptHi: 'शलाका प्रश्न ३: "त्रिभुवनम्" (त्रयाणां भुवनानां समाहारः) किस समास का उदाहरण है?',
        expectedAnswer: 'द्विगुः', acceptedAnswers: ['द्विगुः', 'द्विगु'], sutraRef: '2.1.52 संख्यापूर्वो द्विगुः',
        tikaEn: 'Numeral-initial compound denoting a neuter aggregate is Samāhāra-Dvigu.',
        tikaHi: 'संख्यापूर्व समाहार अर्थ होने से यह समाहार-द्विगु समास है।',
        anuvritti: ['तत्पुरुषः'], choices: ['द्विगुः', 'द्वन्द्वः', 'अव्ययीभावः', 'बहुव्रीहिः'],
      },
    ],
  },
];

export const CURRICULUM_52_WEEKS: CurriculumWeek[] = RAW_52_WEEKS.map((r) => ({
  weekNumber: r.w,
  sopanaNumber: r.s,
  sanskritTitle: r.sa,
  iastTitle: r.iast,
  titleEn: r.en,
  titleHi: r.hi,
  summaryEn: r.psEn.slice(0, 155) + (r.psEn.length > 155 ? '…' : ''),
  summaryHi: r.psHi.slice(0, 155) + (r.psHi.length > 155 ? '…' : ''),
  pathasaraEn: r.psEn,
  pathasaraHi: r.psHi,
  keyTextSource: r.src,
  sutraCount: r.sutras,
  prerequisiteWeeks: r.prereq,
  paradigmTable: r.paradigm,
  drills: r.drills,
}));

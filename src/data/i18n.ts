export type Medium = 'en' | 'hi';

export interface UiStrings {
  brandSanskrit: string;
  brandRoman: string;
  mediumLabel: string;
  mediumEnLabel: string;
  mediumHiLabel: string;
  iastToggleShow: string;
  iastToggleHide: string;
  navSyllabus: string;
  navSutraStudio: string;
  navVyakarana: string;
  navKavya: string;
  navAmarakosha: string;
  authSignIn: string;
  authSignOut: string;
  authGuest: string;
  authSynced: string;
  dinacharyaTitle: string;
  dinacharyaCompleted: string;
  blocks: {
    pratahParayanam: { sa: string; label: string; desc: string };
    sambhashanaAbhyasa: { sa: string; label: string; desc: string };
    vyakaranaShastram: { sa: string; label: string; desc: string };
    pathanamAnvaya: { sa: string; label: string; desc: string };
    lekhanam: { sa: string; label: string; desc: string };
  };
  syllabus: {
    heading: string;
    subtitle: string;
    allStages: string;
    stagePrefix: string;
    weekPrefix: string;
    sutrasUnit: string;
    masteredSeal: string;
    lockedPrefix: string;
    openUnit: string;
    continueUnit: string;
    overrideUnlock: string;
    progressLabel: string;
    weeksCompleted: string;
  };
  desk: {
    backToSyllabus: string;
    tabPathasara: string;
    tabAbhyasa: string;
    mulaHeader: string;
    tikaHeader: string;
    paradigmTitle: string;
    beginDrills: string;
    markRead: string;
    guidebookRead: string;
    anuvrittiLabel: string;
    sutraRefLabel: string;
    vibhaktiLegendTitle: string;
    inputPlaceholder: string;
    imeHint: string;
    checkAnswer: string;
    nextDrill: string;
    prevDrill: string;
    drillCounter: string;
    verifiedLabel: string;
    diagnosticLabel: string;
    hindiAlertBadge: string;
    shortcutsHint: string;
    unitMasteredBanner: string;
  };
  sutraStudio: {
    heading: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    chantBtn: string;
    stopChantBtn: string;
    padacchedaLabel: string;
    anuvrittiLabel: string;
    caseMapLabel: string;
    clozeLevelLabel: string;
    recallPlaceholder: string;
    verifyRecall: string;
    fsrsHeading: string;
    fsrsNextInterval: string;
    fsrsRatings: [string, string, string, string];
  };
  vyakarana: {
    heading: string;
    subtitle: string;
    tabShiksha: string;
    tabSandhi: string;
    tabSubanta: string;
    tabSamasa: string;
    tabLekhana: string;
    pratyaharaPrompt: string;
    pratyaharaBtn: string;
    sandhiFirst: string;
    sandhiSecond: string;
    sandhiJoinBtn: string;
    sandhiSplitPrompt: string;
    sandhiSplitBtn: string;
    subantaStem: string;
    tinantaStem: string;
    samasaPrompt: string;
    samasaCheckBtn: string;
    lekhanaImeTitle: string;
    lekhanaAudioTitle: string;
    recordStart: string;
    recordStop: string;
    playReference: string;
    hindiInterferenceTitle: string;
  };
  kavya: {
    heading: string;
    subtitle: string;
    tabChandas: string;
    tabAnvaya: string;
    verseInputLabel: string;
    scanBtn: string;
    meterIdentified: string;
    lakshanaLabel: string;
    ganasLabel: string;
    syllableBreakdown: string;
    anvayaInstruction: string;
    anvayaReset: string;
    anvayaCheck: string;
    padacchedaBank: string;
    proseOrderTray: string;
  };
  amarakosha: {
    heading: string;
    subtitle: string;
    allVargas: string;
    revealMeaning: string;
    hideMeaning: string;
    synonymsLabel: string;
    genderLabel: string;
    dueCount: string;
    nextReviewIn: string;
    days: string;
  };
}

export const UI_STRINGS: Record<Medium, UiStrings> = {
  en: {
    brandSanskrit: 'शारदा गुरुकुलम्',
    brandRoman: 'Śāradā Gurukulam',
    mediumLabel: 'माध्यमः',
    mediumEnLabel: 'English → संस्कृतम्',
    mediumHiLabel: 'हिन्दी → संस्कृतम्',
    iastToggleShow: 'Show IAST',
    iastToggleHide: 'Hide IAST',
    navSyllabus: 'Sopāna-Krama',
    navSutraStudio: 'Kaṇṭhastha',
    navVyakarana: 'Vyākaraṇa & Śikṣā',
    navKavya: 'Kāvya & Chandas',
    navAmarakosha: 'Amarakośa',
    authSignIn: 'Sign in',
    authSignOut: 'Sign out',
    authGuest: 'Local Desk',
    authSynced: 'Cloud SQL Synced',
    dinacharyaTitle: 'Dinacharyā · Daily Discipline',
    dinacharyaCompleted: 'completed today',
    blocks: {
      pratahParayanam: {
        sa: 'प्रातःपारायणम्',
        label: 'Pārāyaṇam',
        desc: 'Morning sūtra & śabdarūpa chanting',
      },
      sambhashanaAbhyasa: {
        sa: 'सम्भाषणाभ्यासः',
        label: 'Saṃbhāṣaṇam',
        desc: 'Direct-method spoken & listening drills',
      },
      vyakaranaShastram: {
        sa: 'व्याकरणशास्त्रम्',
        label: 'Vyākaraṇam',
        desc: 'Pāṇinian rules, Sandhi & derivations',
      },
      pathanamAnvaya: {
        sa: 'पठनमन्वयश्च',
        label: 'Paṭhanam',
        desc: 'Text reading & Ślokānvaya prose order',
      },
      lekhanam: {
        sa: 'लेखनम्',
        label: 'Lekhanam',
        desc: 'Devanāgarī script, dictation & composition',
      },
    },
    syllabus: {
      heading: 'Sopāna-Krama · 52-Week Gurukul Curriculum',
      subtitle:
        'A five-stage classical progression from Māheśvara phonetics to Aṣṭādhyāyī structural mastery and Śalākā-Parīkṣā.',
      allStages: 'All 5 Sopānas',
      stagePrefix: 'Sopāna',
      weekPrefix: 'Week',
      sutrasUnit: 'sūtras',
      masteredSeal: 'Kaṇṭhastha',
      lockedPrefix: 'Requires Week',
      openUnit: 'Open Pāṭha-Sāra',
      continueUnit: 'Continue Study',
      overrideUnlock: 'Audit Unit',
      progressLabel: 'Year Mastery',
      weeksCompleted: 'of 52 weeks sealed',
    },
    desk: {
      backToSyllabus: 'Back to Sopāna-Krama',
      tabPathasara: 'Pāṭha-Sāra (Guidebook)',
      tabAbhyasa: 'Abhyāsa (Active Drills)',
      mulaHeader: 'Mūla · Primary Sanskrit Text',
      tikaHeader: 'Ṭīkā · Grammatical Marginalia',
      paradigmTitle: 'Reference Paradigm Table',
      beginDrills: 'Begin Active Recall Drills',
      markRead: 'Mark Pāṭha-Sāra Studied',
      guidebookRead: 'Pāṭha-Sāra Studied',
      anuvrittiLabel: 'Anuvṛtti (Inherited Context)',
      sutraRefLabel: 'Pāṇinian Citation',
      vibhaktiLegendTitle: 'Pāṇinian Case Convention',
      inputPlaceholder: 'Type Devanāgarī or phonetic IAST/SLP1 (e.g. devendraH)...',
      imeHint: 'Live phonetic IME active · Shortcuts: 1–4 select choice, Enter check',
      checkAnswer: 'Verify Derivation',
      nextDrill: 'Next Prompt',
      prevDrill: 'Previous',
      drillCounter: 'Prompt',
      verifiedLabel: 'Verified · Śuddham',
      diagnosticLabel: 'Pāṇinian Diagnostic',
      hindiAlertBadge: 'Phonetic Transfer Check',
      shortcutsHint: 'Keys: 1–4 choose · Enter verify',
      unitMasteredBanner: 'Unit 100% mastered — Kaṇṭhastha seal engraved on your syllabus ledger.',
    },
    sutraStudio: {
      heading: 'Kaṇṭhasthīkaraṇam · Sūtra Memorization Studio',
      subtitle:
        'Four-stage traditional sūtra internalization: metered listening, Vibhakti & Anuvṛtti mapping, progressive blind cloze, and FSRS retention scheduling.',
      step1: '1. Śravaṇa & Padaccheda',
      step2: '2. Anuvṛtti & Vibhakti Map',
      step3: '3. Progressive Cloze Recall',
      step4: '4. FSRS Retention Schedule',
      chantBtn: 'Recite Metered Cadence',
      stopChantBtn: 'Stop Recitation',
      padacchedaLabel: 'Word-by-Word Padaccheda',
      anuvrittiLabel: 'Inherited Anuvṛtti Terms',
      caseMapLabel: 'Pāṇinian Vibhakti Structural Roles',
      clozeLevelLabel: 'Cloze Occlusion Depth',
      recallPlaceholder: 'Enter full Devanāgarī sūtra or phonetic input (include halanta/visarga)...',
      verifyRecall: 'Validate Exact Orthography',
      fsrsHeading: 'Rate Recall Stability (FSRS)',
      fsrsNextInterval: 'Scheduled Next Review',
      fsrsRatings: ['Again · 1d', 'Hard · 3d', 'Good · 7d', 'Easy · 21d+'],
    },
    vyakarana: {
      heading: 'Vyākaraṇa & Śikṣā Computational Workbench',
      subtitle:
        'Deterministic Pāṇinian engine: 14 Māheśvara Sūtras, Pratyāhāra expansion, Sandhi junction & splitting, Subanta/Tiṅanta inflection, Samāsa Vigraha, and Devanāgarī audio lab.',
      tabShiksha: 'Māheśvara & Śikṣā',
      tabSandhi: 'Sandhi Engine',
      tabSubanta: 'Subanta & Tiṅanta',
      tabSamasa: 'Samāsa Vigraha',
      tabLekhana: 'Devanāgarī & Audio Lab',
      pratyaharaPrompt: 'Enter Pratyāhāra (e.g. अच्, हल्, यण्, जश्, अक्, एच्)',
      pratyaharaBtn: 'Compute Pratyāhāra',
      sandhiFirst: 'Pūrva-pada (First Word)',
      sandhiSecond: 'Para-pada (Second Word)',
      sandhiJoinBtn: 'Apply Pāṇinian Sandhi',
      sandhiSplitPrompt: 'Joined Word for Padaccheda Split (e.g. देवेन्द्रः, इत्यादि, वागीशः)',
      sandhiSplitBtn: 'Analyze Sandhi Split',
      subantaStem: 'Prātipadika Stem',
      tinantaStem: 'Dhātu Stem',
      samasaPrompt: 'Type Vigraha-vākya (Dissolution)',
      samasaCheckBtn: 'Validate Vigraha',
      lekhanaImeTitle: 'Deterministic Phonetic Devanāgarī IME (SLP1 / IAST / Bolnagri)',
      lekhanaAudioTitle: 'Web Audio Recitation & Waveform Cadence Recorder',
      recordStart: 'Record Recitation',
      recordStop: 'Stop Recording',
      playReference: 'Play Reference Cadence',
      hindiInterferenceTitle: 'Phonetic & Orthographic Transfer Diagnostic Lab',
    },
    kavya: {
      heading: 'Kāvya, Chandas & Ślokānvaya Workbench',
      subtitle:
        'Scan any Sanskrit verse into Laghu (U) and Guru (—) weights with Gaṇa classification, and practice step-by-step Ślokānvaya prose-order reconstruction.',
      tabChandas: 'Chandas Meter Scanner',
      tabAnvaya: 'Ślokānvaya Reconstruction',
      verseInputLabel: 'Enter Devanāgarī Verse (pāda per line or separated by । / ॥)',
      scanBtn: 'Scan Chandas Meter',
      meterIdentified: 'Identified Meter',
      lakshanaLabel: 'Chandas Lakṣaṇa Sūtra',
      ganasLabel: 'Tri-Syllabic Gaṇas (यमाताराजभानसलगाः)',
      syllableBreakdown: 'Pāda-by-Pāda Laghu / Guru Scansion',
      anvayaInstruction:
        'Select Padaccheda words in classical prose order: Viśeṣaṇa → Kartā → Karma / Adhikaraṇa → Kriyā.',
      anvayaReset: 'Reset Order',
      anvayaCheck: 'Validate Ślokānvaya',
      padacchedaBank: 'Padaccheda Word Bank',
      proseOrderTray: 'Constructed Anvaya Sequence',
    },
    amarakosha: {
      heading: 'Amarakośa · Bilingual FSRS Synonym Lexicon',
      subtitle:
        'Systematic mastery of classical Amarakośa Vargas with gender markers, synonym clusters, and spaced-repetition intervals.',
      allVargas: 'All Vargas',
      revealMeaning: 'Reveal Gloss & Synonyms',
      hideMeaning: 'Hide Gloss',
      synonymsLabel: 'Paryāya-padāni (Synonyms)',
      genderLabel: 'Liṅga (Gender)',
      dueCount: 'entries in deck',
      nextReviewIn: 'Next review in',
      days: 'days',
    },
  },
  hi: {
    brandSanskrit: 'शारदा गुरुकुलम्',
    brandRoman: 'Śāradā Gurukulam',
    mediumLabel: 'माध्यमः',
    mediumEnLabel: 'English → संस्कृतम्',
    mediumHiLabel: 'हिन्दी → संस्कृतम्',
    iastToggleShow: 'IAST दिखाएँ',
    iastToggleHide: 'IAST छिपाएँ',
    navSyllabus: 'सोपान-क्रम',
    navSutraStudio: 'कण्ठस्थीकरण',
    navVyakarana: 'व्याकरण व शिक्षा',
    navKavya: 'काव्य व छन्द',
    navAmarakosha: 'अमरकोशः',
    authSignIn: 'प्रवेश करें',
    authSignOut: 'निर्गमन',
    authGuest: 'स्थानीय पटल',
    authSynced: 'क्लाउड SQL सिंक',
    dinacharyaTitle: 'दिनचर्या · दैनिक स्वाध्याय अनुशासन',
    dinacharyaCompleted: 'आज पूर्ण',
    blocks: {
      pratahParayanam: {
        sa: 'प्रातःपारायणम्',
        label: 'पारायणम्',
        desc: 'प्रातःकालीन सूत्र एवं शब्दरूप सस्वर पाठ',
      },
      sambhashanaAbhyasa: {
        sa: 'सम्भाषणाभ्यासः',
        label: 'सम्भाषणम्',
        desc: 'प्रत्यक्ष विधि से श्रवण व वाचन अभ्यास',
      },
      vyakaranaShastram: {
        sa: 'व्याकरणशास्त्रम्',
        label: 'व्याकरणम्',
        desc: 'पाणिनीय सूत्र, सन्धि एवं प्रक्रियाभ्यास',
      },
      pathanamAnvaya: {
        sa: 'पठनमन्वयश्च',
        label: 'पठन व अन्वय',
        desc: 'ग्रन्थ-पठन तथा श्लोकान्वय रचना',
      },
      lekhanam: {
        sa: 'लेखनम्',
        label: 'लेखनम्',
        desc: 'शुद्ध देवनागरी वर्तनी, श्रुतलेख व रचना',
      },
    },
    syllabus: {
      heading: 'सोपान-क्रम · ५२-साप्ताहिक गुरुकुल पाठ्यक्रम',
      subtitle:
        'माहेश्वर-शिक्षा से प्रारम्भ होकर लघुसिद्धान्तकौमुदी, काव्य-अन्वय और अष्टाध्यायी शलाका-परीक्षा तक पञ्चसोपान पारम्परिक अनुक्रम।',
      allStages: 'समस्त ५ सोपान',
      stagePrefix: 'सोपान',
      weekPrefix: 'सप्ताह',
      sutrasUnit: 'सूत्र',
      masteredSeal: 'कण्ठस्थ',
      lockedPrefix: 'आवश्यक पूर्वसप्ताह',
      openUnit: 'पाठ-सार खोलें',
      continueUnit: 'अध्ययन जारी रखें',
      overrideUnlock: 'अवलोकन करें',
      progressLabel: 'वार्षिक सिद्धि',
      weeksCompleted: '/ ५२ सप्ताह कण्ठस्थ',
    },
    desk: {
      backToSyllabus: 'सोपान-क्रम पर लौटें',
      tabPathasara: 'पाठ-सार (व्याकरण सन्दर्भ)',
      tabAbhyasa: 'अभ्यासः (सक्रिय परीक्षण)',
      mulaHeader: 'मूलम् · संस्कृत मूलपाठ',
      tikaHeader: 'टीका · व्याकरणिक व्याख्या व निदान',
      paradigmTitle: 'सन्दर्भ रूपमाला तालिका',
      beginDrills: 'सक्रिय अभ्यास आरम्भ करें',
      markRead: 'पाठ-सार पठित चिह्नित करें',
      guidebookRead: 'पाठ-सार पठित',
      anuvrittiLabel: 'अनुवृत्ति (पूर्वसूत्र से अनुवर्तित पद)',
      sutraRefLabel: 'पाणिनीय सूत्र-सन्दर्भ',
      vibhaktiLegendTitle: 'पाणिनीय विभक्ति-सङ्केत',
      inputPlaceholder: 'शुद्ध देवनागरी लिखें या ध्वन्यात्मक टाइप करें (जैसे devendraH)...',
      imeHint: 'ध्वन्यात्मक देवनागरी IME सक्रिय · कुञ्जी: 1–4 विकल्प, Enter जाँचें',
      checkAnswer: 'प्रक्रिया जाँचें',
      nextDrill: 'अगला प्रश्न',
      prevDrill: 'पिछला',
      drillCounter: 'प्रश्न',
      verifiedLabel: 'शुद्धम् · प्रमाणित',
      diagnosticLabel: 'पाणिनीय सूक्ष्म-त्रुटि निदान',
      hindiAlertBadge: 'हिन्दी-प्रभाव परीक्षण',
      shortcutsHint: 'कुञ्जी: 1–4 चुनें · Enter जाँचें',
      unitMasteredBanner: 'यह सप्ताह १००% सिद्ध हुआ — पाठ्यक्रम पञ्जिका में कण्ठस्थ मुद्रा अङ्कित की गई।',
    },
    sutraStudio: {
      heading: 'कण्ठस्थीकरणम् · सूत्र स्मरण शाला',
      subtitle:
        'चार चरणों की पारम्परिक सूत्र-साधना: सस्वर श्रवण व पदच्छेद, विभक्ति-अनुवृत्ति मानचित्र, क्रमिक रिक्तस्थान अभ्यास और FSRS पुनरावृत्ति चक्र।',
      step1: '१. श्रवण व पदच्छेद',
      step2: '२. अनुवृत्ति व विभक्ति मानचित्र',
      step3: '३. क्रमिक रिक्तस्थान स्मरण',
      step4: '४. FSRS पुनरावृत्ति निर्धारण',
      chantBtn: 'सस्वर लयबद्ध पाठ सुनें',
      stopChantBtn: 'पाठ रोकें',
      padacchedaLabel: 'पदशः पदच्छेद',
      anuvrittiLabel: 'पूर्वसूत्र से प्राप्त अनुवृत्ति',
      caseMapLabel: 'पाणिनीय विभक्ति भूमिका-मानचित्र',
      clozeLevelLabel: 'रिक्तस्थान काठिन्य स्तर',
      recallPlaceholder: 'पूर्ण सूत्र शुद्ध देवनागरी में लिखें (हलन्त व विसर्ग सहित)...',
      verifyRecall: 'वर्तनी शुद्धता जाँचें',
      fsrsHeading: 'स्मरण दृढ़ता मूल्याङ्कन (FSRS)',
      fsrsNextInterval: 'आगामी पुनरावृत्ति अन्तराल',
      fsrsRatings: ['पुनः · १ दिन', 'कठिन · ३ दिन', 'सम्यक् · ७ दिन', 'सरल · २१+ दिन'],
    },
    vyakarana: {
      heading: 'व्याकरण एवं शिक्षा गणकीय कार्यशाला',
      subtitle:
        'निश्चयात्मक पाणिनीय यन्त्र: १४ माहेश्वर सूत्र, प्रत्याहार गणना, सन्धि-सन्धिविच्छेद, सुबन्त-तिङन्त रूपसिद्धि, समास-विग्रह तथा देवनागरी उच्चारण प्रयोगशाला।',
      tabShiksha: 'माहेश्वर व शिक्षा',
      tabSandhi: 'सन्धि यन्त्र',
      tabSubanta: 'सुबन्त व तिङन्त',
      tabSamasa: 'समास विग्रह',
      tabLekhana: 'देवनागरी व ध्वनि शाला',
      pratyaharaPrompt: 'प्रत्याहार लिखें (जैसे अच्, हल्, यण्, जश्, अक्, एच्)',
      pratyaharaBtn: 'प्रत्याहार निकालें',
      sandhiFirst: 'पूर्वपद',
      sandhiSecond: 'उत्तरपद',
      sandhiJoinBtn: 'पाणिनीय सन्धि करें',
      sandhiSplitPrompt: 'सन्धिविच्छेद हेतु युक्त पद (जैसे देवेन्द्रः, इत्यादि, वागीशः)',
      sandhiSplitBtn: 'सन्धिविच्छेद विश्लेषण',
      subantaStem: 'प्रातिपदिक मूल',
      tinantaStem: 'धातु मूल',
      samasaPrompt: 'विग्रह-वाक्य लिखें',
      samasaCheckBtn: 'विग्रह जाँचें',
      lekhanaImeTitle: 'ध्वन्यात्मक देवनागरी लिप्यन्तरण (SLP1 / IAST / बोलनागरी)',
      lekhanaAudioTitle: 'वेब ऑडियो सस्वर उच्चारण एवं तरङ्गरूप तुलना',
      recordStart: 'उच्चारण अभिलिखित करें',
      recordStop: 'अभिलेखन रोकें',
      playReference: 'आदर्श लय सुनें',
      hindiInterferenceTitle: 'हिन्दी-प्रभाव ध्वनि एवं वर्तनी दोष निदान शाला',
    },
    kavya: {
      heading: 'काव्य, छन्द एवं श्लोकान्वय कार्यशाला',
      subtitle:
        'किसी भी संस्कृत श्लोक का लघु (U) व गुरु (—) मात्रा-विश्लेषण, गण-निर्धारण तथा पदच्छेद से शुद्ध श्लोकान्वय रचना का अभ्यास करें।',
      tabChandas: 'छन्दःपरीक्षण यन्त्र',
      tabAnvaya: 'श्लोकान्वय अभ्यास',
      verseInputLabel: 'देवनागरी श्लोक प्रविष्ट करें (प्रत्येक पाद नई पङ्क्ति में या । / ॥ से पृथक्)',
      scanBtn: 'छन्द विश्लेषण करें',
      meterIdentified: 'निर्धारित छन्द',
      lakshanaLabel: 'छन्द-लक्षण सूत्र',
      ganasLabel: 'त्र्यक्षर गण-विन्यास (यमाताराजभानसलगाः)',
      syllableBreakdown: 'पादशः लघु / गुरु मात्रा-विभाग',
      anvayaInstruction:
        'पदच्छेद शब्दों को पारम्परिक अन्वय क्रम में चुनें: विशेषण → कर्ता → कर्म / अधिकरण → क्रियापद।',
      anvayaReset: 'क्रम पुनः आरम्भ करें',
      anvayaCheck: 'श्लोकान्वय जाँचें',
      padacchedaBank: 'पदच्छेद शब्दकोश',
      proseOrderTray: 'निर्मित अन्वय क्रम',
    },
    amarakosha: {
      heading: 'अमरकोशः · द्विभाषी FSRS पर्यायवाची कोश',
      subtitle:
        'अमरकोश के प्रमुख वर्गों (स्वर्ग, व्योम, दिक्, काल, धी, शब्द, नृ, वनौषधि) का लिङ्ग-निर्णय व पर्याय-समूह सहित वैज्ञानिक स्मरण।',
      allVargas: 'समस्त वर्ग',
      revealMeaning: 'अर्थ व पर्याय प्रकट करें',
      hideMeaning: 'अर्थ छिपाएँ',
      synonymsLabel: 'पर्याय-पदानि',
      genderLabel: 'लिङ्गम्',
      dueCount: 'कोश-प्रविष्टियाँ',
      nextReviewIn: 'आगामी पुनरावृत्ति',
      days: 'दिन पश्चात्',
    },
  },
};

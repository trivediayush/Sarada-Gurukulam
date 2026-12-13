import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Feather,
  Flame,
  Languages,
  Library,
  Mic,
  ScrollText,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useMedium } from '../context/MediumContext';
import { SharadaYantraIcon } from './YantraIcons';
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_CARD_VARIANTS,
  SPRING_BOUNCY,
  SPRING_SNAPPY,
} from '../utils/motionPresets';

interface StartingGuideModalProps {
  onClose: () => void;
  onStartWeekOne: () => void;
}

const TOTAL_STEPS = 4;

const STEP_SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 22 : -22,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -18 : 18,
    transition: { duration: 0.14, ease: [0.4, 0, 1, 1] as const },
  }),
};

const SOPANA_TILES = [
  {
    n: 'I',
    w: 'W1–10',
    en: 'Śikṣā & Basics',
    hi: 'शिक्षा व आधार',
    box: 'border-[#FED7AA] bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5]/70',
    code: 'text-[#C2410C]',
  },
  {
    n: 'II',
    w: 'W11–20',
    en: 'Amarakośa & Kāraka',
    hi: 'अमरकोश व कारक',
    box: 'border-[#99F6E4] bg-gradient-to-b from-[#F0FDFA] to-[#CCFBF1]/70',
    code: 'text-[#0F766E]',
  },
  {
    n: 'III',
    w: 'W21–32',
    en: 'Kaumudī Grammar',
    hi: 'लघुसिद्धान्तकौमुदी',
    box: 'border-[#BFDBFE] bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE]/70',
    code: 'text-[#1D4ED8]',
  },
  {
    n: 'IV',
    w: 'W33–42',
    en: 'Gītā & Kāvya',
    hi: 'गीता व काव्य',
    box: 'border-[#FECDD3] bg-gradient-to-b from-[#FFF1F2] to-[#FFE4E6]/70',
    code: 'text-[#BE123C]',
  },
  {
    n: 'V',
    w: 'W43–52',
    en: 'Aṣṭādhyāyī & Final',
    hi: 'अष्टाध्यायी व शलाका',
    box: 'border-[#DDD6FE] bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE]/70',
    code: 'text-[#6D28D9]',
  },
];

export const StartingGuideModal: React.FC<StartingGuideModalProps> = ({
  onClose,
  onStartWeekOne,
}) => {
  const { medium, setMedium, showIast, toggleIast } = useMedium();
  const [[step, direction], setStepState] = useState<[number, number]>([0, 1]);

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_STEPS - 1, next));
    setStepState(([prev]) => [clamped, clamped >= prev ? 1 : -1]);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const stepLabels = [
    { en: 'Welcome', enShort: 'Welcome', hi: 'परिचय', hiShort: 'परिचय' },
    { en: 'Weekly Flow', enShort: 'Flow', hi: 'अध्ययन-विधि', hiShort: 'विधि' },
    { en: 'Studios & Habits', enShort: 'Studios', hi: 'अभ्यास-शालाएँ', hiShort: 'शालाएँ' },
    { en: 'Start Week 01', enShort: 'Start', hi: 'शुभारम्भ', hiShort: 'आरम्भ' },
  ];

  const hiStepNum = ['१', '२', '३', '४'][step] ?? String(step + 1);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="starting-guide-title"
      variants={MODAL_BACKDROP_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/65 p-3 sm:p-5"
    >
      <motion.div
        variants={MODAL_CARD_VARIANTS}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white border border-[#C7D2FE] border-b-4 border-b-[#94A3B8] shadow-[0_24px_64px_-12px_rgba(15,23,42,0.45)]"
      >
        {/* Top Luminous Peacock-to-Sapphire Gradient Header */}
        <header className="shrink-0 bg-gradient-to-r from-[#0D9488] via-[#0F766E] to-[#2563EB] banner-yantra-pattern px-4 py-3.5 sm:px-6 sm:py-4 text-white border-b-4 border-[#115E59]">
          <div className="flex items-start sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <motion.div
                whileHover={{ rotate: 45, scale: 1.08 }}
                transition={SPRING_BOUNCY}
                className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 border border-white/35 shadow-sm"
              >
                <SharadaYantraIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </motion.div>
              <div className="min-w-0">
                <span className="block text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#CCFBF1]">
                  {medium === 'hi'
                    ? `नव-शिष्य मार्गदर्शिका · चरण ${hiStepNum} / ४`
                    : `Starting Guide · Step ${step + 1} of ${TOTAL_STEPS}`}
                </span>
                <h2
                  id="starting-guide-title"
                  className="font-deva-mula text-[15px] sm:text-xl font-bold leading-snug drop-shadow-2xs"
                >
                  {medium === 'hi'
                    ? 'शारदा गुरुकुलम् — प्रारम्भिक परिचयः'
                    : 'Welcome to Śāradā Gurukulam'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div
                role="group"
                aria-label="Guide language switcher"
                className="inline-flex rounded-lg bg-[#0F172A]/25 p-0.5 border border-white/25"
              >
                <button
                  type="button"
                  onClick={() => setMedium('en')}
                  aria-pressed={medium === 'en'}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold transition-all ${
                    medium === 'en'
                      ? 'bg-white text-[#0F766E] shadow-xs'
                      : 'text-white/90 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setMedium('hi')}
                  aria-pressed={medium === 'hi'}
                  className={`rounded-md px-2 py-1 font-deva-tika text-[11px] font-bold transition-all ${
                    medium === 'hi'
                      ? 'bg-white text-[#0F766E] shadow-xs'
                      : 'text-white/90 hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Close starting guide"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 border border-white/20 text-white hover:bg-white/25 transition-colors"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Interactive 4-Step Progress Tabs with Shared Spring Indicator */}
          <div className="mt-3.5 grid grid-cols-4 gap-1.5" role="tablist" aria-label="Guide steps">
            {stepLabels.map((lbl, idx) => {
              const active = idx === step;
              const completed = idx < step;
              return (
                <button
                  key={lbl.en}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goToStep(idx)}
                  className={`relative rounded-lg px-2 py-1.5 text-left transition-colors ${
                    active
                      ? 'text-[#0F766E]'
                      : completed
                        ? 'bg-white/20 text-white hover:bg-white/30'
                        : 'bg-[#0F172A]/20 text-white/80 hover:bg-[#0F172A]/30'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="guide-step-active-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10 block font-code text-[10px] font-extrabold leading-none opacity-80">
                    0{idx + 1}
                  </span>
                  <span
                    className={`relative z-10 mt-0.5 block text-[11px] font-bold leading-tight ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
                    <span className="sm:hidden">{medium === 'hi' ? lbl.hiShort : lbl.enShort}</span>
                    <span className="hidden sm:inline">{medium === 'hi' ? lbl.hi : lbl.en}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Scrollable Animated Step Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6 sm:py-6">
          <motion.div
            key={step}
            custom={direction}
            variants={STEP_SLIDE_VARIANTS}
            initial="enter"
            animate="center"
          >
              {/* STEP 1: WHAT IS ŚĀRADĀ GURUKULAM + MEDIUM CHOICE */}
              {step === 0 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7] border border-[#FDBA74] px-2.5 py-1 text-xs font-extrabold text-[#C2410C]">
                      <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
                      {medium === 'hi'
                        ? '५२-सप्ताह पारम्परिक संस्कृत-अध्ययन प्रणाली'
                        : '1-Year (52-Week) Structured Sanskrit Mastery'}
                    </span>
                    <p
                      className={`text-sm sm:text-[15px] leading-relaxed text-[#334155] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      {medium === 'hi'
                        ? 'शारदा गुरुकुलम् एक पूर्ण ५२-सप्ताह का पारम्परिक संस्कृत शिक्षण मंच है। यहाँ आप उच्चारण-स्थान और माहेश्वर सूत्रों से आरम्भ करके अमरकोश, लघुसिद्धान्तकौमुदी, काव्य-छन्द और अष्टाध्यायी तक क्रमशः अभ्यास करते हैं।'
                        : 'Śāradā Gurukulam is a complete 52-week classical Sanskrit learning platform. You progress step-by-step across 5 traditional stages (Sopānas)—from phonetics and Devanāgarī precision to Amarakośa vocabulary, Pāṇinian grammar, classical Kāvya poetry, and the Aṣṭādhyāyī.'}
                    </p>
                  </div>

                  {/* Choose Learning Medium Right Here */}
                  <div className="rounded-xl border border-[#CBD5E1] bg-gradient-to-br from-[#F8FAFC] to-[#EEF2FF]/60 p-4 space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F766E]">
                      {medium === 'hi'
                        ? '१. अपना शिक्षण माध्यम चुनें (कभी भी बदल सकते हैं)'
                        : '1. Choose Your Learning Medium (Switch Anytime)'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => setMedium('en')}
                        aria-pressed={medium === 'en'}
                        className={`rounded-xl border border-b-2 p-3.5 text-left transition-colors ${
                          medium === 'en'
                            ? 'border-[#F97316] border-b-[#C2410C] bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] text-[#9A3412] shadow-xs'
                            : 'border-[#CBD5E1] bg-white text-[#111827] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span className="block text-sm font-extrabold">English → संस्कृतम्</span>
                        <span className="mt-0.5 block text-xs text-[#475569]">
                          English explanations, IAST transliteration, and Devanāgarī drills.
                        </span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => setMedium('hi')}
                        aria-pressed={medium === 'hi'}
                        className={`rounded-xl border border-b-2 p-3.5 text-left transition-colors ${
                          medium === 'hi'
                            ? 'border-[#F97316] border-b-[#C2410C] bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] text-[#9A3412] shadow-xs'
                            : 'border-[#CBD5E1] bg-white text-[#111827] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span className="block font-deva-tika text-sm font-extrabold">
                          हिन्दी → संस्कृतम्
                        </span>
                        <span className="mt-0.5 block font-deva-tika text-xs text-[#475569]">
                          हिन्दी व्याख्या, पाणिनीय टीका तथा हिन्दी-प्रभाव शुद्धि जाँच।
                        </span>
                      </motion.button>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
                      <span className="text-xs font-medium text-[#475569]">
                        {medium === 'hi'
                          ? 'रोमन लिप्यन्तरण ([IAST]) दिखाएँ:'
                          : 'Show Roman phonetic guide ([IAST]):'}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={toggleIast}
                        aria-pressed={showIast}
                        className={`rounded-lg border px-3 py-1 font-code text-xs font-bold transition-colors ${
                          showIast
                            ? 'border-[#2563EB]/40 bg-[#DBEAFE] text-[#1D4ED8]'
                            : 'border-[#CBD5E1] bg-white text-[#64748B]'
                        }`}
                      >
                        [IAST] {showIast ? 'ON' : 'OFF'}
                      </motion.button>
                    </div>
                  </div>

                  {/* 5 Vibrant Jewel-Coded Sopānas Quick Roadmap */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                    {SOPANA_TILES.map((s) => (
                      <motion.div
                        key={s.n}
                        whileHover={{ y: -3, scale: 1.02 }}
                        transition={SPRING_SNAPPY}
                        className={`rounded-xl border p-2.5 text-center shadow-2xs ${s.box}`}
                      >
                        <span className={`block font-code text-[11px] font-extrabold ${s.code}`}>
                          {s.n} · {s.w}
                        </span>
                        <span
                          className={`mt-1 block font-bold text-[#0F172A] leading-snug ${
                            medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                          }`}
                        >
                          {medium === 'hi' ? s.hi : s.en}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 2: TWO-PHASE WEEKLY WORKFLOW & 1-ATTEMPT EXAM RULES */}
              {step === 1 && (
                <div className="space-y-3 sm:space-y-4">
                  <p
                    className={`text-xs sm:text-sm leading-relaxed text-[#334155] ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
                    {medium === 'hi'
                      ? 'प्रत्येक सप्ताह दो स्पष्ट चरणों में बँटा है। सप्ताह १ खुला है और प्रत्येक सप्ताह १००% उत्तीर्ण करने पर अगला सप्ताह स्वतः खुल जाता है।'
                      : 'Every week follows a focused two-phase rhythm. Week 01 starts unlocked, and passing each week’s examination at 100% seals it in Marigold Gold and unlocks the next week.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                    <motion.div
                      whileHover={{ y: -2 }}
                      transition={SPRING_SNAPPY}
                      className="rounded-xl border border-[#93C5FD] bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]/65 p-3.5 sm:p-4 space-y-1.5 sm:space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 text-[#1D4ED8]">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        </span>
                        <h3 className="text-xs sm:text-sm font-extrabold">
                          {medium === 'hi' ? 'चरण १ · पाठ-सार (अध्ययन)' : 'Phase 1 · Pāṭha-Sāra (Study)'}
                        </h3>
                      </div>
                      <p
                        className={`text-xs leading-relaxed text-[#1E3A8A] ${
                          medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                        }`}
                      >
                        {medium === 'hi'
                          ? 'यह अमूल्याङ्कित अध्ययन भाग है। यहाँ आप पाणिनीय व्याख्या, शब्दरूप-धातुरूप तालिकाएँ पढ़ते हैं और सस्वर पाठ सुनकर पूर्ण तैयारी करते हैं।'
                          : 'Unscored study guidebook. Read the bilingual commentary, study the paradigm tables, and listen to metered audio cadences until every form is clear.'}
                      </p>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -2 }}
                      transition={SPRING_SNAPPY}
                      className="rounded-xl border border-[#FDBA74] bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5]/75 p-3.5 sm:p-4 space-y-1.5 sm:space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 text-[#C2410C]">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white shadow-xs">
                          <Award className="w-3.5 h-3.5 shrink-0" />
                        </span>
                        <h3 className="text-xs sm:text-sm font-extrabold">
                          {medium === 'hi' ? 'चरण २ · सप्ताह-परीक्षा' : 'Phase 2 · Weekly Examination'}
                        </h3>
                      </div>
                      <p
                        className={`text-xs leading-relaxed text-[#7C2D12] ${
                          medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                        }`}
                      >
                        {medium === 'hi'
                          ? 'प्रत्येक नियमित सप्ताह में ९ पञ्चाङ्ग प्रश्न, सोपान-अन्त (सप्ताह १०, २०, ३२, ४२) में १६ प्रश्न, तथा अन्तिम सप्ताह ५२ में २५ पञ्च-शलाका प्रश्न होते हैं (कुल ५१२ प्रश्न)।'
                          : '9 Pañcāṅga questions on every regular week, 16 on Stage-End milestones (Weeks 10, 20, 32, 42), and 25 on the Week 52 Pañca-Śalākā capstone (512 total).'}
                      </p>
                    </motion.div>
                  </div>

                  <div className="rounded-xl border border-[#FCA5A5] bg-gradient-to-r from-[#FEF2F2] to-[#FFE4E6]/70 p-3.5 sm:p-4 flex items-start gap-2.5 sm:gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E11D48] text-white shadow-xs mt-0.5">
                      <ShieldAlert className="w-4 h-4" />
                    </span>
                    <div className="space-y-1">
                      <h4 className="text-xs sm:text-sm font-extrabold text-[#9F1239]">
                        {medium === 'hi'
                          ? 'कठोर १-प्रयास अनुशासन (०% रीसेट नियम)'
                          : 'Strict 1-Attempt Mastery Rule (0% Reset)'}
                      </h4>
                      <p
                        className={`text-xs leading-relaxed text-[#881337] ${
                          medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                        }`}
                      >
                        {medium === 'hi'
                          ? 'परीक्षा के दौरान टीका-संकेत छिपे रहते हैं। किसी एक भी गलत उत्तर पर परीक्षा रुक जाती है, आपको अशुद्ध पाणिनीय सूत्र का निदान मिलता है, और पुनः पाठ-सार पढ़कर नए क्रम में प्रश्नों के साथ प्रयास करना होता है।'
                          : 'During the exam, commentary hints are hidden and every question allows 1 attempt. If you miss any question, the exam stops immediately, shows the exact Pāṇinian rule violated, resets that week to 0%, and shuffles questions & choices on your next attempt.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: COMPANION STUDIOS & DAILY DINACHARYĀ */}
              {step === 2 && (
                <div className="space-y-4">
                  <p
                    className={`text-sm leading-relaxed text-[#334155] ${
                      medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                    }`}
                  >
                    {medium === 'hi'
                      ? 'सोपान-पथ के अतिरिक्त बाईं पट्टी में ५ अभ्यास-शालाएँ तथा दाईं पट्टी में आपकी दैनिक दिनचर्या और पुनरावृत्ति पञ्जिका उपलब्ध है:'
                      : 'Alongside the 52-week Sopāna Path, use the 5 interactive practice studios on the left rail and track daily discipline on the right sidebar:'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {[
                      {
                        icon: ScrollText,
                        badge: 'bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white',
                        card: 'border-[#FDE68A] bg-[#FFFBEB]/65',
                        enTitle: 'Kaṇṭhastha Memorizer',
                        hiTitle: 'कण्ठस्थीकरण शाला',
                        enDesc: '4-step progressive sūtra & śloka recall with spaced repetition.',
                        hiDesc: '४-चरणीय सूत्र व श्लोक स्मरण एवं FSRS पुनरावृत्ति।',
                      },
                      {
                        icon: Languages,
                        badge: 'bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white',
                        card: 'border-[#99F6E4] bg-[#F0FDFA]/70',
                        enTitle: 'Vyākaraṇa Lab',
                        hiTitle: 'व्याकरण शाला',
                        enDesc: 'Deterministic Sandhi joiner/splitter, Subanta & Tiṅanta tables.',
                        hiDesc: 'सन्धि-संयोजन/विच्छेद, शब्दरूप एवं धातुरूप निर्माण।',
                      },
                      {
                        icon: Feather,
                        badge: 'bg-gradient-to-br from-[#F43F5E] to-[#E11D48] text-white',
                        card: 'border-[#FECDD3] bg-[#FFF1F2]/70',
                        enTitle: 'Kāvya & Chandas',
                        hiTitle: 'काव्य व छन्द',
                        enDesc: 'Laghu-Guru metrical scanner for classical Sanskrit meters.',
                        hiDesc: 'श्लोकों का लघु-गुरु गण विश्लेषण व छन्द पहचान।',
                      },
                      {
                        icon: Library,
                        badge: 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white',
                        card: 'border-[#BFDBFE] bg-[#EFF6FF]/70',
                        enTitle: 'Amarakośa Lexicon',
                        hiTitle: 'अमरकोशः',
                        enDesc: 'Classical Sanskrit synonym clusters organized by Varga.',
                        hiDesc: 'वर्गानुसार पारम्परिक संस्कृत पर्यायवाची कोश।',
                      },
                      {
                        icon: Mic,
                        badge: 'bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] text-white',
                        card: 'border-[#DDD6FE] bg-[#F5F3FF]/70',
                        enTitle: 'Śikṣā & Lipi',
                        hiTitle: 'शिक्षा व लिपि',
                        enDesc: 'Mouth-position phonetics, Māheśvara Pratyāhāras & Devanāgarī IME.',
                        hiDesc: 'उच्चारण-स्थान, प्रत्याहार निर्माण एवं देवनागरी लेखन।',
                      },
                      {
                        icon: Flame,
                        badge: 'bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white',
                        card: 'border-[#FED7AA] bg-[#FFF7ED]/75',
                        enTitle: 'Daily Dinacharyā',
                        hiTitle: 'दैनिक दिनचर्या',
                        enDesc: 'Check off your 5 daily Gurukul habits and sign in anytime to cloud-sync.',
                        hiDesc: 'प्रतिदिन के ५ स्वाध्याय खण्ड चिह्नित करें और खाते से सिंक करें।',
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.enTitle}
                          whileHover={{ y: -2 }}
                          transition={SPRING_SNAPPY}
                          className={`flex items-start gap-3 rounded-xl border p-3 ${item.card}`}
                        >
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-xs ${item.badge}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-[#0F172A]">
                              {medium === 'hi' ? item.hiTitle : item.enTitle}
                            </h3>
                            <p
                              className={`mt-0.5 text-[#475569] leading-snug ${
                                medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                              }`}
                            >
                              {medium === 'hi' ? item.hiDesc : item.enDesc}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: QUICK TIPS & LAUNCH WEEK 01 */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#6EE7B7] bg-gradient-to-r from-[#ECFDF5] via-[#D1FAE5]/70 to-[#CCFBF1]/60 p-5 space-y-2 shadow-2xs">
                    <div className="flex items-center gap-2.5 text-[#065F46]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#0D9488] text-white shadow-xs">
                        <Compass className="w-4 h-4 shrink-0" />
                      </span>
                      <h3 className="text-base font-extrabold">
                        {medium === 'hi'
                          ? 'आप सप्ताह १ आरम्भ करने के लिए तैयार हैं!'
                          : 'You’re Ready to Begin Week 01!'}
                      </h3>
                    </div>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed text-[#065F46] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      {medium === 'hi'
                        ? 'पहले "सप्ताह १ · उच्चारणस्थानानि प्रयत्नाश्च" का पाठ-सार ध्यान से पढ़ें, फिर ९ प्रश्नों की सप्ताह-परीक्षा उत्तीर्ण कर सप्ताह २ (माहेश्वरसूत्राणि) खोलें।'
                        : 'Open Week 01 (Uccāraṇa-sthānāni Prayatnāśca), study the Pāṭha-Sāra guidebook first, then pass its 9-question exam to unlock Week 02 (The 14 Māheśvara Sūtras).'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#CBD5E1] bg-gradient-to-br from-[#F8FAFC] to-[#EEF2FF]/60 p-4 space-y-2.5 text-xs sm:text-sm">
                    <h4 className="font-extrabold text-[#0F172A]">
                      {medium === 'hi'
                        ? 'उत्तीर्ण होने के ३ उपयोगी संकेत:'
                        : '3 Quick Tips for Your First Exam:'}
                    </h4>
                    <ul
                      className={`space-y-2 text-[#334155] ${
                        medium === 'hi' ? 'font-deva-tika' : 'font-ui'
                      }`}
                    >
                      <li className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#F97316] font-code text-[11px] font-bold text-white">
                          1
                        </span>
                        <span>
                          {medium === 'hi'
                            ? 'विसर्ग (ः), हलन्त (्) और अनुस्वार (ं) पर विशेष ध्यान दें — जैसे "रामः" (विसर्ग सहित), न कि "राम"।'
                            : 'Watch exact Sanskrit endings: Visarga (ः), Halanta (्), and Anusvāra (ं) are strictly checked (e.g., रामः, not राम).'}
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0D9488] font-code text-[11px] font-bold text-white">
                          2
                        </span>
                        <span>
                          {medium === 'hi'
                            ? 'विकल्प चुनने के लिए कुञ्जी 1–4 दबाएँ या सीधे ध्वन्यात्मक रोमन/देवनागरी में टाइप करें।'
                            : 'Click any option tile (or press keys 1–4), or type directly in Devanāgarī / phonetic Roman (e.g. rAmaH → रामः).'}
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#2563EB] font-code text-[11px] font-bold text-white">
                          3
                        </span>
                        <span>
                          {medium === 'hi'
                            ? 'आप यह मार्गदर्शिका बाईं पट्टी के "प्रारम्भिक मार्गदर्शिका" बटन से कभी भी पुनः खोल सकते हैं।'
                            : 'You can reopen this guide anytime from the “Start Guide” button in the navigation rail.'}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
          </motion.div>
        </div>

        {/* Footer Step Navigation */}
        <footer className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 sm:px-6">
          <div>
            {step > 0 ? (
              <motion.button
                type="button"
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => goToStep(step - 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{medium === 'hi' ? 'पिछला' : 'Back'}</span>
              </motion.button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-3 py-2 text-xs font-bold text-[#64748B] hover:text-[#0F172A] transition-colors"
              >
                {medium === 'hi' ? 'अभी छोड़ें' : 'Skip for now'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {step < TOTAL_STEPS - 1 ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => goToStep(step + 1)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] border-b-4 border-[#9A3412] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-105"
              >
                <span>{medium === 'hi' ? 'आगे बढ़ें' : 'Next'}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            ) : (
              <>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onClose}
                  className="rounded-xl border border-[#CBD5E1] border-b-2 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#475569] hover:text-[#0F172A]"
                >
                  {medium === 'hi' ? 'सोपान-पथ देखें' : 'Explore Path'}
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={onStartWeekOne}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] border-b-4 border-[#9A3412] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-105"
                >
                  <span>
                    {medium === 'hi' ? 'सप्ताह १ पाठ-सार खोलें' : 'Open Week 01 Pāṭha-Sāra'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </>
            )}
          </div>
        </footer>
      </motion.div>
    </motion.div>
  );
};

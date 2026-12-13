import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Compass,
  Feather,
  HelpCircle,
  Languages,
  Library,
  LogIn,
  LogOut,
  Menu,
  Mic,
  ScrollText,
  X,
} from 'lucide-react';
import { useMedium } from '../context/MediumContext';
import { useStudyStore } from '../context/AuthContext';
import { SPRING_SNAPPY } from '../utils/motionPresets';
import { SharadaYantraIcon } from './YantraIcons';

export type WorkspaceTab =
  | 'syllabus'
  | 'sutra'
  | 'vyakarana'
  | 'kavya'
  | 'amarakosha'
  | 'shiksha';

interface NavRailProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenGuide: () => void;
}

interface NavItemConfig {
  id: WorkspaceTab;
  labelEn: string;
  labelHi: string;
  icon: React.ComponentType<{ className?: string }>;
  activeBg: string;
  activeText: string;
  activeRing: string;
  iconBadgeActive: string;
  iconBadgeIdle: string;
  iconColorIdle: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'syllabus',
    labelEn: 'Sopāna Path',
    labelHi: 'सोपान-पथ',
    icon: Compass,
    activeBg: 'bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5]',
    activeText: 'text-[#C2410C]',
    activeRing: 'ring-[#FB923C]/50',
    iconBadgeActive: 'bg-gradient-to-br from-[#FF7A18] to-[#EA580C] text-white shadow-xs',
    iconBadgeIdle: 'bg-[#FFF7ED] text-[#EA580C]',
    iconColorIdle: 'text-[#EA580C]',
  },
  {
    id: 'sutra',
    labelEn: 'Kaṇṭhastha',
    labelHi: 'कण्ठस्थीकरण',
    icon: ScrollText,
    activeBg: 'bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7]',
    activeText: 'text-[#B45309]',
    activeRing: 'ring-[#F59E0B]/50',
    iconBadgeActive: 'bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white shadow-xs',
    iconBadgeIdle: 'bg-[#FFFBEB] text-[#D97706]',
    iconColorIdle: 'text-[#D97706]',
  },
  {
    id: 'vyakarana',
    labelEn: 'Vyākaraṇa Lab',
    labelHi: 'व्याकरण शाला',
    icon: Languages,
    activeBg: 'bg-gradient-to-r from-[#F0FDFA] to-[#CCFBF1]',
    activeText: 'text-[#0F766E]',
    activeRing: 'ring-[#14B8A6]/50',
    iconBadgeActive: 'bg-gradient-to-br from-[#14B8A6] to-[#0F766E] text-white shadow-xs',
    iconBadgeIdle: 'bg-[#F0FDFA] text-[#0D9488]',
    iconColorIdle: 'text-[#0D9488]',
  },
  {
    id: 'kavya',
    labelEn: 'Kāvya & Chandas',
    labelHi: 'काव्य व छन्द',
    icon: Feather,
    activeBg: 'bg-gradient-to-r from-[#FDF2F8] to-[#FCE7F3]',
    activeText: 'text-[#BE185D]',
    activeRing: 'ring-[#F472B6]/50',
    iconBadgeActive: 'bg-gradient-to-br from-[#EC4899] to-[#BE185D] text-white shadow-xs',
    iconBadgeIdle: 'bg-[#FDF2F8] text-[#DB2777]',
    iconColorIdle: 'text-[#DB2777]',
  },
  {
    id: 'amarakosha',
    labelEn: 'Amarakośa',
    labelHi: 'अमरकोशः',
    icon: Library,
    activeBg: 'bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE]',
    activeText: 'text-[#1D4ED8]',
    activeRing: 'ring-[#60A5FA]/50',
    iconBadgeActive: 'bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white shadow-xs',
    iconBadgeIdle: 'bg-[#EFF6FF] text-[#2563EB]',
    iconColorIdle: 'text-[#2563EB]',
  },
  {
    id: 'shiksha',
    labelEn: 'Śikṣā & Lipi',
    labelHi: 'शिक्षा व लिपि',
    icon: Mic,
    activeBg: 'bg-gradient-to-r from-[#F5F3FF] to-[#EDE9FE]',
    activeText: 'text-[#6D28D9]',
    activeRing: 'ring-[#A78BFA]/50',
    iconBadgeActive: 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white shadow-xs',
    iconBadgeIdle: 'bg-[#F5F3FF] text-[#7C3AED]',
    iconColorIdle: 'text-[#7C3AED]',
  },
];

export const NavRail: React.FC<NavRailProps> = ({ activeTab, onSelectTab, onOpenGuide }) => {
  const { medium, setMedium, showIast, toggleIast } = useMedium();
  const { user, authBusy, authNotice, clearAuthNotice, signInWithGoogle, signOutUser } =
    useStudyStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  const renderUtilityControls = (scope: 'desktop' | 'mobile') => (
    <div className="space-y-3 border-t border-[#E2E8F0]/90 pt-4">
      <motion.button
        type="button"
        whileHover={{ y: -1, scale: 1.01 }}
        whileTap={{ scale: 0.98, y: 1 }}
        transition={SPRING_SNAPPY}
        onClick={() => {
          setMobileOpen(false);
          onOpenGuide();
        }}
        className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#14B8A6]/40 border-b-2 border-b-[#0D9488] bg-gradient-to-r from-[#F0FDFA] via-[#E0F2FE] to-[#F0FDFA] px-3 py-2 text-xs font-extrabold text-[#0F766E] hover:from-[#CCFBF1] hover:to-[#BAE6FD] shadow-2xs transition-colors whitespace-nowrap"
      >
        <HelpCircle className="w-4 h-4 shrink-0 text-[#0D9488]" />
        <span className={medium === 'hi' ? 'font-deva-tika' : 'font-ui'}>
          {medium === 'hi' ? 'प्रारम्भिक मार्गदर्शिका' : 'Start Guide'}
        </span>
      </motion.button>

      {/* Segmented EN -> SA | HI -> SA Medium Switcher with spring thumb */}
      <div
        role="group"
        aria-label="Instruction medium switcher"
        className="relative grid grid-cols-2 gap-1 rounded-xl bg-[#EEF2FF] p-1 border border-[#C7D2FE]/80"
      >
        {(['en', 'hi'] as const).map((m) => {
          const active = medium === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMedium(m)}
              aria-pressed={active}
              className={`relative z-10 rounded-lg px-2 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                m === 'hi' ? 'font-deva-tika' : 'font-ui'
              } ${active ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'}`}
            >
              {active && (
                <motion.span
                  layoutId={`medium-thumb-${scope}`}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-[#FF7A18] to-[#EA580C] shadow-xs"
                />
              )}
              {m === 'en' ? 'EN → SA' : 'हिन्दी → SA'}
            </button>
          );
        })}
      </div>

      {/* [IAST] toggle + Guest/Account Session */}
      <div className="flex items-center justify-between gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={toggleIast}
          aria-pressed={showIast}
          className={`rounded-lg border px-2.5 py-1.5 font-code text-[11px] font-bold transition-all whitespace-nowrap ${
            showIast
              ? 'border-[#3B82F6]/40 bg-gradient-to-r from-[#EFF6FF] to-[#E0E7FF] text-[#1D4ED8] shadow-2xs'
              : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          [IAST] {showIast ? 'ON' : 'OFF'}
        </motion.button>

        {user ? (
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => void signOutUser()}
            disabled={authBusy}
            title={user.email ?? 'Signed in'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold text-[#475569] hover:border-[#0D9488] hover:text-[#0F172A] transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>{medium === 'hi' ? 'निर्गम' : 'Sign out'}</span>
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => void signInWithGoogle()}
            disabled={authBusy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FDBA74] border-b-2 border-b-[#FB923C] bg-gradient-to-b from-white to-[#FFF7ED] px-2.5 py-1.5 text-xs font-bold text-[#9A3412] hover:to-[#FFEDD5] transition-colors whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5 text-[#EA580C]" />
            <span>{medium === 'hi' ? 'प्रवेश' : 'Sign in'}</span>
          </motion.button>
        )}
      </div>

      <p className="text-[11px] font-medium text-[#64748B] truncate">
        {user
          ? `${medium === 'hi' ? 'सक्रिय खाता:' : 'Synced:'} ${user.displayName ?? user.email}`
          : medium === 'hi'
            ? 'अतिथि सत्र (स्थानीय सञ्जय)'
            : 'Guest Desk · Local Sync'}
      </p>

      <AnimatePresence>
        {authNotice && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={SPRING_SNAPPY}
            role="status"
            className="flex items-start justify-between gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-2 text-[11px] leading-snug text-[#991B1B]"
          >
            <span className={medium === 'hi' ? 'font-deva-tika' : 'font-ui'}>
              {medium === 'hi' ? authNotice.hi : authNotice.en}
            </span>
            <button
              type="button"
              onClick={clearAuthNotice}
              aria-label="Dismiss sign-in notice"
              className="shrink-0 text-[#DC2626] hover:text-[#991B1B]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      {/* Mobile Compact Header (< lg) — strictly under 64px height */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md px-4 py-2.5 lg:hidden shadow-2xs">
        <button
          type="button"
          onClick={() => handleSelect('syllabus')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF7A18] via-[#EA580C] to-[#D97706] text-white shadow-xs">
            <SharadaYantraIcon className="w-5 h-5 text-white shrink-0" />
          </div>
          <div className="leading-tight">
            <span className="block font-deva-mula text-base font-bold text-[#0F172A] leading-none">
              शारदा गुरुकुलम्
            </span>
            <span className="block text-[11px] font-bold text-[#EA580C]">
              Śāradā Gurukulam
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Mobile medium switcher"
            className="inline-flex rounded-lg bg-[#EEF2FF] p-0.5 border border-[#C7D2FE]"
          >
            <button
              type="button"
              onClick={() => setMedium('en')}
              aria-pressed={medium === 'en'}
              className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                medium === 'en'
                  ? 'bg-gradient-to-r from-[#FF7A18] to-[#EA580C] text-white shadow-2xs'
                  : 'text-[#475569]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setMedium('hi')}
              aria-pressed={medium === 'hi'}
              className={`rounded-md px-2 py-1 font-deva-tika text-[11px] font-bold transition-colors whitespace-nowrap ${
                medium === 'hi'
                  ? 'bg-gradient-to-r from-[#FF7A18] to-[#EA580C] text-white shadow-2xs'
                  : 'text-[#475569]'
              }`}
            >
              हिन्दी
            </button>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Gurukul navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#CBD5E1] border-b-2 bg-white text-[#0F172A]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </motion.button>
        </div>
      </header>

      {/* Mobile Slide-Down Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[57px] bottom-0 z-40 overflow-y-auto bg-white/98 backdrop-blur-md px-4 py-5 border-t border-[#E2E8F0] lg:hidden"
          >
            <nav aria-label="Mobile Gurukul sections" className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-bold transition-all ${
                      isActive
                        ? `${item.activeBg} ${item.activeText} ring-1 ring-inset ${item.activeRing}`
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-transform ${
                        isActive ? item.iconBadgeActive : item.iconBadgeIdle
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                    </span>
                    <span className={medium === 'hi' ? 'font-deva-tika' : 'font-ui'}>
                      {medium === 'hi' ? item.labelHi : item.labelEn}
                    </span>
                  </motion.button>
                );
              })}
            </nav>

            <div className="mt-6">{renderUtilityControls('mobile')}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Zone 1 — Slim Sticky Left Navigation Rail (232px) */}
      <aside className="hidden lg:flex lg:w-[234px] xl:w-[244px] shrink-0 flex-col justify-between sticky top-0 h-screen border-r border-[#E2E8F0]/90 bg-white/92 backdrop-blur-md px-4 py-5 shadow-[2px_0_24px_-12px_rgba(15,23,42,0.08)]">
        <div className="space-y-6">
          {/* Vibrant Brand Emblem */}
          <button
            type="button"
            onClick={() => handleSelect('syllabus')}
            className="flex items-center gap-2.5 px-1 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
          >
            <motion.div
              whileHover={{ rotate: 18, scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF7A18] via-[#EA580C] to-[#D97706] text-white shadow-md shadow-[#EA580C]/25 shrink-0"
            >
              <SharadaYantraIcon className="w-6 h-6 text-white" />
            </motion.div>
            <div className="min-w-0">
              <span className="block font-deva-mula text-[18px] font-bold text-[#0F172A] leading-tight truncate">
                शारदा गुरुकुलम्
              </span>
              <span className="block text-[11px] font-extrabold tracking-tight bg-gradient-to-r from-[#EA580C] via-[#DB2777] to-[#4F46E5] bg-clip-text text-transparent truncate">
                Śāradā Gurukulam
              </span>
            </div>
          </button>

          {/* Primary Vertical Navigation with Shared Spring Active Pill */}
          <nav aria-label="Primary Gurukul navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ x: isActive ? 0 : 3 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-full flex items-center gap-3 rounded-xl px-2.5 py-2 text-[14px] font-bold transition-colors whitespace-nowrap ${
                    isActive ? item.activeText : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className={`absolute inset-0 -z-10 rounded-xl ${item.activeBg} ring-1 ring-inset ${item.activeRing} shadow-2xs`}
                    />
                  )}
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-all duration-200 ${
                      isActive ? item.iconBadgeActive : item.iconBadgeIdle
                    }`}
                  >
                    <Icon className="w-[17px] h-[17px] shrink-0" />
                  </span>
                  <span className={`truncate ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}>
                    {medium === 'hi' ? item.labelHi : item.labelEn}
                  </span>
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Block */}
        {renderUtilityControls('desktop')}
      </aside>
    </>
  );
};

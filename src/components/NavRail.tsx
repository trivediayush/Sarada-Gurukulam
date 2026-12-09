import React, { useState } from 'react';
import {
  Compass,
  Feather,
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
}

export const NavRail: React.FC<NavRailProps> = ({ activeTab, onSelectTab }) => {
  const { medium, setMedium, showIast, toggleIast } = useMedium();
  const { user, authBusy, authNotice, clearAuthNotice, signInWithGoogle, signOutUser } =
    useStudyStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{
    id: WorkspaceTab;
    labelEn: string;
    labelHi: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'syllabus', labelEn: 'Sopāna Path', labelHi: 'सोपान-पथ', icon: Compass },
    { id: 'sutra', labelEn: 'Kaṇṭhastha', labelHi: 'कण्ठस्थीकरण', icon: ScrollText },
    { id: 'vyakarana', labelEn: 'Vyākaraṇa Lab', labelHi: 'व्याकरण शाला', icon: Languages },
    { id: 'kavya', labelEn: 'Kāvya & Chandas', labelHi: 'काव्य व छन्द', icon: Feather },
    { id: 'amarakosha', labelEn: 'Amarakośa', labelHi: 'अमरकोशः', icon: Library },
    { id: 'shiksha', labelEn: 'Śikṣā & Lipi', labelHi: 'शिक्षा व लिपि', icon: Mic },
  ];

  const handleSelect = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  const renderUtilityControls = () => (
    <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
      {/* Segmented EN -> SA | HI -> SA Medium Switcher */}
      <div
        role="group"
        aria-label="Instruction medium switcher"
        className="grid grid-cols-2 gap-1 rounded-xl bg-[#F1F5F9] p-1 border border-[#E2E8F0]"
      >
        <button
          type="button"
          onClick={() => setMedium('en')}
          aria-pressed={medium === 'en'}
          className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
            medium === 'en'
              ? 'bg-white text-[#EA580C] shadow-xs border border-[#E2E8F0]'
              : 'text-[#475569] hover:text-[#111827]'
          }`}
        >
          EN → SA
        </button>
        <button
          type="button"
          onClick={() => setMedium('hi')}
          aria-pressed={medium === 'hi'}
          className={`rounded-lg px-2 py-1.5 font-deva-tika text-xs font-semibold transition-all whitespace-nowrap ${
            medium === 'hi'
              ? 'bg-white text-[#EA580C] shadow-xs border border-[#E2E8F0]'
              : 'text-[#475569] hover:text-[#111827]'
          }`}
        >
          हिन्दी → SA
        </button>
      </div>

      {/* [IAST] toggle + Guest/Account Session */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={toggleIast}
          aria-pressed={showIast}
          className={`rounded-lg border px-2.5 py-1.5 font-code text-[11px] font-semibold transition-colors whitespace-nowrap ${
            showIast
              ? 'border-[#1D4ED8]/30 bg-[#EFF6FF] text-[#1D4ED8]'
              : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:text-[#111827]'
          }`}
        >
          [IAST] {showIast ? 'ON' : 'OFF'}
        </button>

        {user ? (
          <button
            type="button"
            onClick={() => void signOutUser()}
            disabled={authBusy}
            title={user.email ?? 'Signed in'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:border-[#CBD5E1] hover:text-[#111827] transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>{medium === 'hi' ? 'निर्गम' : 'Sign out'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            disabled={authBusy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] border-b-2 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC] active:translate-y-0.5 transition-all whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5 text-[#EA580C]" />
            <span>{medium === 'hi' ? 'प्रवेश' : 'Sign in'}</span>
          </button>
        )}
      </div>

      <p className="text-[11px] text-[#64748B] truncate">
        {user
          ? `${medium === 'hi' ? 'सक्रिय खाता:' : 'Synced:'} ${user.displayName ?? user.email}`
          : medium === 'hi'
            ? 'अतिथि सत्र (स्थानीय सञ्जय)'
            : 'Guest Desk · Local Sync'}
      </p>

      {authNotice && (
        <div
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
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile Compact Header (< lg) — strictly under 64px height */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-4 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => handleSelect('syllabus')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0"
        >
          <SharadaYantraIcon className="w-7 h-7 text-[#EA580C] shrink-0" />
          <div className="leading-tight">
            <span className="block font-deva-mula text-base font-bold text-[#111827] leading-none">
              शारदा गुरुकुलम्
            </span>
            <span className="block text-[11px] font-semibold text-[#475569]">
              Śāradā Gurukulam
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Mobile medium switcher"
            className="inline-flex rounded-lg bg-[#F1F5F9] p-0.5 border border-[#E2E8F0]"
          >
            <button
              type="button"
              onClick={() => setMedium('en')}
              aria-pressed={medium === 'en'}
              className={`rounded-md px-2 py-1 text-[11px] font-bold whitespace-nowrap ${
                medium === 'en' ? 'bg-white text-[#EA580C] shadow-2xs' : 'text-[#475569]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setMedium('hi')}
              aria-pressed={medium === 'hi'}
              className={`rounded-md px-2 py-1 font-deva-tika text-[11px] font-bold whitespace-nowrap ${
                medium === 'hi' ? 'bg-white text-[#EA580C] shadow-2xs' : 'text-[#475569]'
              }`}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Gurukul navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] border-b-2 border-b-[#CBD5E1] bg-white text-[#111827]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Down Drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-[57px] bottom-0 z-40 overflow-y-auto bg-white px-4 py-5 border-t border-[#E2E8F0] lg:hidden">
          <nav aria-label="Mobile Gurukul sections" className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#FFF7ED] text-[#EA580C] ring-1 ring-inset ring-[#FDBA74]/60'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#EA580C]' : 'text-[#64748B]'}`} />
                  <span className={medium === 'hi' ? 'font-deva-tika' : 'font-ui'}>
                    {medium === 'hi' ? item.labelHi : item.labelEn}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6">{renderUtilityControls()}</div>
        </div>
      )}

      {/* Desktop Zone 1 — Slim Sticky Left Navigation Rail (228px) */}
      <aside className="hidden lg:flex lg:w-[228px] xl:w-[236px] shrink-0 flex-col justify-between sticky top-0 h-screen border-r border-[#E2E8F0] bg-white px-4 py-5">
        <div className="space-y-6">
          {/* Brand Emblem */}
          <button
            type="button"
            onClick={() => handleSelect('syllabus')}
            className="flex items-center gap-2.5 px-1.5 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF7ED] border border-[#FED7AA] shrink-0 group-hover:bg-[#FFEDD5] transition-colors">
              <SharadaYantraIcon className="w-6 h-6 text-[#EA580C]" />
            </div>
            <div className="min-w-0">
              <span className="block font-deva-mula text-[17px] font-bold text-[#111827] leading-tight truncate">
                शारदा गुरुकुलम्
              </span>
              <span className="block text-[11px] font-semibold tracking-tight text-[#475569] truncate">
                Śāradā Gurukulam
              </span>
            </div>
          </button>

          {/* Primary Vertical Navigation */}
          <nav aria-label="Primary Gurukul navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FFF7ED] text-[#EA580C]'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA580C]"
                    />
                  )}
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-[#EA580C]' : 'text-[#64748B]'
                    }`}
                  />
                  <span className={`truncate ${medium === 'hi' ? 'font-deva-tika' : 'font-ui'}`}>
                    {medium === 'hi' ? item.labelHi : item.labelEn}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Block */}
        {renderUtilityControls()}
      </aside>
    </>
  );
};

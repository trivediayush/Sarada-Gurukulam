import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { UI_STRINGS, type Medium, type UiStrings } from '../data/i18n';

interface MediumContextValue {
  medium: Medium;
  setMedium: (m: Medium) => void;
  showIast: boolean;
  toggleIast: () => void;
  t: UiStrings;
}

const STORAGE_MEDIUM_KEY = 'sharada_gurukulam_medium';
const STORAGE_IAST_HI_KEY = 'sharada_gurukulam_show_iast_hi';
const STORAGE_IAST_EN_KEY = 'sharada_gurukulam_show_iast_en';

const MediumContext = createContext<MediumContextValue | null>(null);

export const MediumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [medium, setMediumState] = useState<Medium>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_MEDIUM_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  // In HI -> SA mode, hide IAST by default for clean Devanagari immersion; in EN -> SA, show by default.
  const [showIastInHi, setShowIastInHi] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_IAST_HI_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [showIastInEn, setShowIastInEn] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_IAST_EN_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const setMedium = (m: Medium) => {
    setMediumState(m);
    try {
      window.localStorage.setItem(STORAGE_MEDIUM_KEY, m);
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleIast = () => {
    if (medium === 'hi') {
      const next = !showIastInHi;
      setShowIastInHi(next);
      try {
        window.localStorage.setItem(STORAGE_IAST_HI_KEY, String(next));
      } catch {
        // Ignore
      }
    } else {
      const next = !showIastInEn;
      setShowIastInEn(next);
      try {
        window.localStorage.setItem(STORAGE_IAST_EN_KEY, String(next));
      } catch {
        // Ignore
      }
    }
  };

  useEffect(() => {
    document.documentElement.lang = medium === 'hi' ? 'hi' : 'en';
  }, [medium]);

  const showIast = medium === 'hi' ? showIastInHi : showIastInEn;

  const value = useMemo<MediumContextValue>(
    () => ({
      medium,
      setMedium,
      showIast,
      toggleIast,
      t: UI_STRINGS[medium],
    }),
    [medium, showIast],
  );

  return <MediumContext.Provider value={value}>{children}</MediumContext.Provider>;
};

export function useMedium(): MediumContextValue {
  const ctx = useContext(MediumContext);
  if (!ctx) throw new Error('useMedium must be used inside MediumProvider');
  return ctx;
}

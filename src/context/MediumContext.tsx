import React, {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { UI_STRINGS, type Medium, type UiStrings } from '../data/i18n';

interface MediumContextValue {
  /** Committed instruction medium used across content views (updated inside startTransition). */
  medium: Medium;
  /** Immediate target medium updated on frame 0 so toggle controls never lag. */
  targetMedium: Medium;
  /** True briefly while content settles cleanly across an EN <-> HI switch. */
  isSwitching: boolean;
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
  const initialMedium: Medium = (() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_MEDIUM_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  })();

  const [medium, setMediumState] = useState<Medium>(initialMedium);
  const [targetMedium, setTargetMedium] = useState<Medium>(initialMedium);
  const [isSwitching, setIsSwitching] = useState<boolean>(false);
  const settleTimerRef = useRef<number | null>(null);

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

  const setMedium = useCallback(
    (m: Medium) => {
      if (m === targetMedium && m === medium) return;
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      // 1) Update toggle UI immediately on frame 0 (0ms click latency)
      setTargetMedium(m);
      setIsSwitching(true);

      // 2) Update heavy curriculum/studio trees via React startTransition so the toggle thumb glides uninterrupted
      startTransition(() => {
        setMediumState(m);
      });

      // 3) Smoothly settle the dissolve state on the next animation frame after transition commits
      settleTimerRef.current = window.setTimeout(() => {
        setIsSwitching(false);
        settleTimerRef.current = null;
      }, 90);
    },
    [targetMedium, medium],
  );

  useEffect(() => {
    return () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  const toggleIast = useCallback(() => {
    if (medium === 'hi') {
      setShowIastInHi((prev) => {
        const next = !prev;
        queueMicrotask(() => {
          try {
            window.localStorage.setItem(STORAGE_IAST_HI_KEY, String(next));
          } catch {
            // Ignore
          }
        });
        return next;
      });
    } else {
      setShowIastInEn((prev) => {
        const next = !prev;
        queueMicrotask(() => {
          try {
            window.localStorage.setItem(STORAGE_IAST_EN_KEY, String(next));
          } catch {
            // Ignore
          }
        });
        return next;
      });
    }
  }, [medium]);

  // Persist medium & update <html lang> asynchronously after paint so click handlers stay instant
  useEffect(() => {
    document.documentElement.lang = medium === 'hi' ? 'hi' : 'en';
    queueMicrotask(() => {
      try {
        window.localStorage.setItem(STORAGE_MEDIUM_KEY, medium);
      } catch {
        // Ignore storage quota errors
      }
    });
  }, [medium]);

  const showIast = medium === 'hi' ? showIastInHi : showIastInEn;

  const value = useMemo<MediumContextValue>(
    () => ({
      medium,
      targetMedium,
      isSwitching,
      setMedium,
      showIast,
      toggleIast,
      t: UI_STRINGS[medium],
    }),
    [medium, targetMedium, isSwitching, setMedium, showIast, toggleIast],
  );

  return <MediumContext.Provider value={value}>{children}</MediumContext.Provider>;
};

export function useMedium(): MediumContextValue {
  const ctx = useContext(MediumContext);
  if (!ctx) throw new Error('useMedium must be used inside MediumProvider');
  return ctx;
}

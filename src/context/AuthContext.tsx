import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { useMedium } from './MediumContext';

export interface WeekProgressState {
  weekNumber: number;
  masteryPercent: number;
  completedDrills: string[];
  kanthasthaSealed: boolean;
  guidebookRead: boolean;
  lastStudiedAt: string;
}

export interface DinacharyaState {
  dateIso: string;
  pratahParayanam: boolean;
  sambhashanaAbhyasa: boolean;
  vyakaranaShastram: boolean;
  pathanamAnvaya: boolean;
  lekhanam: boolean;
}

export interface SrsCardState {
  cardKey: string;
  deckType: 'sutra' | 'amarakosha' | 'subhashita';
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  intervalDays: number;
  lastRating: number;
  dueAt: string;
}

interface StudyStoreContextValue {
  user: User | null;
  authBusy: boolean;
  authNotice: { en: string; hi: string } | null;
  clearAuthNotice: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  weekProgress: Record<number, WeekProgressState>;
  dinacharya: DinacharyaState;
  srsCards: Record<string, SrsCardState>;
  saveWeekProgress: (update: WeekProgressState) => Promise<void>;
  resetWeekProgress: (weekNumber: number) => Promise<void>;
  toggleDinacharyaBlock: (
    block: keyof Omit<DinacharyaState, 'dateIso'>,
  ) => Promise<void>;
  saveSrsCard: (card: SrsCardState) => Promise<void>;
}

const LOCAL_PROGRESS_KEY = 'sharada_gurukulam_progress_v1';
const LOCAL_DINACHARYA_KEY = 'sharada_gurukulam_dinacharya_v1';
const LOCAL_SRS_KEY = 'sharada_gurukulam_srs_v1';

const todayIso = () => new Date().toISOString().slice(0, 10);

const defaultDinacharya = (): DinacharyaState => ({
  dateIso: todayIso(),
  pratahParayanam: false,
  sambhashanaAbhyasa: false,
  vyakaranaShastram: false,
  pathanamAnvaya: false,
  lekhanam: false,
});

const StudyStoreContext = createContext<StudyStoreContextValue | null>(null);

export const StudyStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { medium, setMedium } = useMedium();
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<{ en: string; hi: string } | null>(null);

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  const [weekProgress, setWeekProgress] = useState<Record<number, WeekProgressState>>(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [dinacharya, setDinacharya] = useState<DinacharyaState>(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_DINACHARYA_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DinacharyaState;
        if (parsed.dateIso === todayIso()) return parsed;
      }
    } catch {
      // Ignore
    }
    return defaultDinacharya();
  });

  const [srsCards, setSrsCards] = useState<Record<string, SrsCardState>>(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_SRS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const hydrateFromServer = useCallback(
    async (token: string) => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [meRes, progRes] = await Promise.all([
          fetch('/api/me', { headers }),
          fetch(`/api/progress?date=${todayIso()}`, { headers }),
        ]);

        if (meRes.ok) {
          const { profile } = await meRes.json();
          if (profile?.preferredMedium === 'en' || profile?.preferredMedium === 'hi') {
            setMedium(profile.preferredMedium);
          }
        }

        if (progRes.ok) {
          const data = await progRes.json();
          if (Array.isArray(data.weeks)) {
            const map: Record<number, WeekProgressState> = {};
            for (const w of data.weeks) map[w.weekNumber] = w;
            setWeekProgress((prev) => ({ ...prev, ...map }));
          }
          if (data.dinacharya) {
            setDinacharya(data.dinacharya);
          }
          if (Array.isArray(data.srsCards)) {
            const cardMap: Record<string, SrsCardState> = {};
            for (const c of data.srsCards) cardMap[c.cardKey] = c;
            setSrsCards((prev) => ({ ...prev, ...cardMap }));
          }
        }
      } catch (err) {
        console.error('Could not synchronize remote study ledger:', err);
      }
    },
    [setMedium],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const token = await nextUser.getIdToken();
          setIdToken(token);
          await hydrateFromServer(token);
        } catch {
          setIdToken(null);
        }
      } else {
        setIdToken(null);
      }
    });
    return () => unsub();
  }, [hydrateFromServer]);

  const getFreshToken = useCallback(async (): Promise<string | null> => {
    if (!user) return idToken;
    try {
      const fresh = await user.getIdToken();
      if (fresh !== idToken) setIdToken(fresh);
      return fresh;
    } catch {
      return idToken;
    }
  }, [user, idToken]);

  // Persist medium preference to PostgreSQL when signed in
  useEffect(() => {
    if (!user && !idToken) return;
    let active = true;
    void (async () => {
      const token = await getFreshToken();
      if (!active || !token) return;
      await fetch('/api/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ preferredMedium: medium }),
      }).catch(() => {});
    })();
    return () => {
      active = false;
    };
  }, [medium, user, idToken, getFreshToken]);

  const signInWithGoogle = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      setIdToken(token);
      await hydrateFromServer(token);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User intentionally dismissed the sign-in window; stay quietly in Guest Desk mode.
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthNotice({
          en: 'Sign-in pop-up was blocked. Allow pop-ups for cloud sync, or continue in Guest Desk.',
          hi: 'प्रवेश विण्डो अवरुद्ध हुई। क्लाउड सिंक हेतु पॉप-अप अनुमति दें अथवा अतिथि सत्र में अभ्यास जारी रखें।',
        });
        return;
      }
      setAuthNotice({
        en: 'Google sign-in could not complete right now. Your progress stays saved locally.',
        hi: 'अभी गूगल प्रवेश पूर्ण नहीं हो सका। आपकी प्रगति स्थानीय रूप से सुरक्षित है।',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutUser = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setIdToken(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const saveWeekProgress = async (update: WeekProgressState) => {
    setWeekProgress((prev) => {
      const next = { ...prev, [update.weekNumber]: update };
      try {
        window.localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });

    const token = await getFreshToken();
    if (token) {
      try {
        await fetch(`/api/progress/week/${update.weekNumber}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(update),
        });
      } catch (err) {
        console.error('Remote week sync error:', err);
      }
    }
  };

  const resetWeekProgress = async (weekNumber: number) => {
    const resetRecord: WeekProgressState = {
      weekNumber,
      masteryPercent: 0,
      completedDrills: [],
      kanthasthaSealed: false,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    };

    setWeekProgress((prev) => {
      const next = { ...prev, [weekNumber]: resetRecord };
      try {
        window.localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });

    const token = await getFreshToken();
    if (token) {
      try {
        await fetch(`/api/progress/week/${weekNumber}/reset`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch (err) {
        console.error('Remote week reset sync error:', err);
      }
    }
  };

  const toggleDinacharyaBlock = async (block: keyof Omit<DinacharyaState, 'dateIso'>) => {
    const next: DinacharyaState = {
      ...dinacharya,
      dateIso: todayIso(),
      [block]: !dinacharya[block],
    };
    setDinacharya(next);
    try {
      window.localStorage.setItem(LOCAL_DINACHARYA_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }

    const token = await getFreshToken();
    if (token) {
      try {
        await fetch('/api/dinacharya', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(next),
        });
      } catch (err) {
        console.error('Remote Dinacharyā sync error:', err);
      }
    }
  };

  const saveSrsCard = async (card: SrsCardState) => {
    setSrsCards((prev) => {
      const next = { ...prev, [card.cardKey]: card };
      try {
        window.localStorage.setItem(LOCAL_SRS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });

    const token = await getFreshToken();
    if (token) {
      try {
        await fetch('/api/srs', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(card),
        });
      } catch (err) {
        console.error('Remote FSRS sync error:', err);
      }
    }
  };

  return (
    <StudyStoreContext.Provider
      value={{
        user,
        authBusy,
        authNotice,
        clearAuthNotice,
        signInWithGoogle,
        signOutUser,
        weekProgress,
        dinacharya,
        srsCards,
        saveWeekProgress,
        resetWeekProgress,
        toggleDinacharyaBlock,
        saveSrsCard,
      }}
    >
      {children}
    </StudyStoreContext.Provider>
  );
};

export function useStudyStore(): StudyStoreContextValue {
  const ctx = useContext(StudyStoreContext);
  if (!ctx) throw new Error('useStudyStore must be used inside StudyStoreProvider');
  return ctx;
}

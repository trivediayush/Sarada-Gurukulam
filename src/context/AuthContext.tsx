import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { useMedium } from './MediumContext';
import type {
  SanitizedExamQuestion,
  StartExamResponse,
  SubmitExamAnswerResponse,
} from '../engine/examVerification';
import {
  getScopedStorageKeys,
  LEGACY_DINACHARYA_KEY,
  LEGACY_PROGRESS_KEY,
  LEGACY_SRS_KEY,
  readScopedJson,
  writeScopedJson,
} from '../utils/storageScope';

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

export interface LocalizedNotice {
  en: string;
  hi: string;
}

interface StudyStoreContextValue {
  user: User | null;
  isAuthenticated: boolean;
  authBusy: boolean;
  authNotice: LocalizedNotice | null;
  clearAuthNotice: () => void;
  syncError: LocalizedNotice | null;
  clearSyncError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  weekProgress: Record<number, WeekProgressState>;
  dinacharya: DinacharyaState;
  srsCards: Record<string, SrsCardState>;
  markWeekGuidebookRead: (weekNumber: number) => Promise<void>;
  saveWeekProgress: (update: WeekProgressState) => Promise<void>;
  resetWeekProgress: (weekNumber: number, cascade?: boolean) => Promise<void>;
  startAuthoritativeExam: (weekNumber: number) => Promise<StartExamResponse>;
  submitAuthoritativeExamAnswer: (
    weekNumber: number,
    sessionId: string,
    drillId: string,
    candidate: string,
  ) => Promise<SubmitExamAnswerResponse>;
  toggleDinacharyaBlock: (
    block: keyof Omit<DinacharyaState, 'dateIso'>,
  ) => Promise<void>;
  saveSrsCard: (card: SrsCardState) => Promise<void>;
}

export type { SanitizedExamQuestion, StartExamResponse, SubmitExamAnswerResponse };

const todayIso = () => new Date().toISOString().slice(0, 10);

const defaultDinacharya = (): DinacharyaState => ({
  dateIso: todayIso(),
  pratahParayanam: false,
  sambhashanaAbhyasa: false,
  vyakaranaShastram: false,
  pathanamAnvaya: false,
  lekhanam: false,
});

function loadLocalScope(uid?: string | null): {
  progress: Record<number, WeekProgressState>;
  dinacharya: DinacharyaState;
  srs: Record<string, SrsCardState>;
} {
  const storage = typeof window !== 'undefined' ? window.localStorage : null;
  const keys = getScopedStorageKeys(uid);
  const progress = readScopedJson<Record<number, WeekProgressState>>(
    storage,
    keys.progress,
    {},
    LEGACY_PROGRESS_KEY,
  );
  const loadedDina = readScopedJson<DinacharyaState>(
    storage,
    keys.dinacharya,
    defaultDinacharya(),
    LEGACY_DINACHARYA_KEY,
  );
  const dinacharya = loadedDina.dateIso === todayIso() ? loadedDina : defaultDinacharya();
  const srs = readScopedJson<Record<string, SrsCardState>>(
    storage,
    keys.srs,
    {},
    LEGACY_SRS_KEY,
  );
  return { progress, dinacharya, srs };
}

const StudyStoreContext = createContext<StudyStoreContextValue | null>(null);

export const StudyStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { medium, setMedium } = useMedium();
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<LocalizedNotice | null>(null);
  const [syncError, setSyncError] = useState<LocalizedNotice | null>(null);

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);
  const clearSyncError = useCallback(() => setSyncError(null), []);

  const [weekProgress, setWeekProgress] = useState<Record<number, WeekProgressState>>(
    () => loadLocalScope(null).progress,
  );
  const [dinacharya, setDinacharya] = useState<DinacharyaState>(
    () => loadLocalScope(null).dinacharya,
  );
  const [srsCards, setSrsCards] = useState<Record<string, SrsCardState>>(
    () => loadLocalScope(null).srs,
  );

  const activeUid = user?.uid ?? null;

  const persistProgressForUid = useCallback(
    (uid: string | null, next: Record<number, WeekProgressState>) => {
      const keys = getScopedStorageKeys(uid);
      writeScopedJson(typeof window !== 'undefined' ? window.localStorage : null, keys.progress, next);
    },
    [],
  );

  const hydrateFromServer = useCallback(
    async (token: string, uid: string) => {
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
        } else {
          setSyncError({
            en: 'Could not load your cloud scholar profile; using your cached account ledger.',
            hi: 'क्लाउड छात्र-प्रोफ़ाइल लोड नहीं हो सकी; इस खाते का स्थानीय विवरण दिखाया जा रहा है।',
          });
        }

        if (progRes.ok) {
          const data = await progRes.json();
          const storage = typeof window !== 'undefined' ? window.localStorage : null;
          const keys = getScopedStorageKeys(uid);

          // Authoritatively replace React state & uid-scoped cache from server truth (no guest leakage)
          if (Array.isArray(data.weeks)) {
            const map: Record<number, WeekProgressState> = {};
            for (const w of data.weeks) map[w.weekNumber] = w;
            setWeekProgress(map);
            writeScopedJson(storage, keys.progress, map);
          }
          if (data.dinacharya) {
            setDinacharya(data.dinacharya);
            writeScopedJson(storage, keys.dinacharya, data.dinacharya);
          }
          if (Array.isArray(data.srsCards)) {
            const cardMap: Record<string, SrsCardState> = {};
            for (const c of data.srsCards) cardMap[c.cardKey] = c;
            setSrsCards(cardMap);
            writeScopedJson(storage, keys.srs, cardMap);
          }
        } else {
          setSyncError({
            en: 'Cloud progress sync returned an error. Retrying will reconcile your ledger.',
            hi: 'क्लाउड प्रगति सिंक में त्रुटि आई। पुनः प्रयास करने पर विवरण समतुल्य हो जाएगा।',
          });
        }
      } catch (err) {
        console.error('Could not synchronize remote study ledger:', err);
        setSyncError({
          en: 'Offline or unreachable server: showing cached account state.',
          hi: 'सर्वर अनुपलब्ध है: इस खाते की सहेजी गई स्थानीय अवस्था दिखाई जा रही है।',
        });
      }
    },
    [setMedium],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setSyncError(null);
      if (nextUser) {
        // Immediately isolate state to the signed-in account's own local cache before fetching server truth
        const cached = loadLocalScope(nextUser.uid);
        setWeekProgress(cached.progress);
        setDinacharya(cached.dinacharya);
        setSrsCards(cached.srs);

        try {
          const token = await nextUser.getIdToken();
          setIdToken(token);
          await hydrateFromServer(token, nextUser.uid);
        } catch {
          setIdToken(null);
        }
      } else {
        setIdToken(null);
        // Restore guest-scoped state on sign-out so signed-in progress is never leaked to guest session
        const guest = loadLocalScope(null);
        setWeekProgress(guest.progress);
        setDinacharya(guest.dinacharya);
        setSrsCards(guest.srs);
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

  const reconcileFromServer = useCallback(async () => {
    if (!user) return;
    const token = await getFreshToken();
    if (!token) return;
    await hydrateFromServer(token, user.uid);
  }, [user, getFreshToken, hydrateFromServer]);

  // Persist medium preference to PostgreSQL when signed in
  useEffect(() => {
    if (!user && !idToken) return;
    let active = true;
    void (async () => {
      const token = await getFreshToken();
      if (!active || !token) return;
      try {
        const res = await fetch('/api/preferences', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ preferredMedium: medium }),
        });
        if (!res.ok && active) {
          setSyncError({
            en: 'Could not save language preference to cloud profile.',
            hi: 'भाषा माध्यम प्राथमिकता क्लाउड प्रोफ़ाइल में सहेजी नहीं जा सकी।',
          });
        }
      } catch {
        if (active) {
          setSyncError({
            en: 'Network error saving language preference.',
            hi: 'भाषा माध्यम सहेजने में नेटवर्क त्रुटि।',
          });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [medium, user, idToken, getFreshToken]);

  const signInWithGoogle = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthNotice(null);
    setSyncError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      setIdToken(token);
      await hydrateFromServer(token, cred.user.uid);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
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
        en: 'Google sign-in could not complete right now. Your Guest Desk progress stays isolated locally.',
        hi: 'अभी गूगल प्रवेश पूर्ण नहीं हो सका। आपका अतिथि अभ्यास स्थानीय रूप से सुरक्षित है।',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutUser = async () => {
    setAuthBusy(true);
    setSyncError(null);
    try {
      await signOut(auth);
      setIdToken(null);
      const guest = loadLocalScope(null);
      setWeekProgress(guest.progress);
      setDinacharya(guest.dinacharya);
      setSrsCards(guest.srs);
    } finally {
      setAuthBusy(false);
    }
  };

  const markWeekGuidebookRead = async (weekNumber: number) => {
    const existing = weekProgress[weekNumber] ?? {
      weekNumber,
      masteryPercent: 0,
      completedDrills: [],
      kanthasthaSealed: false,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    };
    const optimistic: WeekProgressState = {
      ...existing,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    };

    setWeekProgress((prev) => {
      const next = { ...prev, [weekNumber]: optimistic };
      persistProgressForUid(activeUid, next);
      return next;
    });

    const token = await getFreshToken();
    if (token) {
      try {
        const res = await fetch(`/api/progress/week/${weekNumber}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ guidebookRead: true }),
        });
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          setSyncError({
            en: payload?.error ?? 'Server rejected guidebook update; reconciling ledger.',
            hi: 'सर्वर ने पाठ-सार स्थिति अस्वीकार की; क्लाउड विवरण से मिलान किया जा रहा है।',
          });
          await reconcileFromServer();
        } else {
          const data = await res.json().catch(() => null);
          if (data?.week) {
            setWeekProgress((prev) => {
              const next = { ...prev, [weekNumber]: data.week };
              persistProgressForUid(activeUid, next);
              return next;
            });
          }
        }
      } catch {
        setSyncError({
          en: 'Failed to sync guidebook progress with server.',
          hi: 'पाठ-सार प्रगति सर्वर के साथ सिंक नहीं हो सकी।',
        });
      }
    }
  };

  const saveWeekProgress = async (update: WeekProgressState) => {
    // Guest Desk stores full progress locally; authenticated accounts use /api/exams/* for mastery
    // and only allow guidebookRead sync through saveWeekProgress.
    if (user) {
      if (update.guidebookRead) {
        await markWeekGuidebookRead(update.weekNumber);
      }
      return;
    }

    setWeekProgress((prev) => {
      const next = { ...prev, [update.weekNumber]: update };
      persistProgressForUid(null, next);
      return next;
    });
  };

  const resetWeekProgress = async (weekNumber: number, cascade = false) => {
    const resetRecord: WeekProgressState = {
      weekNumber,
      masteryPercent: 0,
      completedDrills: [],
      kanthasthaSealed: false,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    };

    setWeekProgress((prev) => {
      const next: Record<number, WeekProgressState> = { ...prev, [weekNumber]: resetRecord };
      if (cascade) {
        for (const k of Object.keys(next)) {
          if (Number(k) > weekNumber) {
            delete next[Number(k)];
          }
        }
      }
      persistProgressForUid(activeUid, next);
      return next;
    });

    const token = await getFreshToken();
    if (token) {
      try {
        const res = await fetch(`/api/progress/week/${weekNumber}/reset`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ cascade }),
        });
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          setSyncError({
            en: payload?.error ?? 'Could not sync week reset; reconciling with server.',
            hi: 'सप्ताह रीसेट सर्वर पर सहेजा नहीं जा सका; पुनः मिलान किया जा रहा है।',
          });
          await reconcileFromServer();
        } else if (cascade) {
          const data = await res.json().catch(() => null);
          if (Array.isArray(data?.weeks)) {
            const map: Record<number, WeekProgressState> = {};
            for (const w of data.weeks) map[w.weekNumber] = w;
            setWeekProgress(map);
            persistProgressForUid(activeUid, map);
          }
        }
      } catch {
        setSyncError({
          en: 'Network error syncing week reset with server.',
          hi: 'सप्ताह रीसेट सिंक करने में नेटवर्क त्रुटि हुई।',
        });
      }
    }
  };

  const startAuthoritativeExam = async (weekNumber: number): Promise<StartExamResponse> => {
    const token = await getFreshToken();
    if (!token) {
      throw new Error('Authentication required for server examination.');
    }
    const res = await fetch(`/api/exams/week/${weekNumber}/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSyncError({
        en: data?.error ?? 'Could not start server-verified examination.',
        hi: 'सर्वर-प्रमाणित परीक्षा आरम्भ नहीं हो सकी।',
      });
      await reconcileFromServer();
      throw new Error(data?.error ?? 'Failed to start server exam.');
    }
    return data as StartExamResponse;
  };

  const submitAuthoritativeExamAnswer = async (
    weekNumber: number,
    sessionId: string,
    drillId: string,
    candidate: string,
  ): Promise<SubmitExamAnswerResponse> => {
    const token = await getFreshToken();
    if (!token) {
      throw new Error('Authentication required for server exam grading.');
    }
    const res = await fetch(`/api/exams/week/${weekNumber}/answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionId, drillId, candidate }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSyncError({
        en: data?.error ?? 'Server exam grading rejected the request; reconciling ledger.',
        hi: 'परीक्षा मूल्याङ्कन अस्वीकृत हुआ; सर्वर विवरण से मिलान किया जा रहा है।',
      });
      await reconcileFromServer();
      throw new Error(data?.error ?? 'Failed to grade server exam answer.');
    }

    const result = data as SubmitExamAnswerResponse;
    if (result.weekProgress) {
      setWeekProgress((prev) => {
        const next = { ...prev, [weekNumber]: result.weekProgress };
        persistProgressForUid(activeUid, next);
        return next;
      });
    }
    return result;
  };

  const toggleDinacharyaBlock = async (block: keyof Omit<DinacharyaState, 'dateIso'>) => {
    const prevState = dinacharya;
    const next: DinacharyaState = {
      ...dinacharya,
      dateIso: todayIso(),
      [block]: !dinacharya[block],
    };
    const keys = getScopedStorageKeys(activeUid);
    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    setDinacharya(next);
    writeScopedJson(storage, keys.dinacharya, next);

    const token = await getFreshToken();
    if (token) {
      try {
        const res = await fetch('/api/dinacharya', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(next),
        });
        if (!res.ok) {
          setDinacharya(prevState);
          writeScopedJson(storage, keys.dinacharya, prevState);
          setSyncError({
            en: 'Failed to save daily Dinacharyā block to server.',
            hi: 'दैनिक दिनचर्या खण्ड सर्वर पर सहेजा नहीं जा सका।',
          });
        }
      } catch {
        setSyncError({
          en: 'Network error syncing Dinacharyā.',
          hi: 'दिनचर्या सिंक करने में नेटवर्क त्रुटि।',
        });
      }
    }
  };

  const saveSrsCard = async (card: SrsCardState) => {
    const prevCards = srsCards;
    const keys = getScopedStorageKeys(activeUid);
    const storage = typeof window !== 'undefined' ? window.localStorage : null;

    setSrsCards((prev) => {
      const next = { ...prev, [card.cardKey]: card };
      writeScopedJson(storage, keys.srs, next);
      return next;
    });

    const token = await getFreshToken();
    if (token) {
      try {
        const res = await fetch('/api/srs', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(card),
        });
        if (!res.ok) {
          setSrsCards(prevCards);
          writeScopedJson(storage, keys.srs, prevCards);
          setSyncError({
            en: 'Could not save FSRS retention interval to server.',
            hi: 'FSRS स्मरण अन्तराल सर्वर पर सहेजा नहीं जा सका।',
          });
        }
      } catch {
        setSyncError({
          en: 'Network error syncing FSRS card.',
          hi: 'FSRS कार्ड सिंक करने में नेटवर्क त्रुटि।',
        });
      }
    }
  };

  return (
    <StudyStoreContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authBusy,
        authNotice,
        clearAuthNotice,
        syncError,
        clearSyncError,
        signInWithGoogle,
        signOutUser,
        weekProgress,
        dinacharya,
        srsCards,
        markWeekGuidebookRead,
        saveWeekProgress,
        resetWeekProgress,
        startAuthoritativeExam,
        submitAuthoritativeExamAnswer,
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

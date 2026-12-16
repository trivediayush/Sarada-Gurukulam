import type { CurriculumWeek } from '../../data/curriculum52.ts';

export type MediumPref = 'en' | 'hi';

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string | null;
  preferredMedium: MediumPref;
  showIastInHindi: boolean;
}

export interface WeekProgressRecord {
  weekNumber: number;
  masteryPercent: number;
  completedDrills: string[];
  kanthasthaSealed: boolean;
  guidebookRead: boolean;
  lastStudiedAt: string;
}

export interface SrsCardRecord {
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

export interface DinacharyaRecord {
  dateIso: string;
  pratahParayanam: boolean;
  sambhashanaAbhyasa: boolean;
  vyakaranaShastram: boolean;
  pathanamAnvaya: boolean;
  lekhanam: boolean;
}

/**
 * Database-agnostic Repository Interfaces.
 * Swap PostgreSQL (Drizzle) for MySQL, SQLite, Supabase, MongoDB, or Firebase
 * by changing only src/db/repositories/index.ts.
 */
export interface ICurriculumRepository {
  listWeeks(): Promise<CurriculumWeek[]>;
  getWeek(weekNumber: number): Promise<CurriculumWeek | null>;
  seedWeeksIfEmpty(weeks: CurriculumWeek[]): Promise<number>;
}

export interface IProgressRepository {
  getAllWeekProgress(userUid: string): Promise<WeekProgressRecord[]>;
  upsertWeekProgress(userUid: string, record: WeekProgressRecord): Promise<WeekProgressRecord>;
  resetWeekProgress(userUid: string, weekNumber: number): Promise<WeekProgressRecord>;
  resetWeeksFrom(
    userUid: string,
    fromWeekNumber: number,
    cascade?: boolean,
  ): Promise<WeekProgressRecord[]>;
  getDinacharya(userUid: string, dateIso: string): Promise<DinacharyaRecord>;
  upsertDinacharya(userUid: string, record: DinacharyaRecord): Promise<DinacharyaRecord>;
}

export interface ISRSRepository {
  listCards(userUid: string, deckType?: string): Promise<SrsCardRecord[]>;
  upsertCard(userUid: string, card: SrsCardRecord): Promise<SrsCardRecord>;
}

export interface IAuthProvider {
  getOrCreateUser(
    uid: string,
    email: string,
    displayName?: string | null,
  ): Promise<UserProfileRecord>;
  updatePreferences(
    uid: string,
    prefs: { preferredMedium?: MediumPref; showIastInHindi?: boolean },
  ): Promise<UserProfileRecord>;
}

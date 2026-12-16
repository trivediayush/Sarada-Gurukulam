import type { CurriculumWeek } from '../../data/curriculum52.ts';
import type {
  DinacharyaRecord,
  IAuthProvider,
  ICurriculumRepository,
  IProgressRepository,
  ISRSRepository,
  MediumPref,
  SrsCardRecord,
  UserProfileRecord,
  WeekProgressRecord,
} from './interfaces.ts';

/**
 * Local in-memory / SQLite-compatible fallback repository adapter.
 * Enables offline/local execution or single-file vendor swaps.
 */
export class LocalFallbackRepository
  implements ICurriculumRepository, IProgressRepository, ISRSRepository, IAuthProvider
{
  private weeks: CurriculumWeek[] = [];
  private users = new Map<string, UserProfileRecord>();
  private progress = new Map<string, Map<number, WeekProgressRecord>>();
  private dinacharya = new Map<string, DinacharyaRecord>();
  private srs = new Map<string, Map<string, SrsCardRecord>>();

  async listWeeks(): Promise<CurriculumWeek[]> {
    return [...this.weeks].sort((a, b) => a.weekNumber - b.weekNumber);
  }

  async getWeek(weekNumber: number): Promise<CurriculumWeek | null> {
    return this.weeks.find((w) => w.weekNumber === weekNumber) ?? null;
  }

  async seedWeeksIfEmpty(weeks: CurriculumWeek[]): Promise<number> {
    const existingTotal = this.weeks.reduce((sum, w) => sum + w.drills.length, 0);
    const incomingTotal = weeks.reduce((sum, w) => sum + w.drills.length, 0);
    if (this.weeks.length === 0 || existingTotal < incomingTotal) {
      this.weeks = [...weeks];
    }
    return this.weeks.length;
  }

  async getAllWeekProgress(userUid: string): Promise<WeekProgressRecord[]> {
    const map = this.progress.get(userUid);
    return map ? Array.from(map.values()).sort((a, b) => a.weekNumber - b.weekNumber) : [];
  }

  async upsertWeekProgress(
    userUid: string,
    record: WeekProgressRecord,
  ): Promise<WeekProgressRecord> {
    if (!this.progress.has(userUid)) this.progress.set(userUid, new Map());
    this.progress.get(userUid)!.set(record.weekNumber, record);
    return record;
  }

  async resetWeekProgress(userUid: string, weekNumber: number): Promise<WeekProgressRecord> {
    const resetRecord: WeekProgressRecord = {
      weekNumber,
      masteryPercent: 0,
      completedDrills: [],
      kanthasthaSealed: false,
      guidebookRead: true,
      lastStudiedAt: new Date().toISOString(),
    };
    if (!this.progress.has(userUid)) this.progress.set(userUid, new Map());
    this.progress.get(userUid)!.set(weekNumber, resetRecord);
    return resetRecord;
  }

  async resetWeeksFrom(
    userUid: string,
    fromWeekNumber: number,
    cascade = true,
  ): Promise<WeekProgressRecord[]> {
    await this.resetWeekProgress(userUid, fromWeekNumber);
    if (cascade) {
      const userMap = this.progress.get(userUid);
      if (userMap) {
        for (const key of Array.from(userMap.keys())) {
          if (key > fromWeekNumber) {
            userMap.delete(key);
          }
        }
      }
    }
    return this.getAllWeekProgress(userUid);
  }

  async getDinacharya(userUid: string, dateIso: string): Promise<DinacharyaRecord> {
    return (
      this.dinacharya.get(`${userUid}:${dateIso}`) ?? {
        dateIso,
        pratahParayanam: false,
        sambhashanaAbhyasa: false,
        vyakaranaShastram: false,
        pathanamAnvaya: false,
        lekhanam: false,
      }
    );
  }

  async upsertDinacharya(userUid: string, record: DinacharyaRecord): Promise<DinacharyaRecord> {
    this.dinacharya.set(`${userUid}:${record.dateIso}`, record);
    return record;
  }

  async listCards(userUid: string, deckType?: string): Promise<SrsCardRecord[]> {
    const map = this.srs.get(userUid);
    if (!map) return [];
    const all = Array.from(map.values());
    return deckType ? all.filter((c) => c.deckType === deckType) : all;
  }

  async upsertCard(userUid: string, card: SrsCardRecord): Promise<SrsCardRecord> {
    if (!this.srs.has(userUid)) this.srs.set(userUid, new Map());
    this.srs.get(userUid)!.set(card.cardKey, card);
    return card;
  }

  async getOrCreateUser(
    uid: string,
    email: string,
    displayName: string | null = null,
  ): Promise<UserProfileRecord> {
    const existing = this.users.get(uid);
    if (existing) return existing;
    const created: UserProfileRecord = {
      uid,
      email,
      displayName,
      preferredMedium: 'en',
      showIastInHindi: false,
    };
    this.users.set(uid, created);
    return created;
  }

  async updatePreferences(
    uid: string,
    prefs: { preferredMedium?: MediumPref; showIastInHindi?: boolean },
  ): Promise<UserProfileRecord> {
    const existing = this.users.get(uid) ?? {
      uid,
      email: '',
      displayName: null,
      preferredMedium: 'en' as MediumPref,
      showIastInHindi: false,
    };
    const updated: UserProfileRecord = {
      ...existing,
      preferredMedium: prefs.preferredMedium ?? existing.preferredMedium,
      showIastInHindi: prefs.showIastInHindi ?? existing.showIastInHindi,
    };
    this.users.set(uid, updated);
    return updated;
  }
}

import { and, asc, eq, gt } from 'drizzle-orm';
import { db } from '../index.ts';
import { curriculumWeeks, dinacharyaLogs, srsCards, userWeekProgress, users } from '../schema.ts';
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

export class PostgresCurriculumRepository implements ICurriculumRepository {
  async listWeeks(): Promise<CurriculumWeek[]> {
    try {
      const rows = await db
        .select()
        .from(curriculumWeeks)
        .orderBy(asc(curriculumWeeks.weekNumber));
      return rows.map((r) => ({
        weekNumber: r.weekNumber,
        sopanaNumber: r.sopanaNumber as 1 | 2 | 3 | 4 | 5,
        sanskritTitle: r.sanskritTitle,
        iastTitle: r.iastTitle,
        titleEn: r.titleEn,
        titleHi: r.titleHi,
        summaryEn: r.summaryEn,
        summaryHi: r.summaryHi,
        pathasaraEn: r.pathasaraEn,
        pathasaraHi: r.pathasaraHi,
        keyTextSource: r.keyTextSource,
        sutraCount: r.sutraCount,
        prerequisiteWeeks: r.prerequisiteWeeks ?? [],
        paradigmTable: r.paradigmTable ?? [],
        drills: r.drills ?? [],
      }));
    } catch (error) {
      console.error('PostgresCurriculumRepository.listWeeks failed:', error);
      throw new Error('Failed to load curriculum weeks.', { cause: error });
    }
  }

  async getWeek(weekNumber: number): Promise<CurriculumWeek | null> {
    try {
      const rows = await db
        .select()
        .from(curriculumWeeks)
        .where(eq(curriculumWeeks.weekNumber, weekNumber))
        .limit(1);
      const r = rows[0];
      if (!r) return null;
      return {
        weekNumber: r.weekNumber,
        sopanaNumber: r.sopanaNumber as 1 | 2 | 3 | 4 | 5,
        sanskritTitle: r.sanskritTitle,
        iastTitle: r.iastTitle,
        titleEn: r.titleEn,
        titleHi: r.titleHi,
        summaryEn: r.summaryEn,
        summaryHi: r.summaryHi,
        pathasaraEn: r.pathasaraEn,
        pathasaraHi: r.pathasaraHi,
        keyTextSource: r.keyTextSource,
        sutraCount: r.sutraCount,
        prerequisiteWeeks: r.prerequisiteWeeks ?? [],
        paradigmTable: r.paradigmTable ?? [],
        drills: r.drills ?? [],
      };
    } catch (error) {
      console.error('PostgresCurriculumRepository.getWeek failed:', error);
      throw new Error('Failed to load curriculum week.', { cause: error });
    }
  }

  async seedWeeksIfEmpty(weeks: CurriculumWeek[]): Promise<number> {
    try {
      const existing = await db
        .select({ n: curriculumWeeks.weekNumber, drills: curriculumWeeks.drills })
        .from(curriculumWeeks);
      const expectedTotal = weeks.reduce((sum, w) => sum + w.drills.length, 0);
      const existingTotal = existing.reduce(
        (sum, r) => sum + (Array.isArray(r.drills) ? r.drills.length : 0),
        0,
      );
      if (existing.length >= weeks.length && existingTotal >= expectedTotal) {
        return existing.length;
      }

      for (const w of weeks) {
        await db
          .insert(curriculumWeeks)
          .values({
            weekNumber: w.weekNumber,
            sopanaNumber: w.sopanaNumber,
            sanskritTitle: w.sanskritTitle,
            iastTitle: w.iastTitle,
            titleEn: w.titleEn,
            titleHi: w.titleHi,
            summaryEn: w.summaryEn,
            summaryHi: w.summaryHi,
            pathasaraEn: w.pathasaraEn,
            pathasaraHi: w.pathasaraHi,
            keyTextSource: w.keyTextSource,
            sutraCount: w.sutraCount,
            prerequisiteWeeks: w.prerequisiteWeeks,
            paradigmTable: w.paradigmTable,
            drills: w.drills,
          })
          .onConflictDoUpdate({
            target: curriculumWeeks.weekNumber,
            set: {
              drills: w.drills,
              prerequisiteWeeks: w.prerequisiteWeeks,
            },
          });
      }
      return weeks.length;
    } catch (error) {
      console.error('PostgresCurriculumRepository.seedWeeksIfEmpty failed:', error);
      throw new Error('Failed to seed curriculum weeks.', { cause: error });
    }
  }
}

export class PostgresProgressRepository implements IProgressRepository {
  async getAllWeekProgress(userUid: string): Promise<WeekProgressRecord[]> {
    try {
      const rows = await db
        .select()
        .from(userWeekProgress)
        .where(eq(userWeekProgress.userUid, userUid))
        .orderBy(asc(userWeekProgress.weekNumber));
      return rows.map((r) => ({
        weekNumber: r.weekNumber,
        masteryPercent: r.masteryPercent,
        completedDrills: r.completedDrills ?? [],
        kanthasthaSealed: r.kanthasthaSealed,
        guidebookRead: r.guidebookRead,
        lastStudiedAt: r.lastStudiedAt.toISOString(),
      }));
    } catch (error) {
      console.error('PostgresProgressRepository.getAllWeekProgress failed:', error);
      throw new Error('Failed to retrieve week progress.', { cause: error });
    }
  }

  async upsertWeekProgress(
    userUid: string,
    record: WeekProgressRecord,
  ): Promise<WeekProgressRecord> {
    try {
      const now = new Date();
      const [row] = await db
        .insert(userWeekProgress)
        .values({
          userUid,
          weekNumber: record.weekNumber,
          masteryPercent: record.masteryPercent,
          completedDrills: record.completedDrills,
          kanthasthaSealed: record.kanthasthaSealed,
          guidebookRead: record.guidebookRead,
          lastStudiedAt: now,
        })
        .onConflictDoUpdate({
          target: [userWeekProgress.userUid, userWeekProgress.weekNumber],
          set: {
            masteryPercent: record.masteryPercent,
            completedDrills: record.completedDrills,
            kanthasthaSealed: record.kanthasthaSealed,
            guidebookRead: record.guidebookRead,
            lastStudiedAt: now,
          },
        })
        .returning();

      return {
        weekNumber: row.weekNumber,
        masteryPercent: row.masteryPercent,
        completedDrills: row.completedDrills ?? [],
        kanthasthaSealed: row.kanthasthaSealed,
        guidebookRead: row.guidebookRead,
        lastStudiedAt: row.lastStudiedAt.toISOString(),
      };
    } catch (error) {
      console.error('PostgresProgressRepository.upsertWeekProgress failed:', error);
      throw new Error('Failed to save week progress.', { cause: error });
    }
  }

  async resetWeekProgress(userUid: string, weekNumber: number): Promise<WeekProgressRecord> {
    try {
      const now = new Date();
      const [row] = await db
        .insert(userWeekProgress)
        .values({
          userUid,
          weekNumber,
          masteryPercent: 0,
          completedDrills: [],
          kanthasthaSealed: false,
          guidebookRead: true,
          lastStudiedAt: now,
        })
        .onConflictDoUpdate({
          target: [userWeekProgress.userUid, userWeekProgress.weekNumber],
          set: {
            masteryPercent: 0,
            completedDrills: [],
            kanthasthaSealed: false,
            guidebookRead: true,
            lastStudiedAt: now,
          },
        })
        .returning();

      return {
        weekNumber: row.weekNumber,
        masteryPercent: row.masteryPercent,
        completedDrills: row.completedDrills ?? [],
        kanthasthaSealed: row.kanthasthaSealed,
        guidebookRead: row.guidebookRead,
        lastStudiedAt: row.lastStudiedAt.toISOString(),
      };
    } catch (error) {
      console.error('PostgresProgressRepository.resetWeekProgress failed:', error);
      throw new Error('Failed to reset week progress.', { cause: error });
    }
  }

  async resetWeeksFrom(
    userUid: string,
    fromWeekNumber: number,
    cascade = true,
  ): Promise<WeekProgressRecord[]> {
    try {
      await this.resetWeekProgress(userUid, fromWeekNumber);
      if (cascade) {
        await db
          .delete(userWeekProgress)
          .where(
            and(
              eq(userWeekProgress.userUid, userUid),
              gt(userWeekProgress.weekNumber, fromWeekNumber),
            ),
          );
      }
      return await this.getAllWeekProgress(userUid);
    } catch (error) {
      console.error('PostgresProgressRepository.resetWeeksFrom failed:', error);
      throw new Error('Failed to cascade reset week progress.', { cause: error });
    }
  }

  async getDinacharya(userUid: string, dateIso: string): Promise<DinacharyaRecord> {
    try {
      const rows = await db
        .select()
        .from(dinacharyaLogs)
        .where(and(eq(dinacharyaLogs.userUid, userUid), eq(dinacharyaLogs.dateIso, dateIso)))
        .limit(1);
      const r = rows[0];
      if (!r) {
        return {
          dateIso,
          pratahParayanam: false,
          sambhashanaAbhyasa: false,
          vyakaranaShastram: false,
          pathanamAnvaya: false,
          lekhanam: false,
        };
      }
      return {
        dateIso: r.dateIso,
        pratahParayanam: r.pratahParayanam,
        sambhashanaAbhyasa: r.sambhashanaAbhyasa,
        vyakaranaShastram: r.vyakaranaShastram,
        pathanamAnvaya: r.pathanamAnvaya,
        lekhanam: r.lekhanam,
      };
    } catch (error) {
      console.error('PostgresProgressRepository.getDinacharya failed:', error);
      throw new Error('Failed to load daily Dinacharyā.', { cause: error });
    }
  }

  async upsertDinacharya(userUid: string, record: DinacharyaRecord): Promise<DinacharyaRecord> {
    try {
      const [row] = await db
        .insert(dinacharyaLogs)
        .values({
          userUid,
          dateIso: record.dateIso,
          pratahParayanam: record.pratahParayanam,
          sambhashanaAbhyasa: record.sambhashanaAbhyasa,
          vyakaranaShastram: record.vyakaranaShastram,
          pathanamAnvaya: record.pathanamAnvaya,
          lekhanam: record.lekhanam,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [dinacharyaLogs.userUid, dinacharyaLogs.dateIso],
          set: {
            pratahParayanam: record.pratahParayanam,
            sambhashanaAbhyasa: record.sambhashanaAbhyasa,
            vyakaranaShastram: record.vyakaranaShastram,
            pathanamAnvaya: record.pathanamAnvaya,
            lekhanam: record.lekhanam,
            updatedAt: new Date(),
          },
        })
        .returning();

      return {
        dateIso: row.dateIso,
        pratahParayanam: row.pratahParayanam,
        sambhashanaAbhyasa: row.sambhashanaAbhyasa,
        vyakaranaShastram: row.vyakaranaShastram,
        pathanamAnvaya: row.pathanamAnvaya,
        lekhanam: row.lekhanam,
      };
    } catch (error) {
      console.error('PostgresProgressRepository.upsertDinacharya failed:', error);
      throw new Error('Failed to save daily Dinacharyā.', { cause: error });
    }
  }
}

export class PostgresSRSRepository implements ISRSRepository {
  async listCards(userUid: string, deckType?: string): Promise<SrsCardRecord[]> {
    try {
      const condition = deckType
        ? and(eq(srsCards.userUid, userUid), eq(srsCards.deckType, deckType))
        : eq(srsCards.userUid, userUid);
      const rows = await db.select().from(srsCards).where(condition);
      return rows.map((r) => ({
        cardKey: r.cardKey,
        deckType: r.deckType as 'sutra' | 'amarakosha' | 'subhashita',
        stability: r.stability,
        difficulty: r.difficulty,
        reps: r.reps,
        lapses: r.lapses,
        intervalDays: r.intervalDays,
        lastRating: r.lastRating,
        dueAt: r.dueAt.toISOString(),
      }));
    } catch (error) {
      console.error('PostgresSRSRepository.listCards failed:', error);
      throw new Error('Failed to load FSRS cards.', { cause: error });
    }
  }

  async upsertCard(userUid: string, card: SrsCardRecord): Promise<SrsCardRecord> {
    try {
      const [row] = await db
        .insert(srsCards)
        .values({
          userUid,
          cardKey: card.cardKey,
          deckType: card.deckType,
          stability: card.stability,
          difficulty: card.difficulty,
          reps: card.reps,
          lapses: card.lapses,
          intervalDays: card.intervalDays,
          lastRating: card.lastRating,
          dueAt: new Date(card.dueAt),
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [srsCards.userUid, srsCards.cardKey],
          set: {
            stability: card.stability,
            difficulty: card.difficulty,
            reps: card.reps,
            lapses: card.lapses,
            intervalDays: card.intervalDays,
            lastRating: card.lastRating,
            dueAt: new Date(card.dueAt),
            updatedAt: new Date(),
          },
        })
        .returning();

      return {
        cardKey: row.cardKey,
        deckType: row.deckType as 'sutra' | 'amarakosha' | 'subhashita',
        stability: row.stability,
        difficulty: row.difficulty,
        reps: row.reps,
        lapses: row.lapses,
        intervalDays: row.intervalDays,
        lastRating: row.lastRating,
        dueAt: row.dueAt.toISOString(),
      };
    } catch (error) {
      console.error('PostgresSRSRepository.upsertCard failed:', error);
      throw new Error('Failed to save FSRS card state.', { cause: error });
    }
  }
}

export class PostgresAuthProvider implements IAuthProvider {
  async getOrCreateUser(
    uid: string,
    email: string,
    displayName: string | null = null,
  ): Promise<UserProfileRecord> {
    try {
      const [row] = await db
        .insert(users)
        .values({
          uid,
          email,
          displayName,
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email,
            displayName: displayName ?? undefined,
            updatedAt: new Date(),
          },
        })
        .returning();

      return {
        uid: row.uid,
        email: row.email,
        displayName: row.displayName,
        preferredMedium: (row.preferredMedium === 'hi' ? 'hi' : 'en') as MediumPref,
        showIastInHindi: row.showIastInHindi,
      };
    } catch (error) {
      console.error('PostgresAuthProvider.getOrCreateUser failed:', error);
      throw new Error('Failed to synchronize user account.', { cause: error });
    }
  }

  async updatePreferences(
    uid: string,
    prefs: { preferredMedium?: MediumPref; showIastInHindi?: boolean },
  ): Promise<UserProfileRecord> {
    try {
      const updateSet: Record<string, unknown> = { updatedAt: new Date() };
      if (prefs.preferredMedium !== undefined) {
        updateSet.preferredMedium = prefs.preferredMedium;
      }
      if (prefs.showIastInHindi !== undefined) {
        updateSet.showIastInHindi = prefs.showIastInHindi;
      }

      const [row] = await db
        .update(users)
        .set(updateSet)
        .where(eq(users.uid, uid))
        .returning();

      return {
        uid: row.uid,
        email: row.email,
        displayName: row.displayName,
        preferredMedium: (row.preferredMedium === 'hi' ? 'hi' : 'en') as MediumPref,
        showIastInHindi: row.showIastInHindi,
      };
    } catch (error) {
      console.error('PostgresAuthProvider.updatePreferences failed:', error);
      throw new Error('Failed to update user preferences.', { cause: error });
    }
  }
}

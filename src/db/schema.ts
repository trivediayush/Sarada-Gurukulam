import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  preferredMedium: text('preferred_medium').notNull().default('en'),
  showIastInHindi: boolean('show_iast_in_hindi').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const curriculumWeeks = pgTable('curriculum_weeks', {
  weekNumber: integer('week_number').primaryKey(),
  sopanaNumber: integer('sopana_number').notNull(),
  sanskritTitle: text('sanskrit_title').notNull(),
  iastTitle: text('iast_title').notNull(),
  titleEn: text('title_en').notNull(),
  titleHi: text('title_hi').notNull(),
  summaryEn: text('summary_en').notNull(),
  summaryHi: text('summary_hi').notNull(),
  pathasaraEn: text('pathasara_en').notNull(),
  pathasaraHi: text('pathasara_hi').notNull(),
  keyTextSource: text('key_text_source').notNull(),
  sutraCount: integer('sutra_count').notNull().default(4),
  prerequisiteWeeks: jsonb('prerequisite_weeks').$type<number[]>().notNull().default([]),
  paradigmTable: jsonb('paradigm_table')
    .$type<Array<{ labelSa: string; labelEn: string; labelHi: string; forms: string[] }>>()
    .notNull()
    .default([]),
  drills: jsonb('drills')
    .$type<
      Array<{
        id: string;
        kind: 'sandhi' | 'pratyahaara' | 'vibhakti' | 'sutra_cloze' | 'anvaya' | 'dictation' | 'kosa';
        limb?: 'mula_shuddhi' | 'padaccheda_sandhi' | 'prakriya_rupa' | 'anvaya_karaka' | 'artha_kosa';
        shalaka?: 1 | 2 | 3 | 4 | 5;
        promptSa: string;
        promptIast: string;
        promptEn: string;
        promptHi: string;
        expectedAnswer: string;
        acceptedAnswers: string[];
        sutraRef: string;
        tikaEn: string;
        tikaHi: string;
        anuvritti: string[];
        choices?: string[];
      }>
    >()
    .notNull()
    .default([]),
});

export const userWeekProgress = pgTable(
  'user_week_progress',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .references(() => users.uid, { onDelete: 'cascade' })
      .notNull(),
    weekNumber: integer('week_number').notNull(),
    masteryPercent: integer('mastery_percent').notNull().default(0),
    completedDrills: jsonb('completed_drills').$type<string[]>().notNull().default([]),
    kanthasthaSealed: boolean('kanthastha_sealed').notNull().default(false),
    guidebookRead: boolean('guidebook_read').notNull().default(false),
    lastStudiedAt: timestamp('last_studied_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_week_uid_week_idx').on(table.userUid, table.weekNumber)],
);

export const srsCards = pgTable(
  'srs_cards',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .references(() => users.uid, { onDelete: 'cascade' })
      .notNull(),
    cardKey: text('card_key').notNull(),
    deckType: text('deck_type').notNull(), // 'sutra' | 'amarakosha' | 'subhashita'
    stability: doublePrecision('stability').notNull().default(1.0),
    difficulty: doublePrecision('difficulty').notNull().default(5.0),
    reps: integer('reps').notNull().default(0),
    lapses: integer('lapses').notNull().default(0),
    intervalDays: integer('interval_days').notNull().default(1),
    lastRating: integer('last_rating').notNull().default(3),
    dueAt: timestamp('due_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('srs_cards_uid_key_idx').on(table.userUid, table.cardKey)],
);

export const dinacharyaLogs = pgTable(
  'dinacharya_logs',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .references(() => users.uid, { onDelete: 'cascade' })
      .notNull(),
    dateIso: text('date_iso').notNull(), // YYYY-MM-DD
    pratahParayanam: boolean('pratah_parayanam').notNull().default(false),
    sambhashanaAbhyasa: boolean('sambhashana_abhyasa').notNull().default(false),
    vyakaranaShastram: boolean('vyakarana_shastram').notNull().default(false),
    pathanamAnvaya: boolean('pathanam_anvaya').notNull().default(false),
    lekhanam: boolean('lekhanam').notNull().default(false),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('dinacharya_uid_date_idx').on(table.userUid, table.dateIso)],
);

export const usersRelations = relations(users, ({ many }) => ({
  weekProgress: many(userWeekProgress),
  srsCards: many(srsCards),
  dinacharyaLogs: many(dinacharyaLogs),
}));

export const userWeekProgressRelations = relations(userWeekProgress, ({ one }) => ({
  user: one(users, {
    fields: [userWeekProgress.userUid],
    references: [users.uid],
  }),
}));

export const srsCardsRelations = relations(srsCards, ({ one }) => ({
  user: one(users, {
    fields: [srsCards.userUid],
    references: [users.uid],
  }),
}));

export const dinacharyaLogsRelations = relations(dinacharyaLogs, ({ one }) => ({
  user: one(users, {
    fields: [dinacharyaLogs.userUid],
    references: [users.uid],
  }),
}));

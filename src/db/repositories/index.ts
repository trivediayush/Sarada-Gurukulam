import type {
  IAuthProvider,
  ICurriculumRepository,
  IProgressRepository,
  ISRSRepository,
} from './interfaces.ts';
import {
  PostgresAuthProvider,
  PostgresCurriculumRepository,
  PostgresProgressRepository,
  PostgresSRSRepository,
} from './postgres.ts';
import { LocalFallbackRepository } from './localFallback.ts';

export interface RepositoryContainer {
  curriculum: ICurriculumRepository;
  progress: IProgressRepository;
  srs: ISRSRepository;
  auth: IAuthProvider;
  adapterName: 'postgresql-drizzle' | 'local-fallback';
}

const hasCloudSqlConfig = Boolean(
  process.env.SQL_HOST && process.env.SQL_USER && process.env.SQL_DB_NAME,
);

const localFallback = new LocalFallbackRepository();

/**
 * Single-point repository wiring.
 * To swap PostgreSQL for MySQL, MongoDB, Supabase, or Firebase, replace the
 * adapter instantiation here without modifying any domain logic or UI.
 */
export const repositories: RepositoryContainer = hasCloudSqlConfig
  ? {
      curriculum: new PostgresCurriculumRepository(),
      progress: new PostgresProgressRepository(),
      srs: new PostgresSRSRepository(),
      auth: new PostgresAuthProvider(),
      adapterName: 'postgresql-drizzle',
    }
  : {
      curriculum: localFallback,
      progress: localFallback,
      srs: localFallback,
      auth: localFallback,
      adapterName: 'local-fallback',
    };

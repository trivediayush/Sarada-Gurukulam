import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { ENRICHED_CURRICULUM_52_WEEKS, TOTAL_EXAM_QUESTION_COUNT } from './src/data/exams/examBank512.ts';
import { repositories } from './src/db/repositories/index.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { applySandhi, splitSandhi } from './src/engine/vyakarana.ts';
import { computePratyahara } from './src/engine/shiksha.ts';
import { scanChandas } from './src/engine/kavyaAnalyzer.ts';
import { isWeekStrictlyUnlocked } from './src/engine/examEngine.ts';
import { ExamAccessError, examManager } from './src/engine/examVerification.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  let curriculumSeeded = false;

  // Public 52-week curriculum route (lazily seeds PostgreSQL on first demand; falls back cleanly to static 512-question corpus)
  app.get('/api/curriculum', async (_req, res) => {
    try {
      if (!curriculumSeeded) {
        await repositories.curriculum.seedWeeksIfEmpty(ENRICHED_CURRICULUM_52_WEEKS);
        curriculumSeeded = true;
      }
      const weeks = await repositories.curriculum.listWeeks();
      const dbTotal = weeks.reduce((sum, w) => sum + w.drills.length, 0);
      res.json({
        weeks: weeks.length === 52 && dbTotal >= TOTAL_EXAM_QUESTION_COUNT
          ? weeks
          : ENRICHED_CURRICULUM_52_WEEKS,
        totalQuestions: TOTAL_EXAM_QUESTION_COUNT,
      });
    } catch (error) {
      console.error('Curriculum query failed, serving static 512-question corpus:', error);
      res.json({
        weeks: ENRICHED_CURRICULUM_52_WEEKS,
        totalQuestions: TOTAL_EXAM_QUESTION_COUNT,
      });
    }
  });

  // Deterministic server-side Sanskrit computational endpoints
  app.post('/api/engine/sandhi', (req, res) => {
    const first = typeof req.body?.first === 'string' ? req.body.first : '';
    const second = typeof req.body?.second === 'string' ? req.body.second : '';
    res.json(applySandhi(first, second));
  });

  app.post('/api/engine/sandhi-split', (req, res) => {
    const word = typeof req.body?.word === 'string' ? req.body.word : '';
    res.json({ candidates: splitSandhi(word) });
  });

  app.post('/api/engine/pratyahara', (req, res) => {
    const input = typeof req.body?.input === 'string' ? req.body.input : '';
    res.json(computePratyahara(input));
  });

  app.post('/api/engine/chandas', (req, res) => {
    const verse = typeof req.body?.verse === 'string' ? req.body.verse : '';
    res.json(scanChandas(verse));
  });

  // Authenticated User Profile & Preferences (PostgreSQL via Repository)
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const profile = await repositories.auth.getOrCreateUser(uid, email, name);
      res.json({ profile });
    } catch (error) {
      console.error('GET /api/me error:', error);
      res.status(500).json({ error: 'Unable to load scholar profile.' });
    }
  });

  app.patch('/api/preferences', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      await repositories.auth.getOrCreateUser(uid, email, req.user!.name ?? null);
      const preferredMedium =
        req.body?.preferredMedium === 'hi' || req.body?.preferredMedium === 'en'
          ? req.body.preferredMedium
          : undefined;
      const showIastInHindi =
        typeof req.body?.showIastInHindi === 'boolean' ? req.body.showIastInHindi : undefined;
      const profile = await repositories.auth.updatePreferences(uid, {
        preferredMedium,
        showIastInHindi,
      });
      res.json({ profile });
    } catch (error) {
      console.error('PATCH /api/preferences error:', error);
      res.status(500).json({ error: 'Unable to save language medium preference.' });
    }
  });

  // Authenticated 52-Week Progress & Dinacharyā Routes
  app.get('/api/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const dateIso =
        typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
          ? req.query.date
          : new Date().toISOString().slice(0, 10);

      const [weeks, dinacharya, srsCards] = await Promise.all([
        repositories.progress.getAllWeekProgress(uid),
        repositories.progress.getDinacharya(uid, dateIso),
        repositories.srs.listCards(uid),
      ]);
      res.json({ weeks, dinacharya, srsCards });
    } catch (error) {
      console.error('GET /api/progress error:', error);
      res.status(500).json({ error: 'Unable to load study ledger.' });
    }
  });

  // Authoritative Server-Side Exam Session & Grading Endpoints
  app.post('/api/exams/week/:weekNumber/start', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const weekNumber = Number(req.params.weekNumber);
      const session = await examManager.startExam(
        uid,
        weekNumber,
        repositories.progress,
        ENRICHED_CURRICULUM_52_WEEKS,
      );
      res.json(session);
    } catch (error) {
      if (error instanceof ExamAccessError) {
        res.status(error.statusCode).json({ error: error.message, code: error.code });
        return;
      }
      console.error('POST /api/exams/week/start error:', error);
      res.status(500).json({ error: 'Unable to start authoritative examination.' });
    }
  });

  app.post('/api/exams/week/:weekNumber/answer', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const weekNumber = Number(req.params.weekNumber);
      const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
      const drillId = typeof req.body?.drillId === 'string' ? req.body.drillId : '';
      const candidate = typeof req.body?.candidate === 'string' ? req.body.candidate : '';

      const result = await examManager.submitAnswer(
        uid,
        weekNumber,
        sessionId,
        drillId,
        candidate,
        repositories.progress,
      );
      res.json(result);
    } catch (error) {
      if (error instanceof ExamAccessError) {
        res.status(error.statusCode).json({ error: error.message, code: error.code });
        return;
      }
      console.error('POST /api/exams/week/answer error:', error);
      res.status(500).json({ error: 'Unable to grade examination answer.' });
    }
  });

  app.put('/api/progress/week/:weekNumber', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const weekNumber = Number(req.params.weekNumber);
      if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 52) {
        res.status(400).json({ error: 'Invalid week number (must be 1..52).' });
        return;
      }

      const existingWeeks = await repositories.progress.getAllWeekProgress(uid);
      const progressMap: Record<number, { kanthasthaSealed: boolean; masteryPercent: number }> =
        {};
      for (const row of existingWeeks) {
        progressMap[row.weekNumber] = {
          kanthasthaSealed: row.kanthasthaSealed,
          masteryPercent: row.masteryPercent,
        };
      }

      if (weekNumber > 1 && !isWeekStrictlyUnlocked(weekNumber, progressMap)) {
        res.status(403).json({
          error: `Week ${weekNumber} is strictly locked until Week ${weekNumber - 1} is sealed at 100% Kaṇṭhastha.`,
          code: 'WEEK_LOCKED',
        });
        return;
      }

      const existingRow = existingWeeks.find((r) => r.weekNumber === weekNumber);
      const requestedMastery = Number(req.body?.masteryPercent);
      const requestedDrills = Array.isArray(req.body?.completedDrills)
        ? req.body.completedDrills
        : [];
      const requestedSealed = Boolean(req.body?.kanthasthaSealed);

      // Clients cannot directly claim mastery or seal a week via PUT; only server-graded exams can advance mastery.
      const claimsUnauthorizedMastery =
        (!existingRow?.kanthasthaSealed &&
          (requestedSealed ||
            (Number.isFinite(requestedMastery) && requestedMastery > (existingRow?.masteryPercent ?? 0)) ||
            requestedDrills.length > (existingRow?.completedDrills.length ?? 0)));

      if (claimsUnauthorizedMastery) {
        res.status(403).json({
          error:
            'Direct mastery claims are rejected. Complete the weekly examination via /api/exams/week/:weekNumber/start and /answer.',
          code: 'AUTHORITATIVE_EXAM_REQUIRED',
        });
        return;
      }

      const saved = await repositories.progress.upsertWeekProgress(uid, {
        weekNumber,
        masteryPercent: existingRow?.masteryPercent ?? 0,
        completedDrills: existingRow?.completedDrills ?? [],
        kanthasthaSealed: existingRow?.kanthasthaSealed ?? false,
        guidebookRead: Boolean(req.body?.guidebookRead) || Boolean(existingRow?.guidebookRead),
        lastStudiedAt: new Date().toISOString(),
      });
      res.json({ week: saved });
    } catch (error) {
      console.error('PUT /api/progress/week error:', error);
      res.status(500).json({ error: 'Unable to save week guidebook status.' });
    }
  });

  app.post('/api/progress/week/:weekNumber/reset', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const weekNumber = Number(req.params.weekNumber);
      if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 52) {
        res.status(400).json({ error: 'Invalid week number (must be 1..52).' });
        return;
      }

      const cascade = Boolean(req.body?.cascade);
      examManager.clearUserSessionsFromWeek(uid, weekNumber);

      if (cascade) {
        const weeks = await repositories.progress.resetWeeksFrom(uid, weekNumber, true);
        const resetWeek = weeks.find((w) => w.weekNumber === weekNumber) ?? {
          weekNumber,
          masteryPercent: 0,
          completedDrills: [],
          kanthasthaSealed: false,
          guidebookRead: true,
          lastStudiedAt: new Date().toISOString(),
        };
        res.json({ week: resetWeek, weeks, cascaded: true });
        return;
      }

      const resetRecord = await repositories.progress.resetWeekProgress(uid, weekNumber);
      res.json({ week: resetRecord, cascaded: false });
    } catch (error) {
      console.error('POST /api/progress/week/reset error:', error);
      res.status(500).json({ error: 'Unable to reset week progress.' });
    }
  });

  app.put('/api/dinacharya', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const dateIso =
        typeof req.body?.dateIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.dateIso)
          ? req.body.dateIso
          : new Date().toISOString().slice(0, 10);

      const saved = await repositories.progress.upsertDinacharya(uid, {
        dateIso,
        pratahParayanam: Boolean(req.body?.pratahParayanam),
        sambhashanaAbhyasa: Boolean(req.body?.sambhashanaAbhyasa),
        vyakaranaShastram: Boolean(req.body?.vyakaranaShastram),
        pathanamAnvaya: Boolean(req.body?.pathanamAnvaya),
        lekhanam: Boolean(req.body?.lekhanam),
      });
      res.json({ dinacharya: saved });
    } catch (error) {
      console.error('PUT /api/dinacharya error:', error);
      res.status(500).json({ error: 'Unable to update daily Dinacharyā.' });
    }
  });

  app.put('/api/srs', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const cardKey = typeof req.body?.cardKey === 'string' ? req.body.cardKey.trim() : '';
      const deckType =
        req.body?.deckType === 'sutra' ||
        req.body?.deckType === 'amarakosha' ||
        req.body?.deckType === 'subhashita'
          ? req.body.deckType
          : 'sutra';
      if (!cardKey || cardKey.length > 160) {
        res.status(400).json({ error: 'Valid cardKey is required.' });
        return;
      }

      const clampNum = (val: unknown, fallback: number, min: number, max: number) => {
        const n = Number(val);
        return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
      };
      const rawDueAt = typeof req.body?.dueAt === 'string' ? req.body.dueAt : '';
      const dueAt =
        rawDueAt && Number.isFinite(Date.parse(rawDueAt))
          ? new Date(rawDueAt).toISOString()
          : new Date().toISOString();

      const saved = await repositories.srs.upsertCard(uid, {
        cardKey,
        deckType,
        stability: clampNum(req.body?.stability, 1, 0.1, 36500),
        difficulty: clampNum(req.body?.difficulty, 5, 1, 10),
        reps: Math.round(clampNum(req.body?.reps, 0, 0, 100000)),
        lapses: Math.round(clampNum(req.body?.lapses, 0, 0, 100000)),
        intervalDays: Math.round(clampNum(req.body?.intervalDays, 1, 0, 36500)),
        lastRating: Math.round(clampNum(req.body?.lastRating, 3, 1, 4)),
        dueAt,
      });
      res.json({ card: saved });
    } catch (error) {
      console.error('PUT /api/srs error:', error);
      res.status(500).json({ error: 'Unable to save FSRS card state.' });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Śāradā Gurukulam server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

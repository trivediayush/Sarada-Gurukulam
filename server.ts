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

  app.put('/api/progress/week/:weekNumber', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      await repositories.auth.getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? null);
      const weekNumber = Number(req.params.weekNumber);
      if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 52) {
        res.status(400).json({ error: 'Invalid week number (must be 1..52).' });
        return;
      }

      const saved = await repositories.progress.upsertWeekProgress(uid, {
        weekNumber,
        masteryPercent: Math.max(0, Math.min(100, Number(req.body?.masteryPercent) || 0)),
        completedDrills: Array.isArray(req.body?.completedDrills)
          ? req.body.completedDrills.filter((x: unknown) => typeof x === 'string')
          : [],
        kanthasthaSealed: Boolean(req.body?.kanthasthaSealed),
        guidebookRead: Boolean(req.body?.guidebookRead),
        lastStudiedAt: new Date().toISOString(),
      });
      res.json({ week: saved });
    } catch (error) {
      console.error('PUT /api/progress/week error:', error);
      res.status(500).json({ error: 'Unable to save week mastery.' });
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

      const resetRecord = await repositories.progress.resetWeekProgress(uid, weekNumber);
      res.json({ week: resetRecord });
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
      if (!cardKey) {
        res.status(400).json({ error: 'cardKey is required.' });
        return;
      }

      const saved = await repositories.srs.upsertCard(uid, {
        cardKey,
        deckType,
        stability: Number(req.body?.stability) || 1,
        difficulty: Number(req.body?.difficulty) || 5,
        reps: Number(req.body?.reps) || 0,
        lapses: Number(req.body?.lapses) || 0,
        intervalDays: Number(req.body?.intervalDays) || 1,
        lastRating: Number(req.body?.lastRating) || 3,
        dueAt: typeof req.body?.dueAt === 'string' ? req.body.dueAt : new Date().toISOString(),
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

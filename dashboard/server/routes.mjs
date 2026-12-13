import fs from 'node:fs';
import path from 'node:path';
import { sendJson, readJsonBody } from './http.mjs';
import {
  atomicWrite,
  readStateFile,
  writeStateFile,
  validateState,
  generateWeakPointsMarkdown,
  checkMicroLabFiles,
} from './state.mjs';
import {
  syncWeakPointsToObsidian,
  exportWeeklyReviewToObsidian,
  fetchPublicGithubCi,
  pushProgressToGithub,
  applyUdemySync,
} from './integrations.mjs';
import { readAiCache, writeAiCache, makeCacheKey, buildLearnerContextBlock } from './ai-engine.mjs';
import {
  gradeFlashcardWithGeminiCli,
  generateQuizWithGeminiCli,
  reviewMicroLabWithGeminiCli,
  explainTopicWithGeminiCli,
  generateLessonWithGeminiCli,
  chatWithTutorGeminiCli,
} from './ai-prompts.mjs';

export function createApiRouter(ctx) {
  const {
    repoRoot,
    statePath,
    aiCachePath,
    weakPointsMdPath,
    obsidianWeakPointsDir,
    obsidianWeeklyReviewsDir,
    aiRunner,
    aiGrader,
  } = ctx;

  const getLearnerCtx = () => buildLearnerContextBlock(readStateFile(statePath));

  const routes = {
    'GET /api/health': async (_req, res) =>
      sendJson(res, 200, {
        ok: true,
        mode: 'repo-backed',
        stateFile: path.relative(repoRoot, statePath),
        timestamp: new Date().toISOString(),
      }),

    'GET /api/lab-files': async (_req, res) => {
      const state = readStateFile(statePath);
      return sendJson(res, 200, { ok: true, files: checkMicroLabFiles(state, repoRoot) });
    },

    'GET /api/github-ci': async (_req, res) => {
      const state = readStateFile(statePath);
      return sendJson(res, 200, await fetchPublicGithubCi(state));
    },

    'GET /api/state': async (req, res) => {
      if (!fs.existsSync(statePath)) {
        return sendJson(res, 404, { ok: false, error: 'State file not found.' });
      }
      const stat = fs.statSync(statePath);
      const etag = `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;
      if (req.headers['if-none-match'] === etag) {
        res.writeHead(304, { ETag: etag, 'Cache-Control': 'no-cache' });
        return res.end();
      }
      const raw = fs.readFileSync(statePath, 'utf-8');
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
        ETag: etag,
      });
      return res.end(raw);
    },

    'PUT /api/state': async (req, res) => {
      const parsed = await readJsonBody(req, res, { allowEmpty: false });
      if (!parsed) return;
      const validationError = validateState(parsed);
      if (validationError) {
        return sendJson(res, 400, { ok: false, error: validationError });
      }
      const savedAt = writeStateFile(statePath, parsed);
      return sendJson(res, 200, { ok: true, savedAt });
    },

    'POST /api/udemy-sync': async (req, res) => {
      const body = await readJsonBody(req, res, { allowEmpty: false });
      if (!body) return;
      const course = String(body.course || '').toLowerCase();
      if (!['aws', 'laravel', 'wordpress'].includes(course)) {
        return sendJson(res, 400, { ok: false, error: 'course must be "aws", "laravel", or "wordpress".' });
      }
      const state = readStateFile(statePath);
      const summary = applyUdemySync(state, body);
      const savedAt = writeStateFile(statePath, state);
      return sendJson(res, 200, { ok: true, summary, savedAt });
    },

    'POST /api/export-markdown': async (_req, res) => {
      const state = readStateFile(statePath);
      atomicWrite(weakPointsMdPath, generateWeakPointsMarkdown(state));
      return sendJson(res, 200, {
        ok: true,
        exportedFile: path.relative(repoRoot, weakPointsMdPath),
        exportedAt: new Date().toISOString(),
      });
    },

    'POST /api/export-weekly-review': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      try {
        const filePath = exportWeeklyReviewToObsidian(body, obsidianWeeklyReviewsDir);
        return sendJson(res, 200, {
          ok: true,
          file: path.basename(filePath),
          message: `Saved ${path.basename(filePath)} to Obsidian Weekly Reviews`,
        });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message || 'Weekly review export failed' });
      }
    },

    'POST /api/git-sync': async (_req, res) => {
      try {
        return sendJson(res, 200, await pushProgressToGithub(repoRoot));
      } catch (err) {
        return sendJson(res, 500, { ok: false, error: err.stderr?.trim() || err.message || 'Git push failed' });
      }
    },

    'POST /api/sync-obsidian': async (_req, res) => {
      const state = readStateFile(statePath);
      atomicWrite(weakPointsMdPath, generateWeakPointsMarkdown(state));
      try {
        const syncedCount = syncWeakPointsToObsidian(state, obsidianWeakPointsDir);
        return sendJson(res, 200, {
          ok: true,
          syncedCount,
          exportedFile: path.relative(repoRoot, weakPointsMdPath),
          syncedAt: new Date().toISOString(),
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message,
          exportedFile: path.relative(repoRoot, weakPointsMdPath),
        });
      }
    },

    'GET /api/study-room': async (_req, res) => {
      const cache = readAiCache(aiCachePath);
      const activeRoom = cache.activeRoomKey ? cache.lessons[cache.activeRoomKey] || null : null;
      return sendJson(res, 200, {
        ok: true,
        activeRoom,
        cachedLessonCount: Object.keys(cache.lessons).length,
        cachedExplainCount: Object.keys(cache.explains).length,
      });
    },

    'PUT /api/study-room': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      const cache = readAiCache(aiCachePath);
      if (body.activeRoomKey === null) {
        cache.activeRoomKey = null;
      } else if (typeof body.activeRoomKey === 'string' && cache.lessons[body.activeRoomKey]) {
        cache.activeRoomKey = body.activeRoomKey;
      }
      if (typeof body.lessonKey === 'string' && cache.lessons[body.lessonKey]) {
        const entry = cache.lessons[body.lessonKey];
        if (body.quizAnswers && typeof body.quizAnswers === 'object') entry.quizAnswers = body.quizAnswers;
        if (Number.isFinite(Number(body.hours)) && Number(body.hours) > 0) entry.hours = Number(body.hours);
        entry.updatedAt = new Date().toISOString();
      }
      writeAiCache(aiCachePath, cache);
      return sendJson(res, 200, { ok: true, activeRoomKey: cache.activeRoomKey });
    },

    'POST /api/ai-grade': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      const term = String(body.term || '').trim().slice(0, 200);
      const userAnswer = String(body.userAnswer || '').trim().slice(0, 1500);
      const meaning = String(body.meaning || '').trim().slice(0, 600);
      const analogy = String(body.analogy || '').trim().slice(0, 400);
      const phrase = String(body.phrase || '').trim().slice(0, 400);
      if (!term || !userAnswer) {
        return sendJson(res, 400, { ok: false, error: 'Type your answer first before checking with Gemini.' });
      }
      try {
        const result = aiGrader
          ? await aiGrader({ term, userAnswer, meaning, analogy, phrase }, repoRoot)
          : await gradeFlashcardWithGeminiCli(
              { term, userAnswer, meaning, analogy, phrase },
              repoRoot,
              aiRunner,
              getLearnerCtx()
            );
        return sendJson(res, 200, { ok: true, result });
      } catch (err) {
        return sendJson(res, 502, { ok: false, error: err.message || 'Gemini CLI could not grade right now.' });
      }
    },

    'POST /api/ai-quiz-generate': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      try {
        const state = readStateFile(statePath);
        const questions = await generateQuizWithGeminiCli(
          state,
          {
            track: String(body.track || 'all'),
            topic: typeof body.topic === 'string' ? body.topic : '',
            count: body.count ? Number(body.count) : 5,
          },
          repoRoot,
          aiRunner
        );
        state.quizzes = [...(state.quizzes || []), ...questions];
        if (body.markAwsQuizDone && state.awsTrack?.lastCompletedLecture) {
          state.awsTrack.lastCompletedLecture.quizDone = true;
        }
        const savedAt = writeStateFile(statePath, state);
        return sendJson(res, 200, {
          ok: true,
          added: questions.length,
          totalQuizzes: state.quizzes.length,
          questions,
          savedAt,
        });
      } catch (err) {
        return sendJson(res, 502, {
          ok: false,
          error: err.message || 'Could not generate quiz questions with Gemini CLI.',
        });
      }
    },

    'POST /api/ai-review-lab': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      const labId = String(body.labId || '').trim();
      const state = readStateFile(statePath);
      const lab = (state.microLabs || []).find((l) => l.id === labId);
      if (!lab) return sendJson(res, 404, { ok: false, error: 'Micro-lab not found.' });

      const exercisesRoot = path.resolve(repoRoot, 'exercises');
      const rel = String(lab.filePath || '').replace(/^\/+/, '');
      const resolved = path.resolve(repoRoot, rel);
      if (!resolved.startsWith(exercisesRoot + path.sep)) {
        return sendJson(res, 400, { ok: false, error: 'Lab file path must be inside exercises/.' });
      }
      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        return sendJson(res, 400, {
          ok: false,
          error: `File not created yet: ${lab.filePath}. Create it first, then click Review my code.`,
        });
      }
      try {
        const content = fs.readFileSync(resolved, 'utf-8');
        if (!content.trim()) {
          return sendJson(res, 400, { ok: false, error: `${lab.filePath} is empty.` });
        }
        const review = await reviewMicroLabWithGeminiCli(lab, content, repoRoot, aiRunner, buildLearnerContextBlock(state));
        return sendJson(res, 200, { ok: true, filePath: lab.filePath, review });
      } catch (err) {
        return sendJson(res, 502, { ok: false, error: err.message || 'Gemini CLI could not review this file.' });
      }
    },

    'POST /api/ai-lesson': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      const topic = String(body.topic || '').trim().slice(0, 220);
      if (!topic) return sendJson(res, 400, { ok: false, error: 'Topic is required.' });

      const track = String(body.track || '').trim().slice(0, 80);
      const context = String(body.context || '').trim().slice(0, 600);
      const mode = body.mode === 'lab' ? 'lab' : 'lesson';
      const model = String(body.model || 'auto').trim();
      const forceRefresh = Boolean(body.forceRefresh);
      const lessonKey = makeCacheKey(mode, track, topic);

      const cache = readAiCache(aiCachePath);
      if (!forceRefresh && cache.lessons[lessonKey]?.lesson) {
        cache.activeRoomKey = lessonKey;
        writeAiCache(aiCachePath, cache);
        const entry = cache.lessons[lessonKey];
        return sendJson(res, 200, {
          ok: true,
          cached: true,
          lessonKey,
          lesson: entry.lesson,
          quizAnswers: entry.quizAnswers || {},
          chat: entry.chat || [],
          hours: entry.hours || 1,
          model: entry.model || model,
        });
      }

      try {
        const lesson = await generateLessonWithGeminiCli(
          { topic, track, context, mode, model },
          repoRoot,
          aiRunner,
          getLearnerCtx()
        );
        const nowIso = new Date().toISOString();
        cache.lessons[lessonKey] = {
          lessonKey,
          topic,
          track,
          context,
          mode,
          model,
          phaseId: String(body.phaseId || ''),
          weekNum: body.weekNum ? Number(body.weekNum) : null,
          topicId: String(body.topicId || ''),
          aiSection: body.aiSection ? Number(body.aiSection) : null,
          aiItemId: String(body.aiItemId || ''),
          labId: String(body.labId || ''),
          hours: 1,
          lesson,
          quizAnswers: {},
          chat: [],
          savedAt: nowIso,
          updatedAt: nowIso,
        };
        cache.activeRoomKey = lessonKey;
        writeAiCache(aiCachePath, cache);
        return sendJson(res, 200, {
          ok: true,
          cached: false,
          lessonKey,
          lesson,
          quizAnswers: {},
          chat: [],
          hours: 1,
          model,
        });
      } catch (err) {
        return sendJson(res, 502, {
          ok: false,
          error: err.message || 'Gemini CLI could not build this lesson right now.',
        });
      }
    },

    'POST /api/ai-chat': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      const message = String(body.message || '').trim().slice(0, 1200);
      const topic = String(body.topic || 'General engineering').trim().slice(0, 220);
      if (!message) return sendJson(res, 400, { ok: false, error: 'Type a question first.' });

      try {
        const answer = await chatWithTutorGeminiCli(
          {
            topic,
            track: String(body.track || '').trim().slice(0, 80),
            lessonSummary: String(body.lessonSummary || '').trim().slice(0, 600),
            history: Array.isArray(body.history) ? body.history : [],
            message,
            model: String(body.model || 'flash').trim(),
          },
          repoRoot,
          aiRunner,
          getLearnerCtx()
        );
        if (typeof body.lessonKey === 'string' && body.lessonKey) {
          const cache = readAiCache(aiCachePath);
          if (cache.lessons[body.lessonKey]) {
            cache.lessons[body.lessonKey].chat = [
              ...(cache.lessons[body.lessonKey].chat || []),
              { role: 'user', text: message },
              { role: 'tutor', text: answer.reply, example: answer.example || '' },
            ];
            cache.lessons[body.lessonKey].updatedAt = new Date().toISOString();
            writeAiCache(aiCachePath, cache);
          }
        }
        return sendJson(res, 200, { ok: true, answer });
      } catch (err) {
        return sendJson(res, 502, { ok: false, error: err.message || 'Gemini CLI could not answer right now.' });
      }
    },

    'POST /api/ai-explain': async (req, res) => {
      const body = await readJsonBody(req, res);
      if (!body) return;
      const topic = String(body.topic || '').trim().slice(0, 220);
      if (!topic) return sendJson(res, 400, { ok: false, error: 'Topic is required.' });

      const mode = body.mode === 'simpler' ? 'simpler' : 'cheatsheet';
      const track = String(body.track || '').trim().slice(0, 80);
      const context = String(body.context || '').trim().slice(0, 600);
      const forceRefresh = Boolean(body.forceRefresh);
      const expKey = makeCacheKey(mode, track, topic);

      const cache = readAiCache(aiCachePath);
      if (!forceRefresh && cache.explains[expKey]?.result) {
        return sendJson(res, 200, { ok: true, cached: true, result: cache.explains[expKey].result });
      }
      try {
        const result = await explainTopicWithGeminiCli({ mode, topic, track, context }, repoRoot, aiRunner, getLearnerCtx());
        cache.explains[expKey] = { result, savedAt: new Date().toISOString() };
        writeAiCache(aiCachePath, cache);
        return sendJson(res, 200, { ok: true, cached: false, result });
      } catch (err) {
        return sendJson(res, 502, { ok: false, error: err.message || 'Gemini CLI could not generate explanation.' });
      }
    },
  };

  return async function handleApiRequest(req, res, pathname) {
    const key = `${req.method} ${pathname}`;
    const handler = routes[key];
    if (!handler) return false;
    await handler(req, res);
    return true;
  };
}

#!/usr/bin/env node
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setCorsHeaders, sendJson, serveStaticFile } from './server/http.mjs';
import { runGeminiCliJson } from './server/ai-engine.mjs';
import { createApiRouter } from './server/routes.mjs';

export { validateState, generateWeakPointsMarkdown, checkMicroLabFiles } from './server/state.mjs';
export { syncWeakPointsToObsidian, exportWeeklyReviewToObsidian } from './server/integrations.mjs';
export { buildClassicBundle } from './server/bundle.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_STATE_PATH = path.join(__dirname, 'data', 'learning-state.json');
const DEFAULT_AI_CACHE_PATH = path.join(__dirname, 'data', 'ai-cache.json');
const DEFAULT_WEAK_POINTS_MD = path.join(REPO_ROOT, 'tracker', 'WEAK_POINTS.md');
const DEFAULT_OBSIDIAN_WP_DIR =
  process.env.OBSIDIAN_WEAK_POINTS_DIR || path.join(os.homedir(), 'Documents', 'ObsidianVault', 'Programme', 'Weak Points');

export function createDashboardServer({
  staticDir = __dirname,
  repoRoot = REPO_ROOT,
  statePath = DEFAULT_STATE_PATH,
  aiCachePath = DEFAULT_AI_CACHE_PATH,
  weakPointsMdPath = DEFAULT_WEAK_POINTS_MD,
  obsidianWeakPointsDir = DEFAULT_OBSIDIAN_WP_DIR,
  obsidianWeeklyReviewsDir = path.resolve(obsidianWeakPointsDir, '..', 'Weekly Reviews'),
  aiRunner = runGeminiCliJson,
  aiGrader = null,
} = {}) {
  const handleApi = createApiRouter({
    repoRoot,
    statePath,
    aiCachePath,
    weakPointsMdPath,
    obsidianWeakPointsDir,
    obsidianWeeklyReviewsDir,
    aiRunner,
    aiGrader,
  });

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(url.pathname);
      setCorsHeaders(req, res);

      if (req.method === 'OPTIONS' && pathname.startsWith('/api/')) {
        res.writeHead(204);
        return res.end();
      }

      if (await handleApi(req, res, pathname)) return;

      return serveStaticFile(req, res, pathname, staticDir);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message || 'Internal server error' });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const port = Number(process.env.PORT || 4173);
  const server = createDashboardServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Engineering Learning Command Center running at http://localhost:${port}`);
    console.log(`Saving state to: ${DEFAULT_STATE_PATH}`);
  });
}

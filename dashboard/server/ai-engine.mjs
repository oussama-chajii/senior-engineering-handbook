import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { atomicWrite } from './state.mjs';

const ALLOWED_MODELS = new Set(['gemini-3-flash-preview', 'auto', 'flash']);

export function resolveGeminiBin() {
  const candidates = [
    process.env.GEMINI_CLI_BIN,
    path.join(path.dirname(process.execPath), 'gemini'),
    '/Users/oussama/.nvm/versions/node/v24.16.0/bin/gemini',
    '/opt/homebrew/bin/gemini',
    '/usr/local/bin/gemini',
  ].filter(Boolean);
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  return 'gemini';
}

export function extractJsonObject(text) {
  const cleaned = String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Gemini did not return valid JSON.');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function spawnCapture(bin, args, { cwd, env, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      cwd,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let finished = false;

    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      child.kill('SIGTERM');
      reject(new Error(`Gemini CLI timed out after ${Math.round(timeoutMs / 1000)}s. Try again.`));
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < 2 * 1024 * 1024) stdout += chunk.toString('utf-8');
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < 512 * 1024) stderr += chunk.toString('utf-8');
    });
    child.on('error', (err) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (code !== 0 && !stdout.trim()) {
        return reject(new Error(stderr.trim() || `Gemini CLI exited with code ${code}`));
      }
      resolve({ stdout, stderr });
    });
  });
}

export async function runGeminiCliJson(prompt, repoRoot, timeoutMs = 30000, modelPref = 'gemini-3-flash-preview') {
  const bin = resolveGeminiBin();
  const extraPaths = [
    path.dirname(process.execPath),
    '/Users/oussama/.nvm/versions/node/v24.16.0/bin',
    '/opt/homebrew/bin',
  ];
  const envPath = [...extraPaths, process.env.PATH || ''].filter(Boolean).join(':');
  const normalized = modelPref === 'flash' ? 'gemini-3-flash-preview' : modelPref;
  const chosenModel = ALLOWED_MODELS.has(normalized) ? normalized : 'gemini-3-flash-preview';

  async function invoke(modelFlag, limitMs) {
    const args = ['--skip-trust', '--approval-mode', 'plan', '-o', 'json'];
    if (modelFlag && modelFlag !== 'auto') {
      args.push('-m', modelFlag);
    }
    args.push('-p', prompt);
    const t0 = Date.now();
    const { stdout } = await spawnCapture(bin, args, {
      cwd: repoRoot,
      env: { ...process.env, PATH: envPath, NO_COLOR: '1' },
      timeoutMs: limitMs,
    });
    const envelope = extractJsonObject(stdout);
    if (envelope.error) {
      throw new Error(envelope.error.message || 'Gemini CLI returned an error.');
    }
    const parsed = extractJsonObject(envelope.response || '');
    const modelNames = Object.keys(envelope.stats?.models || {});
    const usedModel = modelNames[modelNames.length - 1] || modelFlag || 'auto';
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      parsed._meta = { model: usedModel, latencyMs: Date.now() - t0 };
    }
    return parsed;
  }

  try {
    return await invoke(chosenModel, timeoutMs);
  } catch (err) {
    if (chosenModel !== 'auto' && /not found|404|no longer available/i.test(err.message || '')) {
      return await invoke('auto', timeoutMs);
    }
    throw err;
  }
}

const MAX_CACHED_LESSONS = 60;
const MAX_CACHED_EXPLAINS = 120;
const aiCacheMemo = new Map();

function pruneCacheBucket(bucket, maxItems, preserveKey = null) {
  const keys = Object.keys(bucket || {});
  if (keys.length <= maxItems) return bucket;
  const sorted = keys.sort((a, b) => {
    const ta = String(bucket[a]?.updatedAt || bucket[a]?.savedAt || '');
    const tb = String(bucket[b]?.updatedAt || bucket[b]?.savedAt || '');
    return tb.localeCompare(ta);
  });
  const keep = new Set(sorted.slice(0, maxItems));
  if (preserveKey && bucket[preserveKey]) keep.add(preserveKey);
  const pruned = {};
  for (const k of keep) pruned[k] = bucket[k];
  return pruned;
}

export function readAiCache(cachePath) {
  try {
    if (!fs.existsSync(cachePath)) {
      return { lessons: {}, explains: {}, activeRoomKey: null };
    }
    const mtimeMs = fs.statSync(cachePath).mtimeMs;
    const hit = aiCacheMemo.get(cachePath);
    if (hit && hit.mtimeMs === mtimeMs) {
      return hit.data;
    }
    const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
    const data = {
      lessons: parsed?.lessons && typeof parsed.lessons === 'object' ? parsed.lessons : {},
      explains: parsed?.explains && typeof parsed.explains === 'object' ? parsed.explains : {},
      activeRoomKey: typeof parsed?.activeRoomKey === 'string' ? parsed.activeRoomKey : null,
    };
    aiCacheMemo.set(cachePath, { mtimeMs, data });
    return data;
  } catch {
    return { lessons: {}, explains: {}, activeRoomKey: null };
  }
}

export function writeAiCache(cachePath, cache) {
  const normalized = {
    lessons: pruneCacheBucket(cache.lessons, MAX_CACHED_LESSONS, cache.activeRoomKey),
    explains: pruneCacheBucket(cache.explains, MAX_CACHED_EXPLAINS),
    activeRoomKey: cache.activeRoomKey || null,
  };
  atomicWrite(cachePath, JSON.stringify(normalized, null, 2) + '\n');
  try {
    aiCacheMemo.set(cachePath, { mtimeMs: fs.statSync(cachePath).mtimeMs, data: normalized });
  } catch {
    aiCacheMemo.delete(cachePath);
  }
}

export function makeCacheKey(...parts) {
  return parts
    .map((p) => String(p || '').trim().toLowerCase().replace(/\s+/g, ' '))
    .join('::');
}

export function buildLearnerContextBlock(state) {
  if (!state) return '';
  let coreDone = 0;
  let coreTotal = 0;
  const recentCore = [];
  let activeTopic = '';
  for (const p of state.phases || []) {
    for (const w of p.weeks || []) {
      for (const t of w.topics || []) {
        if (!p.optional) {
          coreTotal++;
          if (t.status === 'done') {
            coreDone++;
            recentCore.push(`W${w.week}: ${t.title}`);
          }
        }
        if (t.isCurrent) activeTopic = `Phase ${p.number} Week ${w.week}: ${t.title}`;
      }
    }
  }
  let aiDone = 0;
  let aiTotal = 0;
  for (const sec of state.aiTrack?.sections || []) {
    for (const it of sec.items || []) {
      aiTotal++;
      if (it.status === 'done') aiDone++;
    }
  }
  const shakyWeak = (state.weakPoints || [])
    .filter((w) => Number(w.confidence || 1) <= 2)
    .slice(0, 4)
    .map((w) => w.topic);

  return [
    'LEARNER PROFILE & LIVE PROGRESSION (keep answers relevant to this):',
    `- Stack: PHP 8.2 / Symfony 7, TYPO3, Python/FastAPI, Qdrant/RAG, AWS SAA-C03. English level: B1 (use short, simple sentences).`,
    `- Core Roadmap: ${coreDone}/${coreTotal} done (${coreTotal ? Math.round((coreDone / coreTotal) * 100) : 0}%). Active: ${activeTopic || 'Phase 1'}.`,
    recentCore.length ? `- Recently learned: ${recentCore.slice(-4).join(' | ')}.` : '',
    `- AI Engineering: ${aiDone}/${aiTotal} verified (Section ${state.aiTrack?.currentSection || 9}).`,
    `- AWS SAA-C03: Lecture ${state.awsTrack?.currentLecture || 0}/${state.awsTrack?.totalLectures || 428} (${state.awsTrack?.percent || 0}%, Stage ${state.awsTrack?.currentStage || 3}, next: ${state.awsTrack?.nextLecture || ''}).`,
    shakyWeak.length ? `- Current weak points to reinforce: ${shakyWeak.join(' | ')}.` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

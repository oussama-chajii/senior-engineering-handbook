import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { atomicWrite } from './state.mjs';

const AGY_FAST_MODEL = 'gemini-4-hydrogen-low';
const AGY_DEEP_MODEL = 'gemini-4-carbon-medium';
const ALLOWED_AGY_MODELS = new Set([AGY_FAST_MODEL, AGY_DEEP_MODEL, 'gemini-4-carbon-low', 'gemini-4-neon-low']);

export function resolveAgyBin() {
  const candidates = [
    process.env.AGY_CLI_BIN,
    path.join(process.env.HOME || '', '.gemini', 'bin', 'agy'),
    '/Users/oussama/.gemini/bin/agy',
    '/opt/homebrew/bin/agy',
    '/usr/local/bin/agy',
  ].filter(Boolean);
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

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

function killProcessGroup(pid) {
  if (!pid) return;
  try {
    process.kill(-pid, 'SIGTERM');
  } catch {
    try {
      process.kill(pid, 'SIGTERM');
    } catch {
      // Already exited
    }
  }
  setTimeout(() => {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      // Already exited
    }
  }, 1500).unref();
}

function spawnCapture(bin, args, { cwd, env, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      cwd,
      env,
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let finished = false;

    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      killProcessGroup(child.pid);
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

export async function runGeminiCliJson(prompt, repoRoot, timeoutMs = 45000, modelPref = 'flash') {
  const agyBin = resolveAgyBin();
  const extraPaths = [
    path.join(process.env.HOME || '', '.gemini', 'bin'),
    path.dirname(process.execPath),
    '/Users/oussama/.nvm/versions/node/v24.16.0/bin',
    '/opt/homebrew/bin',
  ];
  const envPath = [...extraPaths, process.env.PATH || ''].filter(Boolean).join(':');
  const env = { ...process.env, PATH: envPath, NO_COLOR: '1' };

  // Prefer Antigravity CLI (`agy`) so all requests use the user's Antigravity subscription (no paid API key needed).
  if (agyBin) {
    const mapped =
      modelPref === 'flash' || modelPref === 'gemini-3-flash-preview'
        ? AGY_FAST_MODEL
        : modelPref === 'auto'
        ? AGY_DEEP_MODEL
        : modelPref;
    const chosenModel = ALLOWED_AGY_MODELS.has(mapped) ? mapped : AGY_FAST_MODEL;
    const timeoutSec = Math.max(15, Math.ceil(timeoutMs / 1000));

    async function invokeAgy(modelFlag) {
      const args = [
        '--output-format',
        'json',
        '--mode',
        'plan',
        '--model',
        modelFlag,
        '--print-timeout',
        `${timeoutSec}s`,
        `--print=${prompt}`,
      ];
      const t0 = Date.now();
      const { stdout } = await spawnCapture(agyBin, args, {
        cwd: repoRoot,
        env,
        timeoutMs: timeoutMs + 5000,
      });
      const envelope = extractJsonObject(stdout);
      if (envelope.status && envelope.status !== 'SUCCESS') {
        throw new Error(envelope.error || `Antigravity CLI failed (${envelope.status}).`);
      }
      const parsed = extractJsonObject(envelope.response || '');
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        parsed._meta = { model: modelFlag, provider: 'agy-subscription', latencyMs: Date.now() - t0 };
      }
      return parsed;
    }

    try {
      return await invokeAgy(chosenModel);
    } catch (err) {
      if (chosenModel !== AGY_FAST_MODEL) {
        return await invokeAgy(AGY_FAST_MODEL);
      }
      throw err;
    }
  }

  // Fallback to standalone Gemini CLI if `agy` is not installed on this machine
  const geminiBin = resolveGeminiBin();
  const args = ['--skip-trust', '--approval-mode', 'plan', '-o', 'json', '-m', 'gemini-3.5-flash-lite', '-p', prompt];
  const t0 = Date.now();
  const { stdout } = await spawnCapture(geminiBin, args, {
    cwd: repoRoot,
    env,
    timeoutMs,
  });
  const envelope = extractJsonObject(stdout);
  if (envelope.error) {
    throw new Error(envelope.error.message || 'Gemini CLI returned an error.');
  }
  const parsed = extractJsonObject(envelope.response || '');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    parsed._meta = { model: 'gemini-3.5-flash-lite', provider: 'gemini-cli', latencyMs: Date.now() - t0 };
  }
  return parsed;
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

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { atomicWrite } from './state.mjs';

const AGY_FAST_MODEL = 'gemini-4-hydrogen-low';
const AGY_DEEP_MODEL = 'gemini-4-carbon-medium';
const ALLOWED_AGY_MODELS = new Set([AGY_FAST_MODEL, AGY_DEEP_MODEL, 'gemini-4-carbon-low', 'gemini-4-neon-low']);

const CLAUDE_FAST_MODEL = 'haiku';
const CLAUDE_DEEP_MODEL = 'sonnet';
const ALLOWED_CLAUDE_MODELS = new Set([CLAUDE_FAST_MODEL, CLAUDE_DEEP_MODEL, 'opus']);
const CLAUDE_SYSTEM_PROMPT =
  "You are a Senior Backend, AI & AWS mentor. Always follow the user's exact JSON schema and easy B1 English rules. Return ONLY one valid JSON object with no markdown fences and no extra prose.";

export function resolveAgyBin() {
  const candidates = [
    process.env.AGY_CLI_BIN,
    path.join(process.env.HOME || '', '.gemini', 'bin', 'agy'),
    path.join(process.env.HOME || '', '.local', 'bin', 'agy'),
    '/Users/oussama/.gemini/bin/agy',
    '/opt/homebrew/bin/agy',
    '/usr/local/bin/agy',
  ].filter(Boolean);
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

export function resolveClaudeBin() {
  const candidates = [
    process.env.CLAUDE_CLI_BIN,
    path.join(process.env.HOME || '', '.local', 'bin', 'claude'),
    '/Users/oussama/.local/bin/claude',
    '/opt/homebrew/bin/claude',
    '/usr/local/bin/claude',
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

async function runAgyAdapter(agyBin, prompt, repoRoot, env, timeoutMs, modelPref) {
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
      const u = envelope.usage || {};
      parsed._meta = {
        model: modelFlag,
        provider: 'agy-subscription',
        latencyMs: Date.now() - t0,
        usage: {
          inputTokens: Number(u.input_tokens || 0),
          outputTokens: Number(u.output_tokens || 0),
          thinkingTokens: Number(u.thinking_tokens || 0),
          cacheReadTokens: Number(u.cache_read_tokens || 0),
          totalTokens: Number(u.total_tokens || Number(u.input_tokens || 0) + Number(u.output_tokens || 0)),
        },
      };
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

async function runClaudeAdapter(claudeBin, prompt, repoRoot, env, timeoutMs, modelPref) {
  const mapped =
    modelPref === 'flash' || modelPref === 'gemini-3-flash-preview'
      ? CLAUDE_FAST_MODEL
      : modelPref === 'auto'
      ? CLAUDE_DEEP_MODEL
      : modelPref;
  const chosenModel = ALLOWED_CLAUDE_MODELS.has(mapped) ? mapped : CLAUDE_FAST_MODEL;
  const effort = chosenModel === CLAUDE_DEEP_MODEL ? 'medium' : 'low';

  async function invokeClaude(modelFlag) {
    // Ultra-low-token mode: --safe-mode skips MCP/plugins/CLAUDE.md (~119k tokens saved per call!)
    // while still keeping OAuth Claude subscription login active.
    const args = [
      '-p',
      '--safe-mode',
      '--output-format',
      'json',
      '--no-session-persistence',
      '--disable-slash-commands',
      '--tools',
      '',
      '--system-prompt',
      CLAUDE_SYSTEM_PROMPT,
      '--model',
      modelFlag,
      '--effort',
      effort,
      prompt,
    ];
    const t0 = Date.now();
    const { stdout } = await spawnCapture(claudeBin, args, {
      cwd: repoRoot,
      env,
      timeoutMs,
    });
    const envelope = extractJsonObject(stdout);
    if (envelope.is_error) {
      throw new Error(envelope.result || 'Claude CLI returned an error.');
    }
    const parsed = extractJsonObject(envelope.result || '');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const u = envelope.usage || {};
      const modelKeys = Object.keys(envelope.modelUsage || {});
      const canonical =
        (modelKeys[0] && envelope.modelUsage[modelKeys[0]]?.canonicalModel) || modelKeys[0] || `claude-${modelFlag}`;
      const inputTokens = Number(u.input_tokens || 0) + Number(u.cache_creation_input_tokens || 0);
      const outputTokens = Number(u.output_tokens || 0);
      const thinkingTokens = Number(u.output_tokens_details?.thinking_tokens || 0);
      const cacheReadTokens = Number(u.cache_read_input_tokens || 0);
      parsed._meta = {
        model: canonical,
        provider: 'claude-subscription',
        latencyMs: Date.now() - t0,
        usage: {
          inputTokens,
          outputTokens,
          thinkingTokens,
          cacheReadTokens,
          totalTokens: inputTokens + outputTokens + cacheReadTokens,
        },
      };
    }
    return parsed;
  }

  try {
    return await invokeClaude(chosenModel);
  } catch (err) {
    if (chosenModel !== CLAUDE_FAST_MODEL) {
      return await invokeClaude(CLAUDE_FAST_MODEL);
    }
    throw err;
  }
}

export async function runGeminiCliJson(prompt, repoRoot, timeoutMs = 45000, modelPref = 'flash', providerPref = 'agy') {
  const agyBin = resolveAgyBin();
  const claudeBin = resolveClaudeBin();
  const extraPaths = [
    path.join(process.env.HOME || '', '.gemini', 'bin'),
    path.join(process.env.HOME || '', '.local', 'bin'),
    path.dirname(process.execPath),
    '/Users/oussama/.nvm/versions/node/v24.16.0/bin',
    '/opt/homebrew/bin',
  ];
  const envPath = [...extraPaths, process.env.PATH || ''].filter(Boolean).join(':');
  const env = { ...process.env, PATH: envPath, NO_COLOR: '1' };

  const preferClaude = providerPref === 'claude' && Boolean(claudeBin);
  if (preferClaude) {
    try {
      return await runClaudeAdapter(claudeBin, prompt, repoRoot, env, timeoutMs, modelPref);
    } catch (err) {
      if (agyBin) {
        return await runAgyAdapter(agyBin, prompt, repoRoot, env, timeoutMs, modelPref);
      }
      throw err;
    }
  }

  if (agyBin) {
    try {
      return await runAgyAdapter(agyBin, prompt, repoRoot, env, timeoutMs, modelPref);
    } catch (err) {
      if (claudeBin) {
        return await runClaudeAdapter(claudeBin, prompt, repoRoot, env, timeoutMs, modelPref);
      }
      throw err;
    }
  }

  if (claudeBin) {
    return await runClaudeAdapter(claudeBin, prompt, repoRoot, env, timeoutMs, modelPref);
  }

  // Fallback to standalone Gemini CLI if neither `agy` nor `claude` is installed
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
    const models = envelope.stats?.models || {};
    const firstModelStats = Object.values(models)[0]?.tokens || {};
    parsed._meta = {
      model: 'gemini-3.5-flash-lite',
      provider: 'gemini-cli',
      latencyMs: Date.now() - t0,
      usage: {
        inputTokens: Number(firstModelStats.input || firstModelStats.prompt || 0),
        outputTokens: Number(firstModelStats.candidates || 0),
        thinkingTokens: Number(firstModelStats.thoughts || 0),
        cacheReadTokens: Number(firstModelStats.cached || 0),
        totalTokens: Number(firstModelStats.total || 0),
      },
    };
  }
  return parsed;
}

let quotaMemo = { fetchedAt: 0, data: null };

export function parseAgyUsageOutput(text) {
  const clean = String(text || '').replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '');
  const rows = [];
  for (const rawLine of clean.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('Quota:') || line.includes('Fetching usage')) continue;

    // Non-TTY output from `agy usage` is clean TSV: Group\tWindow\t98%\t2026-12-20T00:41:50Z
    if (rawLine.includes('\t')) {
      const parts = rawLine.split('\t').map((p) => p.trim());
      const pctMatch = (parts[2] || '').match(/(\d+)%/);
      if (parts[0] && parts[1] && pctMatch) {
        rows.push({
          group: parts[0],
          window: parts[1],
          remainingPercent: Math.max(0, Math.min(100, Number(pctMatch[1]))),
          resetsAt: parts[3] || '',
        });
        continue;
      }
    }

    // Fallback for space-aligned TTY output
    const match = line.match(/^(.+?)\s{2,}(.+?)\s+(\d+)%(?:\s+(.*))?$/);
    if (match) {
      rows.push({
        group: match[1].trim(),
        window: match[2].trim(),
        remainingPercent: Math.max(0, Math.min(100, Number(match[3]))),
        resetsAt: (match[4] || '').trim(),
      });
    }
  }
  return rows;
}

export async function fetchAgyQuota(repoRoot, { force = false } = {}) {
  const now = Date.now();
  if (!force && quotaMemo.data && now - quotaMemo.fetchedAt < 60_000) {
    return quotaMemo.data;
  }
  const agyBin = resolveAgyBin();
  if (!agyBin) {
    return { available: false, provider: 'none', rows: [], error: 'Antigravity CLI (agy) not found.' };
  }
  const extraPaths = [
    path.join(process.env.HOME || '', '.gemini', 'bin'),
    path.dirname(process.execPath),
    '/opt/homebrew/bin',
  ];
  const env = { ...process.env, PATH: [...extraPaths, process.env.PATH || ''].filter(Boolean).join(':'), NO_COLOR: '1' };
  try {
    const { stdout, stderr } = await spawnCapture(agyBin, ['usage'], {
      cwd: repoRoot,
      env,
      timeoutMs: 12000,
    });
    const rows = parseAgyUsageOutput(`${stdout}\n${stderr}`);
    const data = {
      available: true,
      provider: 'agy-subscription',
      checkedAt: new Date().toISOString(),
      rows,
      error: rows.length === 0 ? 'No quota lines returned by agy usage.' : null,
    };
    quotaMemo = { fetchedAt: now, data };
    return data;
  } catch (err) {
    return {
      available: false,
      provider: 'agy-subscription',
      checkedAt: new Date().toISOString(),
      rows: [],
      error: err.message || 'Could not fetch agy usage.',
    };
  }
}

const MAX_CACHED_LESSONS = 60;
const MAX_CACHED_EXPLAINS = 120;
const MAX_USAGE_LOG = 500;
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
      return { lessons: {}, explains: {}, activeRoomKey: null, usageLog: [], settings: { provider: 'agy' } };
    }
    const mtimeMs = fs.statSync(cachePath).mtimeMs;
    const hit = aiCacheMemo.get(cachePath);
    if (hit && hit.mtimeMs === mtimeMs) {
      return hit.data;
    }
    const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
    const savedProvider = parsed?.settings?.provider === 'claude' ? 'claude' : 'agy';
    const data = {
      lessons: parsed?.lessons && typeof parsed.lessons === 'object' ? parsed.lessons : {},
      explains: parsed?.explains && typeof parsed.explains === 'object' ? parsed.explains : {},
      activeRoomKey: typeof parsed?.activeRoomKey === 'string' ? parsed.activeRoomKey : null,
      usageLog: Array.isArray(parsed?.usageLog) ? parsed.usageLog : [],
      settings: { provider: savedProvider },
    };
    aiCacheMemo.set(cachePath, { mtimeMs, data });
    return data;
  } catch {
    return { lessons: {}, explains: {}, activeRoomKey: null, usageLog: [], settings: { provider: 'agy' } };
  }
}

export function writeAiCache(cachePath, cache) {
  const provider = cache.settings?.provider === 'claude' ? 'claude' : 'agy';
  const normalized = {
    lessons: pruneCacheBucket(cache.lessons, MAX_CACHED_LESSONS, cache.activeRoomKey),
    explains: pruneCacheBucket(cache.explains, MAX_CACHED_EXPLAINS),
    activeRoomKey: cache.activeRoomKey || null,
    usageLog: Array.isArray(cache.usageLog) ? cache.usageLog.slice(-MAX_USAGE_LOG) : [],
    settings: { provider },
  };
  atomicWrite(cachePath, JSON.stringify(normalized, null, 2) + '\n');
  try {
    aiCacheMemo.set(cachePath, { mtimeMs: fs.statSync(cachePath).mtimeMs, data: normalized });
  } catch {
    aiCacheMemo.delete(cachePath);
  }
}

export function getAiSettings(cachePath) {
  const cache = readAiCache(cachePath);
  const agyAvailable = Boolean(resolveAgyBin());
  const claudeAvailable = Boolean(resolveClaudeBin());
  const provider = cache.settings?.provider === 'claude' ? 'claude' : 'agy';
  return {
    provider,
    agyAvailable,
    claudeAvailable,
    models: {
      agy: { fast: AGY_FAST_MODEL, deep: AGY_DEEP_MODEL },
      claude: { fast: CLAUDE_FAST_MODEL, deep: CLAUDE_DEEP_MODEL },
    },
  };
}

export function setAiProvider(cachePath, provider) {
  const clean = provider === 'claude' ? 'claude' : 'agy';
  const cache = readAiCache(cachePath);
  cache.settings = { ...(cache.settings || {}), provider: clean };
  writeAiCache(cachePath, cache);
  return getAiSettings(cachePath);
}

export function recordAiUsage(
  cachePath,
  { feature, topic, track = '', cached = false, model = '', provider = 'agy-subscription', latencyMs = 0, usage = null }
) {
  const cache = readAiCache(cachePath);
  const u = usage || {};
  const inputTokens = cached ? 0 : Number(u.inputTokens || 0);
  const outputTokens = cached ? 0 : Number(u.outputTokens || 0);
  const thinkingTokens = cached ? 0 : Number(u.thinkingTokens || 0);
  const cacheReadTokens = cached ? 0 : Number(u.cacheReadTokens || 0);
  const totalTokens = cached ? 0 : Number(u.totalTokens || inputTokens + outputTokens);

  cache.usageLog = [
    ...(cache.usageLog || []),
    {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      feature: String(feature || 'AI Call').slice(0, 60),
      topic: String(topic || '').slice(0, 120),
      track: String(track || '').slice(0, 80),
      model: String(model || (cached ? 'disk-cache' : 'unknown')).slice(0, 80),
      provider: String(provider || 'agy-subscription').slice(0, 40),
      cached: Boolean(cached),
      latencyMs: Math.max(0, Math.round(Number(latencyMs || 0))),
      inputTokens,
      outputTokens,
      thinkingTokens,
      cacheReadTokens,
      totalTokens,
    },
  ];
  writeAiCache(cachePath, cache);
}

export function clearAiUsage(cachePath) {
  const cache = readAiCache(cachePath);
  cache.usageLog = [];
  writeAiCache(cachePath, cache);
}

export function getAiUsageSummary(cachePath) {
  const cache = readAiCache(cachePath);
  const log = cache.usageLog || [];
  const todayIso = new Date().toISOString().slice(0, 10);
  const weekCutoff = Date.now() - 7 * 86400 * 1000;

  let totalTokens = 0;
  let todayTokens = 0;
  let weekTokens = 0;
  let inputTokens = 0;
  let outputTokens = 0;
  let thinkingTokens = 0;
  let cacheReadTokens = 0;
  let liveCalls = 0;
  let cacheHits = 0;
  let latencySum = 0;
  let latencyCount = 0;

  const byModelMap = new Map();
  const byFeatureMap = new Map();

  for (const row of log) {
    const t = Number(row.totalTokens || 0);
    if (row.cached) {
      cacheHits++;
    } else {
      liveCalls++;
      totalTokens += t;
      inputTokens += Number(row.inputTokens || 0);
      outputTokens += Number(row.outputTokens || 0);
      thinkingTokens += Number(row.thinkingTokens || 0);
      cacheReadTokens += Number(row.cacheReadTokens || 0);
      if (String(row.timestamp || '').startsWith(todayIso)) todayTokens += t;
      if (Date.parse(row.timestamp || '') >= weekCutoff) weekTokens += t;
      if (row.latencyMs > 0) {
        latencySum += row.latencyMs;
        latencyCount++;
      }

      const mKey = row.model || 'unknown';
      const mStat = byModelMap.get(mKey) || { model: mKey, calls: 0, totalTokens: 0, inputTokens: 0, outputTokens: 0, thinkingTokens: 0 };
      mStat.calls++;
      mStat.totalTokens += t;
      mStat.inputTokens += Number(row.inputTokens || 0);
      mStat.outputTokens += Number(row.outputTokens || 0);
      mStat.thinkingTokens += Number(row.thinkingTokens || 0);
      byModelMap.set(mKey, mStat);
    }

    const fKey = row.feature || 'AI Call';
    const fStat = byFeatureMap.get(fKey) || { feature: fKey, liveCalls: 0, cacheHits: 0, totalTokens: 0 };
    if (row.cached) fStat.cacheHits++;
    else {
      fStat.liveCalls++;
      fStat.totalTokens += t;
    }
    byFeatureMap.set(fKey, fStat);
  }

  const avgTokensPerLiveCall = liveCalls > 0 ? Math.round(totalTokens / liveCalls) : 25000;
  const estimatedSavedTokens = cacheHits * avgTokensPerLiveCall;

  const settings = getAiSettings(cachePath);
  const byProviderMap = new Map();
  for (const row of log) {
    if (row.cached) continue;
    const pKey = row.provider || 'agy-subscription';
    const label =
      pKey === 'claude-subscription'
        ? 'Claude CLI'
        : pKey === 'agy-subscription'
        ? 'Antigravity (Gemini)'
        : pKey;
    const pStat = byProviderMap.get(pKey) || { provider: pKey, label, calls: 0, totalTokens: 0 };
    pStat.calls++;
    pStat.totalTokens += Number(row.totalTokens || 0);
    byProviderMap.set(pKey, pStat);
  }

  return {
    totalTokens,
    todayTokens,
    weekTokens,
    inputTokens,
    outputTokens,
    thinkingTokens,
    cacheReadTokens,
    liveCalls,
    cacheHits,
    estimatedSavedTokens,
    avgLatencyMs: latencyCount > 0 ? Math.round(latencySum / latencyCount) : 0,
    cachedLessonsCount: Object.keys(cache.lessons || {}).length,
    cachedExplainsCount: Object.keys(cache.explains || {}).length,
    activeModels: settings.provider === 'claude' ? settings.models.claude : settings.models.agy,
    byProvider: [...byProviderMap.values()].sort((a, b) => b.totalTokens - a.totalTokens),
    byModel: [...byModelMap.values()].sort((a, b) => b.totalTokens - a.totalTokens),
    byFeature: [...byFeatureMap.values()].sort((a, b) => b.totalTokens - a.totalTokens || b.cacheHits - a.cacheHits),
    recent: [...log].reverse().slice(0, 50),
  };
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

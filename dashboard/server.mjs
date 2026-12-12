#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_STATE_PATH = path.join(__dirname, 'data', 'learning-state.json');
const DEFAULT_WEAK_POINTS_MD = path.join(REPO_ROOT, 'tracker', 'WEAK_POINTS.md');
const DEFAULT_OBSIDIAN_WP_DIR =
  process.env.OBSIDIAN_WEAK_POINTS_DIR || '/Users/oussama/Documents/ObsidianVault/Programme/Weak Points';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const MAX_BODY_BYTES = 5 * 1024 * 1024;

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || '';
  if (
    origin.startsWith('moz-extension://') ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:')
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

export function validateState(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Root payload must be a JSON object.';
  }
  const required = ['meta', 'phases', 'aiTrack', 'awsTrack', 'dynamicsPhase9', 'weakPoints'];
  for (const key of required) {
    if (!(key in data)) {
      return `Missing required top-level key: "${key}"`;
    }
  }
  if (!Array.isArray(data.phases) || !Array.isArray(data.weakPoints)) {
    return '"phases" and "weakPoints" must be arrays.';
  }
  return null;
}

export function generateWeakPointsMarkdown(state) {
  const today = new Date().toISOString().slice(0, 10);
  const weakPoints = state.weakPoints || [];
  const due = weakPoints
    .filter((w) => w.confidence < 3 && (!w.nextReview || w.nextReview <= today))
    .sort((a, b) => (a.nextReview || '').localeCompare(b.nextReview || ''));

  const buildGaps = [];
  for (const sec of state.aiTrack?.sections || []) {
    for (const item of sec.items || []) {
      if (item.status === 'built_gap') {
        buildGaps.push({ section: sec.title, title: item.title, metricProof: item.metricProof || '—' });
      }
    }
  }
  for (const phase of state.phases || []) {
    for (const week of phase.weeks || []) {
      for (const topic of week.topics || []) {
        if (topic.status === 'built_gap') {
          buildGaps.push({ section: `Week ${week.week} — ${week.title}`, title: topic.title, metricProof: '—' });
        }
      }
    }
  }

  const backendDone = (state.dynamicsPhase9?.backendPrereqs || []).filter((p) => p.done).length;
  const backendTotal = (state.dynamicsPhase9?.backendPrereqs || []).length;
  const awsDone = (state.dynamicsPhase9?.awsPrereqs || []).filter((p) => p.done).length;
  const awsTotal = (state.dynamicsPhase9?.awsPrereqs || []).length;

  const lines = [
    '# 🎯 Weak Points, Spaced Review & Build Gap Tracker',
    '',
    `**Back to:** [README.md](../README.md) · [PROGRESS_TRACKER.md](PROGRESS_TRACKER.md) · [PORTFOLIO_TRACKER.md](PORTFOLIO_TRACKER.md)  `,
    `**Generated from:** \`dashboard/data/learning-state.json\` on \`${today}\`  `,
    `**Phase 9 Unlock Readiness:** Backend \`${backendDone}/${backendTotal}\` · AWS \`${awsDone}/${awsTotal}\` (\`${backendDone + awsDone}/${backendTotal + awsTotal}\` total)`,
    '',
    '---',
    '',
    `## 🔥 Due for Spaced Review (${due.length})`,
    '',
  ];

  if (due.length === 0) {
    lines.push('_No weak points currently due for review._', '');
  } else {
    lines.push('| Topic | Track | Confidence | Next Review | Exact Gap | 1-Line Rule |');
    lines.push('| :--- | :--- | :---: | :---: | :--- | :--- |');
    for (const w of due) {
      lines.push(
        `| ${w.topic} | ${w.track} | ${w.confidence}/3 | ${w.nextReview || 'Today'} | ${w.gap || '—'} | ${w.rule || '—'} |`
      );
    }
    lines.push('');
  }

  lines.push(`## 🔨 Build Gap Queue — Concept Learned, Not Built/Measured Yet (${buildGaps.length})`, '');
  if (buildGaps.length === 0) {
    lines.push('_No build gaps open._', '');
  } else {
    lines.push('| Area | Concept | Measured Proof |');
    lines.push('| :--- | :--- | :--- |');
    for (const g of buildGaps) {
      lines.push(`| ${g.section} | ${g.title} | ${g.metricProof} |`);
    }
    lines.push('');
  }

  lines.push(`## 📋 All Tracked Weak Points (${weakPoints.length})`, '');
  if (weakPoints.length === 0) {
    lines.push('_No weak points logged yet._', '');
  } else {
    lines.push('| Topic | Track | Status | Confidence | Reviews | Next Review | 1-Line Rule |');
    lines.push('| :--- | :--- | :---: | :---: | :---: | :---: | :--- |');
    for (const w of weakPoints) {
      const label = w.confidence >= 3 ? '🟢 Solid' : w.confidence === 2 ? '🟡 Explainable' : '🔴 Shaky';
      lines.push(
        `| ${w.topic} | ${w.track} | ${label} | ${w.confidence}/3 | ${w.reviewCount || 0} | ${w.nextReview || '—'} | ${w.rule || '—'} |`
      );
    }
    lines.push('');
  }

  const sessions = (state.studySessions || []).slice(-10).reverse();
  lines.push('## ⏱️ Recent Logged Study Sessions', '');
  if (sessions.length === 0) {
    lines.push('_No sessions logged yet._', '');
  } else {
    lines.push('| Date | Track | Hours | Topic | Notes |');
    lines.push('| :---: | :--- | :---: | :--- | :--- |');
    for (const s of sessions) {
      lines.push(`| ${s.date} | ${s.track} | ${s.hours}h | ${s.topic} | ${s.notes || '—'} |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function atomicWrite(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function sanitizeObsidianFilename(title) {
  return String(title || 'Untitled Weak Point')
    .replace(/[\/\\:*?"<>|]/g, '-')
    .replace(/\.\./g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function yamlEscape(val) {
  return JSON.stringify(String(val ?? ''));
}

export function syncWeakPointsToObsidian(state, targetDir) {
  const resolvedDir = path.resolve(targetDir);
  if (!fs.existsSync(resolvedDir)) {
    throw new Error(`Obsidian Weak Points directory not found: ${resolvedDir}`);
  }
  const today = new Date().toISOString().slice(0, 10);
  let syncedCount = 0;

  for (const w of state.weakPoints || []) {
    const filename = `${sanitizeObsidianFilename(w.topic)}.md`;
    const filePath = path.resolve(resolvedDir, filename);
    if (!filePath.startsWith(resolvedDir + path.sep)) continue;

    const note = [
      '---',
      `title: ${yamlEscape(w.topic)}`,
      `track: ${yamlEscape(w.track || 'Core Roadmap')}`,
      `status: ${yamlEscape(w.status || 'weak-point')}`,
      `confidence: ${Number(w.confidence || 1)}`,
      `next_review: ${w.nextReview || today}`,
      `rule: ${yamlEscape(w.rule || '')}`,
      `updated: ${today}`,
      'tags: [programme, weak-point]',
      '---',
      '',
      '← [[Learning Dashboard|Learning Dashboard]] · [[Programme Tracker.base|Tracker Base]]',
      '',
      '## Exact Gap',
      w.gap || 'Logged from Learning OS dashboard.',
      '',
      '## 1-Line Rule',
      `> ${w.rule || ''}`,
      '',
    ].join('\n');

    atomicWrite(filePath, note);
    syncedCount++;
  }
  return syncedCount;
}

export function checkMicroLabFiles(state, repoRoot = REPO_ROOT) {
  const exercisesRoot = path.resolve(repoRoot, 'exercises');
  const files = {};
  for (const lab of state.microLabs || []) {
    const rel = String(lab.filePath || '').replace(/^\/+/, '');
    const resolved = path.resolve(repoRoot, rel);
    if (!resolved.startsWith(exercisesRoot + path.sep)) {
      files[lab.id] = { exists: false, sizeBytes: 0, updatedAt: null };
      continue;
    }
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      const st = fs.statSync(resolved);
      files[lab.id] = { exists: true, sizeBytes: st.size, updatedAt: st.mtime.toISOString() };
    } else {
      files[lab.id] = { exists: false, sizeBytes: 0, updatedAt: null };
    }
  }
  return files;
}

async function fetchPublicGithubCi(state) {
  const repos = {};
  const pins = (state.portfolio?.pins || []).filter((p) => p.url && p.url.includes('github.com/'));

  await Promise.all(
    pins.map(async (pin) => {
      const match = pin.url.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
      if (!match) return;
      const [, owner, repo] = match;
      const headers = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'learning-os-dashboard',
      };
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 6000);
        const [runsRes, repoRes] = await Promise.all([
          fetch(`https://api.github.com/repos/${owner}/${repo}/actions/runs?per_page=1`, { headers, signal: ctrl.signal }),
          fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers, signal: ctrl.signal }),
        ]);
        clearTimeout(timer);

        const runsJson = runsRes.ok ? await runsRes.json() : null;
        const repoJson = repoRes.ok ? await repoRes.json() : null;
        const latest = runsJson?.workflow_runs?.[0] || null;

        repos[pin.name] = {
          fullName: `${owner}/${repo}`,
          status: latest?.status || 'none',
          conclusion: latest?.conclusion || (latest ? 'in_progress' : 'none'),
          runUrl: latest?.html_url || pin.url,
          pushedAt: repoJson?.pushed_at ? repoJson.pushed_at.slice(0, 10) : null,
          error: !runsRes.ok ? `HTTP ${runsRes.status}` : null,
        };
      } catch (err) {
        repos[pin.name] = {
          fullName: `${owner}/${repo}`,
          status: 'error',
          conclusion: 'error',
          runUrl: pin.url,
          pushedAt: null,
          error: err.name === 'AbortError' ? 'Timeout' : 'Offline',
        };
      }
    })
  );

  return { ok: true, checkedAt: new Date().toISOString(), repos };
}

async function pushProgressToGithub(repoRoot) {
  const dataPaths = ['dashboard/data/learning-state.json', 'tracker/WEAK_POINTS.md'];
  const { stdout: statusOut } = await execFileAsync('git', ['status', '--porcelain', '--', ...dataPaths], {
    cwd: repoRoot,
  });
  const changedFiles = statusOut
    .split('\n')
    .map((line) => line.slice(3).trim())
    .filter(Boolean);

  if (changedFiles.length === 0) {
    // Still push if local branch is ahead of origin/main
    const { stdout: aheadOut } = await execFileAsync(
      'git',
      ['rev-list', '--count', 'origin/main..HEAD'],
      { cwd: repoRoot }
    ).catch(() => ({ stdout: '0' }));
    const aheadCount = Number(aheadOut.trim() || 0);
    if (aheadCount === 0) {
      return { ok: true, pushed: false, message: 'Already synced with GitHub' };
    }
    await execFileAsync(
      'git',
      ['-c', 'credential.helper=', '-c', 'credential.helper=!/opt/homebrew/bin/gh auth git-credential', 'push', 'origin', 'main'],
      { cwd: repoRoot, timeout: 25000 }
    );
    return { ok: true, pushed: true, message: `Pushed ${aheadCount} pending commit(s) to GitHub` };
  }

  await execFileAsync('git', ['add', '--', ...changedFiles], { cwd: repoRoot });
  const today = new Date().toISOString().slice(0, 10);
  await execFileAsync('git', ['commit', '-m', `chore(data): sync learning progress (${today})`], {
    cwd: repoRoot,
  });
  const { stdout: hashOut } = await execFileAsync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: repoRoot,
  });
  const commit = hashOut.trim();
  await execFileAsync(
    'git',
    ['-c', 'credential.helper=', '-c', 'credential.helper=!/opt/homebrew/bin/gh auth git-credential', 'push', 'origin', 'main'],
    { cwd: repoRoot, timeout: 25000 }
  );
  return { ok: true, pushed: true, commit, files: changedFiles, message: `Pushed progress to GitHub (${commit})` };
}

export function createDashboardServer({
  staticDir = __dirname,
  repoRoot = REPO_ROOT,
  statePath = DEFAULT_STATE_PATH,
  weakPointsMdPath = DEFAULT_WEAK_POINTS_MD,
  obsidianWeakPointsDir = DEFAULT_OBSIDIAN_WP_DIR,
} = {}) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(url.pathname);
      setCorsHeaders(req, res);

      if (req.method === 'OPTIONS' && pathname.startsWith('/api/')) {
        res.writeHead(204);
        return res.end();
      }

      // API routes
      if (pathname === '/api/health' && req.method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          mode: 'repo-backed',
          stateFile: path.relative(REPO_ROOT, statePath),
          timestamp: new Date().toISOString(),
        });
      }

      if (pathname === '/api/lab-files' && req.method === 'GET') {
        const raw = fs.readFileSync(statePath, 'utf-8');
        const state = JSON.parse(raw);
        return sendJson(res, 200, {
          ok: true,
          files: checkMicroLabFiles(state, repoRoot),
        });
      }

      if (pathname === '/api/github-ci' && req.method === 'GET') {
        const raw = fs.readFileSync(statePath, 'utf-8');
        const state = JSON.parse(raw);
        const result = await fetchPublicGithubCi(state);
        return sendJson(res, 200, result);
      }

      if (pathname === '/api/udemy-sync' && req.method === 'POST') {
        const rawBody = await readRequestBody(req);
        let body;
        try {
          body = JSON.parse(rawBody);
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body.' });
        }

        const course = String(body.course || '').toLowerCase();
        if (!['aws', 'laravel', 'wordpress'].includes(course)) {
          return sendJson(res, 400, { ok: false, error: 'course must be "aws", "laravel", or "wordpress".' });
        }

        const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
        const today = new Date().toISOString().slice(0, 10);
        const safeUrl =
          typeof body.resumeUrl === 'string' && body.resumeUrl.startsWith('https://www.udemy.com/')
            ? body.resumeUrl
            : null;

        let summary = '';
        if (course === 'aws') {
          const isAuto = Boolean(body.auto) && !body.manual;
          const totalNum = Number(body.totalLectures);
          if (Number.isFinite(totalNum) && totalNum > 0 && (!isAuto || totalNum >= 100)) {
            state.awsTrack.totalLectures = Math.round(totalNum);
          }

          const hasCurrent = body.currentLecture !== undefined && body.currentLecture !== null && body.currentLecture !== '';
          const lecNum = Number(body.currentLecture);
          const deltaNum = Number(body.delta);
          const delta = Number.isFinite(deltaNum) && deltaNum !== 0
            ? Math.round(deltaNum)
            : body.justCompleted
              ? 1
              : 0;

          if (hasCurrent && Number.isFinite(lecNum) && lecNum >= 0) {
            const clamped = Math.min(state.awsTrack.totalLectures, Math.round(lecNum));
            state.awsTrack.currentLecture = clamped;
            state.awsTrack.percent = Math.round((state.awsTrack.currentLecture / state.awsTrack.totalLectures) * 100);
          } else if (delta !== 0) {
            state.awsTrack.currentLecture = Math.max(
              0,
              Math.min(state.awsTrack.totalLectures, Number(state.awsTrack.currentLecture || 0) + delta)
            );
            state.awsTrack.percent = Math.round((state.awsTrack.currentLecture / state.awsTrack.totalLectures) * 100);
          } else if (body.percent !== undefined && body.percent !== null && Number.isFinite(Number(body.percent))) {
            state.awsTrack.percent = Math.max(0, Math.min(100, Math.round(Number(body.percent))));
          }

          if (typeof body.nextLecture === 'string' && body.nextLecture.trim()) {
            state.awsTrack.nextLecture = body.nextLecture.trim();
          }
          if (safeUrl) {
            state.awsTrack.resumeUrl = safeUrl;
          }

          // Auto-sync Stage 2 <-> Stage 3 boundary (Lecture 49+ = Placement Groups / ENI / EBS / EFS)
          if (state.awsTrack.currentLecture >= 49 && Number(state.awsTrack.currentStage || 0) < 3) {
            state.awsTrack.currentStage = 3;
            for (const st of state.awsTrack.stages || []) {
              if (st.stage <= 2) st.status = 'done';
              if (st.stage === 3 && st.status === 'todo') st.status = 'in_progress';
            }
          } else if (state.awsTrack.currentLecture < 49 && Number(state.awsTrack.currentStage || 0) === 3) {
            state.awsTrack.currentStage = 2;
            for (const st of state.awsTrack.stages || []) {
              if (st.stage === 2) st.status = 'in_progress';
              if (st.stage === 3) st.status = 'todo';
            }
          }

          summary = `AWS SAA -> ${state.awsTrack.percent}% (${state.awsTrack.currentLecture}/${state.awsTrack.totalLectures})`;
        } else {
          const track = state.secondaryTracks[course];
          if (Number.isFinite(Number(body.percent))) {
            track.percent = Math.max(0, Math.min(100, Math.round(Number(body.percent))));
          }
          if (typeof body.nextLecture === 'string' && body.nextLecture.trim()) {
            track.nextStep = body.nextLecture.trim();
          }
          if (safeUrl) track.resumeUrl = safeUrl;
          summary = `${course} -> ${track.percent}%`;
        }

        const logHours = Number(body.logHours || 0);
        const durationMinutes = Number(body.durationMinutes || 0);
        const trackLabel = course === 'aws' ? 'AWS SAA' : course === 'laravel' ? 'Laravel' : 'WordPress';
        const topicLabel =
          typeof body.nextLecture === 'string' && body.nextLecture.trim()
            ? body.nextLecture.trim()
            : `Udemy ${course.toUpperCase()} progress (${summary})`;

        if (Number.isFinite(logHours) && logHours > 0 && logHours <= 12) {
          state.studySessions = state.studySessions || [];
          state.studySessions.push({
            id: `ss-udemy-${Date.now()}`,
            date: today,
            track: trackLabel,
            hours: logHours,
            topic: topicLabel,
            notes: 'Synced from Firefox Udemy extension.',
          });
        } else if (Number.isFinite(durationMinutes) && durationMinutes !== 0 && Math.abs(durationMinutes) <= 240) {
          state.studySessions = state.studySessions || [];
          const dailyId = `ss-udemy-auto-${course}-${today}`;
          const deltaHours = durationMinutes / 60;
          const existingIdx = state.studySessions.findIndex((s) => s.id === dailyId);

          if (existingIdx >= 0) {
            const nextHours = Math.round((Number(state.studySessions[existingIdx].hours || 0) + deltaHours) * 100) / 100;
            if (nextHours <= 0.01) {
              state.studySessions.splice(existingIdx, 1);
            } else {
              state.studySessions[existingIdx].hours = nextHours;
              state.studySessions[existingIdx].topic = `Udemy ${trackLabel} · ${topicLabel}`;
            }
          } else if (deltaHours > 0) {
            const initHours = Math.max(0.05, Math.round(deltaHours * 100) / 100);
            state.studySessions.push({
              id: dailyId,
              date: today,
              track: trackLabel,
              hours: initHours,
              topic: `Udemy ${trackLabel} · ${topicLabel}`,
              notes: 'Auto-logged lecture duration from Firefox Udemy extension.',
            });
          }
        }

        const savedAt = new Date().toISOString();
        state.meta = { ...(state.meta || {}), lastUpdated: savedAt };
        atomicWrite(statePath, JSON.stringify(state, null, 2) + '\n');
        return sendJson(res, 200, { ok: true, summary, savedAt });
      }

      if (pathname === '/api/state' && req.method === 'GET') {
        if (!fs.existsSync(statePath)) {
          return sendJson(res, 404, { ok: false, error: 'State file not found.' });
        }
        const raw = fs.readFileSync(statePath, 'utf-8');
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        return res.end(raw);
      }

      if (pathname === '/api/state' && req.method === 'PUT') {
        let rawBody;
        try {
          rawBody = await readRequestBody(req);
        } catch (err) {
          if (err.message === 'PAYLOAD_TOO_LARGE') {
            return sendJson(res, 413, { ok: false, error: 'Payload exceeds 5 MB limit.' });
          }
          throw err;
        }

        let parsed;
        try {
          parsed = JSON.parse(rawBody);
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body.' });
        }

        const validationError = validateState(parsed);
        if (validationError) {
          return sendJson(res, 400, { ok: false, error: validationError });
        }

        const savedAt = new Date().toISOString();
        parsed.meta = { ...(parsed.meta || {}), lastUpdated: savedAt };
        atomicWrite(statePath, JSON.stringify(parsed, null, 2) + '\n');
        return sendJson(res, 200, { ok: true, savedAt });
      }

      if (pathname === '/api/export-markdown' && req.method === 'POST') {
        const raw = fs.readFileSync(statePath, 'utf-8');
        const state = JSON.parse(raw);
        const md = generateWeakPointsMarkdown(state);
        atomicWrite(weakPointsMdPath, md);
        return sendJson(res, 200, {
          ok: true,
          exportedFile: path.relative(REPO_ROOT, weakPointsMdPath),
          exportedAt: new Date().toISOString(),
        });
      }

      if (pathname === '/api/git-sync' && req.method === 'POST') {
        try {
          const result = await pushProgressToGithub(repoRoot);
          return sendJson(res, 200, result);
        } catch (err) {
          return sendJson(res, 500, {
            ok: false,
            error: err.stderr?.trim() || err.message || 'Git push failed',
          });
        }
      }

      if (pathname === '/api/sync-obsidian' && req.method === 'POST') {
        const raw = fs.readFileSync(statePath, 'utf-8');
        const state = JSON.parse(raw);
        const md = generateWeakPointsMarkdown(state);
        atomicWrite(weakPointsMdPath, md);
        try {
          const syncedCount = syncWeakPointsToObsidian(state, obsidianWeakPointsDir);
          return sendJson(res, 200, {
            ok: true,
            syncedCount,
            exportedFile: path.relative(REPO_ROOT, weakPointsMdPath),
            syncedAt: new Date().toISOString(),
          });
        } catch (err) {
          return sendJson(res, 400, {
            ok: false,
            error: err.message,
            exportedFile: path.relative(REPO_ROOT, weakPointsMdPath),
          });
        }
      }

      // Static file serving
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
      }

      const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const resolved = path.resolve(staticDir, relPath);
      if (!resolved.startsWith(staticDir + path.sep) && resolved !== staticDir) {
        res.writeHead(403);
        return res.end('Forbidden');
      }

      if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
        res.writeHead(404);
        return res.end('Not Found');
      }

      const ext = path.extname(resolved).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(resolved).pipe(res);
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

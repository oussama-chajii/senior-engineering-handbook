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

export function exportWeeklyReviewToObsidian(summary, targetDir) {
  const resolvedDir = path.resolve(targetDir);
  fs.mkdirSync(resolvedDir, { recursive: true });
  const weekOf = String(summary.weekOf || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, '') || new Date().toISOString().slice(0, 10);
  const filePath = path.resolve(resolvedDir, `Week-${weekOf}.md`);
  if (!filePath.startsWith(resolvedDir + path.sep)) {
    throw new Error('Invalid weekly review path.');
  }

  const radarLines = (summary.skillRadar || [])
    .map((ax) => `- **${ax.label}:** ${ax.value}% (${ax.detail})`)
    .join('\n');

  const md = [
    '---',
    `title: ${yamlEscape(`Weekly Review — ${weekOf}`)}`,
    `week_of: ${weekOf}`,
    `hours_this_week: ${Number(summary.hoursThisWeek || 0)}`,
    `senior_readiness: ${Number(summary.seniorReadiness || 0)}`,
    'tags: [programme, weekly-review]',
    '---',
    '',
    '← [[Learning Dashboard|Learning Dashboard]] · [[Programme Tracker.base|Tracker Base]]',
    '',
    `# Weekly Wins — Week of ${weekOf}`,
    '',
    `- **Study hours:** ${Number(summary.hoursThisWeek || 0)}h (last week: ${Number(summary.hoursLastWeek || 0)}h)`,
    `- **Core topics finished this week:** ${Number(summary.topicsDoneThisWeek || 0)}`,
    `- **AWS SAA progress:** ${summary.awsProgress || '—'}`,
    `- **Flashcards mastered (14d+):** ${Number(summary.vocabMastered || 0)} / ${Number(summary.vocabTotal || 0)}`,
    `- **Senior readiness score:** ${Number(summary.seniorReadiness || 0)}%`,
    '',
    '## 5-Axis Skill Radar',
    radarLines || '- No radar data yet.',
    '',
    '## Next Study Block',
    `> ${summary.nextAction || 'Follow Next in Rotation in Learning OS.'}`,
    '',
  ].join('\n');

  atomicWrite(filePath, md);
  return filePath;
}

function resolveGeminiBin() {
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

function extractJsonObject(text) {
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

async function runGeminiCliJson(prompt, repoRoot, timeoutMs = 45000) {
  const bin = resolveGeminiBin();
  const extraPaths = [
    path.dirname(process.execPath),
    '/Users/oussama/.nvm/versions/node/v24.16.0/bin',
    '/opt/homebrew/bin',
  ];
  const envPath = [...extraPaths, process.env.PATH || ''].filter(Boolean).join(':');

  const { stdout } = await execFileAsync(
    bin,
    ['--skip-trust', '--approval-mode', 'plan', '-o', 'json', '-p', prompt],
    {
      cwd: repoRoot,
      env: { ...process.env, PATH: envPath, NO_COLOR: '1' },
      timeout: timeoutMs,
      maxBuffer: 2 * 1024 * 1024,
    }
  );

  const envelope = extractJsonObject(stdout);
  if (envelope.error) {
    throw new Error(envelope.error.message || 'Gemini CLI returned an error.');
  }
  return extractJsonObject(envelope.response || '');
}

async function gradeFlashcardWithGeminiCli({ term, userAnswer, meaning, analogy, phrase }, repoRoot, aiRunner = runGeminiCliJson) {
  const prompt = [
    'You are a friendly Senior Backend & AI Engineer mentor.',
    'Use very easy B1 English (short, simple sentences).',
    'Grade the student flashcard answer against the official meaning. The student may write in English or German.',
    `Term: ${term}`,
    `Official meaning: ${meaning}`,
    analogy ? `Analogy: ${analogy}` : '',
    phrase ? `Reference meeting phrase: ${phrase}` : '',
    `Student answer: ${userAnswer}`,
    'Return ONLY a single valid JSON object (no markdown, no extra text) with these exact keys:',
    '{"verdict":"Correct"|"Almost"|"Needs work","right":"1 short sentence on what is right","missing":"1 short sentence on what is missing or say Nothing important missing.","interviewSentence":"1 simple, natural English sentence they can say in a work meeting","suggestedGrade":"hard"|"good"|"easy"}',
  ]
    .filter(Boolean)
    .join('\n');

  const graded = await aiRunner(prompt, repoRoot);
  const allowedVerdicts = ['Correct', 'Almost', 'Needs work'];
  const allowedGrades = ['hard', 'good', 'easy'];
  return {
    verdict: allowedVerdicts.includes(graded.verdict) ? graded.verdict : 'Almost',
    right: String(graded.right || 'Good attempt.').slice(0, 320),
    missing: String(graded.missing || 'Compare with the plain meaning below.').slice(0, 320),
    interviewSentence: String(graded.interviewSentence || phrase || '').slice(0, 320),
    suggestedGrade: allowedGrades.includes(graded.suggestedGrade) ? graded.suggestedGrade : 'good',
  };
}

async function generateQuizWithGeminiCli(state, trackFilter, repoRoot, aiRunner = runGeminiCliJson) {
  const weakTopics = (state.weakPoints || [])
    .filter((w) => w.confidence <= 2)
    .slice(0, 6)
    .map((w) => `${w.topic} (${w.track}): ${w.gap}`);

  const recentCore = [];
  for (const p of state.phases || []) {
    for (const w of p.weeks || []) {
      for (const t of w.topics || []) {
        if (t.status === 'done') recentCore.push(`Week ${w.week}: ${t.title}`);
      }
    }
  }
  const existingTitles = (state.quizzes || []).slice(-12).map((q) => q.question.slice(0, 80));
  const targetTrack = ['Core Roadmap', 'AI Engineering', 'AWS SAA'].includes(trackFilter)
    ? trackFilter
    : 'Mix of Core Roadmap, AI Engineering, and AWS SAA';

  const prompt = [
    'You are a Senior Backend, AI & AWS mentor writing practical multiple-choice quiz questions.',
    'Use very easy B1 English (short, clear sentences).',
    `Focus track: ${targetTrack}`,
    weakTopics.length ? `Student weak points to target: ${weakTopics.join(' | ')}` : '',
    recentCore.length ? `Recently completed Core topics: ${recentCore.slice(-6).join(', ')}` : '',
    `Current AWS lecture: ${state.awsTrack?.nextLecture || 'EC2 / ENI / Placement Groups'}`,
    existingTitles.length ? `Do NOT repeat these recent questions: ${existingTitles.join(' ; ')}` : '',
    'Generate EXACTLY 5 brand-new multiple-choice questions.',
    'Return ONLY a single valid JSON object (no markdown) with this exact shape:',
    '{"questions":[{"track":"Core Roadmap"|"AI Engineering"|"AWS SAA","difficulty":"Intermediate"|"Senior","topic":"Short topic name","question":"Clear question in easy English","codeSnippet":"optional short code or empty string","options":["Option A","Option B","Option C","Option D"],"correctIndex":0,"explanation":"2 short sentences explaining why in easy English","rule":"1 short memorable rule"}]}',
  ]
    .filter(Boolean)
    .join('\n');

  const raw = await aiRunner(prompt, repoRoot, 55000);
  const list = Array.isArray(raw?.questions) ? raw.questions : [];
  const allowedTracks = ['Core Roadmap', 'AI Engineering', 'AWS SAA'];
  const stamp = Date.now();
  const normalized = [];

  for (let i = 0; i < list.length && normalized.length < 5; i++) {
    const item = list[i];
    if (!item || typeof item.question !== 'string' || !Array.isArray(item.options) || item.options.length < 4) {
      continue;
    }
    const correctIndex = Math.max(0, Math.min(3, Math.round(Number(item.correctIndex || 0))));
    const track = allowedTracks.includes(item.track)
      ? item.track
      : allowedTracks.includes(trackFilter)
      ? trackFilter
      : 'Core Roadmap';
    normalized.push({
      id: `q-ai-${stamp}-${i + 1}`,
      track,
      difficulty: item.difficulty === 'Senior' ? 'Senior' : 'Intermediate',
      topic: String(item.topic || track).slice(0, 90),
      question: String(item.question).trim().slice(0, 420),
      codeSnippet: typeof item.codeSnippet === 'string' && item.codeSnippet.trim() ? item.codeSnippet.slice(0, 600) : '',
      options: item.options.slice(0, 4).map((o) => String(o || '').trim().slice(0, 220)),
      correctIndex,
      explanation: String(item.explanation || 'Review the rule below.').trim().slice(0, 420),
      rule: String(item.rule || item.topic || 'Keep the core rule in mind.').trim().slice(0, 240),
    });
  }

  if (normalized.length === 0) {
    throw new Error('Gemini did not return valid quiz questions. Try again.');
  }
  return normalized;
}

async function reviewMicroLabWithGeminiCli(lab, fileContent, repoRoot, aiRunner = runGeminiCliJson) {
  const criteriaText = (lab.criteria || []).map((c, i) => `${i + 1}. ${c.text}`).join('\n');
  const prompt = [
    'You are a kind, direct Senior Engineer doing a short PR code review on a student exercise.',
    'Use very easy B1 English (short, clear sentences).',
    `Lab title: ${lab.title} (${lab.track})`,
    `Lab goal: ${lab.goal}`,
    `File path: ${lab.filePath}`,
    `Acceptance criteria:\n${criteriaText}`,
    'Student code:',
    '```',
    fileContent.slice(0, 14000),
    '```',
    'Return ONLY a single valid JSON object (no markdown) with these exact keys:',
    '{"verdict":"Pass"|"Needs polish"|"Has bugs","good":"1-2 short sentences on what is done well","issue":"1-2 short sentences on the biggest bug, missing check, or edge case (or say No critical bugs found.)","refactor":"1 concrete Senior improvement they can apply next","criteriaSummary":"Short summary of which criteria pass vs still need work"}',
  ].join('\n');

  const raw = await aiRunner(prompt, repoRoot, 55000);
  const allowedVerdicts = ['Pass', 'Needs polish', 'Has bugs'];
  return {
    verdict: allowedVerdicts.includes(raw.verdict) ? raw.verdict : 'Needs polish',
    good: String(raw.good || 'Good start on the exercise.').slice(0, 400),
    issue: String(raw.issue || 'Double-check edge cases and error handling.').slice(0, 400),
    refactor: String(raw.refactor || 'Keep interfaces small and easy to test.').slice(0, 400),
    criteriaSummary: String(raw.criteriaSummary || 'Check off each criterion once verified.').slice(0, 400),
  };
}

async function explainTopicWithGeminiCli({ mode, topic, track, context }, repoRoot, aiRunner = runGeminiCliJson) {
  const styleLine =
    mode === 'simpler'
      ? 'The student found this concept confusing. Explain it in the simplest possible everyday B1 English with a brand-new real-life analogy.'
      : 'Give a fast 30-second Senior developer refresher cheat sheet in very easy B1 English.';
  const prompt = [
    'You are a clear Senior Backend, AI & AWS tutor.',
    styleLine,
    `Topic: ${topic}`,
    track ? `Track: ${track}` : '',
    context ? `Extra context / gap: ${context}` : '',
    'Return ONLY a single valid JSON object (no markdown) with these exact keys:',
    '{"what":"1-2 very simple sentences explaining what it is","why":"1-2 simple sentences on why real teams use it","analogy":"1 memorable real-life analogy","whenNot":"1 short sentence on when NOT to use it or common trap","meetingPhrase":"1 natural English sentence to say in a team meeting or interview"}',
  ]
    .filter(Boolean)
    .join('\n');

  const raw = await aiRunner(prompt, repoRoot);
  return {
    what: String(raw.what || '').slice(0, 400),
    why: String(raw.why || '').slice(0, 400),
    analogy: String(raw.analogy || '').slice(0, 400),
    whenNot: String(raw.whenNot || '').slice(0, 400),
    meetingPhrase: String(raw.meetingPhrase || '').slice(0, 320),
  };
}

export function createDashboardServer({
  staticDir = __dirname,
  repoRoot = REPO_ROOT,
  statePath = DEFAULT_STATE_PATH,
  weakPointsMdPath = DEFAULT_WEAK_POINTS_MD,
  obsidianWeakPointsDir = DEFAULT_OBSIDIAN_WP_DIR,
  obsidianWeeklyReviewsDir = path.resolve(obsidianWeakPointsDir, '..', 'Weekly Reviews'),
  aiRunner = runGeminiCliJson,
  aiGrader = null,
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

      if (pathname === '/api/ai-grade' && req.method === 'POST') {
        const rawBody = await readRequestBody(req);
        let body;
        try {
          body = JSON.parse(rawBody || '{}');
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body.' });
        }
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
            : await gradeFlashcardWithGeminiCli({ term, userAnswer, meaning, analogy, phrase }, repoRoot, aiRunner);
          return sendJson(res, 200, { ok: true, result });
        } catch (err) {
          return sendJson(res, 502, {
            ok: false,
            error: err.message || 'Gemini CLI could not grade right now.',
          });
        }
      }

      if (pathname === '/api/ai-quiz-generate' && req.method === 'POST') {
        const rawBody = await readRequestBody(req);
        let body = {};
        try {
          body = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body.' });
        }
        try {
          const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
          const questions = await generateQuizWithGeminiCli(state, String(body.track || 'all'), repoRoot, aiRunner);
          state.quizzes = [...(state.quizzes || []), ...questions];
          const savedAt = new Date().toISOString();
          state.meta = { ...(state.meta || {}), lastUpdated: savedAt };
          atomicWrite(statePath, JSON.stringify(state, null, 2) + '\n');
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
      }

      if (pathname === '/api/ai-review-lab' && req.method === 'POST') {
        const rawBody = await readRequestBody(req);
        let body;
        try {
          body = JSON.parse(rawBody || '{}');
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body.' });
        }
        const labId = String(body.labId || '').trim();
        const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
        const lab = (state.microLabs || []).find((l) => l.id === labId);
        if (!lab) {
          return sendJson(res, 404, { ok: false, error: 'Micro-lab not found.' });
        }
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
          const review = await reviewMicroLabWithGeminiCli(lab, content, repoRoot, aiRunner);
          return sendJson(res, 200, { ok: true, filePath: lab.filePath, review });
        } catch (err) {
          return sendJson(res, 502, {
            ok: false,
            error: err.message || 'Gemini CLI could not review this file.',
          });
        }
      }

      if (pathname === '/api/ai-explain' && req.method === 'POST') {
        const rawBody = await readRequestBody(req);
        let body;
        try {
          body = JSON.parse(rawBody || '{}');
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body.' });
        }
        const topic = String(body.topic || '').trim().slice(0, 220);
        if (!topic) {
          return sendJson(res, 400, { ok: false, error: 'Topic is required.' });
        }
        const mode = body.mode === 'simpler' ? 'simpler' : 'cheatsheet';
        const track = String(body.track || '').trim().slice(0, 80);
        const context = String(body.context || '').trim().slice(0, 600);
        try {
          const result = await explainTopicWithGeminiCli({ mode, topic, track, context }, repoRoot, aiRunner);
          return sendJson(res, 200, { ok: true, result });
        } catch (err) {
          return sendJson(res, 502, {
            ok: false,
            error: err.message || 'Gemini CLI could not generate explanation.',
          });
        }
      }

      if (pathname === '/api/export-weekly-review' && req.method === 'POST') {
        const rawBody = await readRequestBody(req);
        let body = {};
        try {
          body = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          return sendJson(res, 400, { ok: false, error: 'Invalid JSON body.' });
        }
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

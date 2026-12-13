import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { atomicWrite } from './state.mjs';

const execFileAsync = promisify(execFile);

const GIT_PUSH_ARGS = [
  '-c',
  'credential.helper=',
  '-c',
  'credential.helper=!/opt/homebrew/bin/gh auth git-credential',
  'push',
  'origin',
  'main',
];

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

export function exportWeeklyReviewToObsidian(summary, targetDir) {
  const resolvedDir = path.resolve(targetDir);
  fs.mkdirSync(resolvedDir, { recursive: true });
  const weekOf =
    String(summary.weekOf || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, '') ||
    new Date().toISOString().slice(0, 10);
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

export async function fetchPublicGithubCi(state) {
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

export async function pushProgressToGithub(repoRoot) {
  const dataPaths = ['dashboard/data/learning-state.json', 'tracker/WEAK_POINTS.md'];
  const { stdout: statusOut } = await execFileAsync('git', ['status', '--porcelain', '--', ...dataPaths], {
    cwd: repoRoot,
  });
  const changedFiles = statusOut
    .split('\n')
    .map((line) => line.slice(3).trim())
    .filter(Boolean);

  if (changedFiles.length === 0) {
    const { stdout: aheadOut } = await execFileAsync('git', ['rev-list', '--count', 'origin/main..HEAD'], {
      cwd: repoRoot,
    }).catch(() => ({ stdout: '0' }));
    const aheadCount = Number(aheadOut.trim() || 0);
    if (aheadCount === 0) {
      return { ok: true, pushed: false, message: 'Already synced with GitHub' };
    }
    await execFileAsync('git', GIT_PUSH_ARGS, { cwd: repoRoot, timeout: 25000 });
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
  await execFileAsync('git', GIT_PUSH_ARGS, { cwd: repoRoot, timeout: 25000 });
  return { ok: true, pushed: true, commit, files: changedFiles, message: `Pushed progress to GitHub (${commit})` };
}

export function applyUdemySync(state, body) {
  const course = String(body.course || '').toLowerCase();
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

    const hasCurrent =
      body.currentLecture !== undefined && body.currentLecture !== null && body.currentLecture !== '';
    const lecNum = Number(body.currentLecture);
    const deltaNum = Number(body.delta);
    const delta =
      Number.isFinite(deltaNum) && deltaNum !== 0 ? Math.round(deltaNum) : body.justCompleted ? 1 : 0;

    if (hasCurrent && Number.isFinite(lecNum) && lecNum >= 0) {
      state.awsTrack.currentLecture = Math.min(state.awsTrack.totalLectures, Math.round(lecNum));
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

    if (delta > 0) {
      const doneTitle =
        typeof body.completedLecture === 'string' && body.completedLecture.trim()
          ? body.completedLecture.trim()
          : state.awsTrack.nextLecture;
      state.awsTrack.lastCompletedLecture = {
        title: doneTitle,
        completedAt: new Date().toISOString(),
        quizDone: false,
      };
    } else if (delta < 0 && state.awsTrack.lastCompletedLecture) {
      state.awsTrack.lastCompletedLecture.quizDone = true;
    }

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

  return summary;
}

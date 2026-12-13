import fs from 'node:fs';
import path from 'node:path';

export function atomicWrite(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

export function readStateFile(statePath) {
  if (!fs.existsSync(statePath)) return null;
  return JSON.parse(fs.readFileSync(statePath, 'utf-8'));
}

export function writeStateFile(statePath, state) {
  const savedAt = new Date().toISOString();
  state.meta = { ...(state.meta || {}), lastUpdated: savedAt };
  atomicWrite(statePath, JSON.stringify(state, null, 2) + '\n');
  return savedAt;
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

export function checkMicroLabFiles(state, repoRoot) {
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

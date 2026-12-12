import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDashboardServer } from './server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const realStatePath = path.join(__dirname, 'data', 'learning-state.json');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'learning-dashboard-test-'));
const tmpStatePath = path.join(tmpDir, 'learning-state.json');
const tmpMdPath = path.join(tmpDir, 'WEAK_POINTS.md');
const tmpObsidianDir = path.join(tmpDir, 'obsidian-weak-points');
fs.mkdirSync(tmpObsidianDir, { recursive: true });

fs.copyFileSync(realStatePath, tmpStatePath);

const server = createDashboardServer({
  staticDir: __dirname,
  repoRoot: tmpDir,
  statePath: tmpStatePath,
  weakPointsMdPath: tmpMdPath,
  obsidianWeakPointsDir: tmpObsidianDir,
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  // 1. Health endpoint
  const healthRes = await fetch(`${base}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.mode, 'repo-backed');

  // 2. GET /api/state
  const stateRes = await fetch(`${base}/api/state`);
  assert.equal(stateRes.status, 200);
  const state = await stateRes.json();
  assert.equal(state.phases.length, 8);
  assert.equal(state.aiTrack.sections.length, 11);
  assert.equal(state.awsTrack.stages.length, 14);
  assert.equal(state.dynamicsPhase9.backendPrereqs.length, 11);
  assert.equal(state.dynamicsPhase9.awsPrereqs.length, 10);
  const initialWpCount = state.weakPoints.length;
  assert.ok(initialWpCount >= 6);
  assert.ok(state.quizzes.length >= 20);
  assert.ok(state.microLabs.length >= 6);
  assert.ok(state.cvEvidence.length >= 7);

  // 3. Invalid PUT returns 400 and does NOT corrupt file
  const badRes = await fetch(`${base}/api/state`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid json',
  });
  assert.equal(badRes.status, 400);

  const missingKeyRes = await fetch(`${base}/api/state`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ meta: {} }),
  });
  assert.equal(missingKeyRes.status, 400);

  // 4. Valid PUT persists atomically
  state.weakPoints.push({
    id: 'wp-test',
    topic: 'Test Weak Point',
    track: 'Core Roadmap',
    status: 'weak-point',
    gap: 'Test gap',
    rule: 'Test rule',
    confidence: 1,
    nextReview: '2026-12-12',
    reviewCount: 0,
    history: [],
  });
  const putRes = await fetch(`${base}/api/state`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  assert.equal(putRes.status, 200);
  const reloaded = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8'));
  assert.equal(reloaded.weakPoints.length, initialWpCount + 1);
  assert.equal(reloaded.weakPoints.at(-1).id, 'wp-test');

  // 5. POST /api/export-markdown & POST /api/sync-obsidian
  const expRes = await fetch(`${base}/api/export-markdown`, { method: 'POST' });
  assert.equal(expRes.status, 200);
  const md = fs.readFileSync(tmpMdPath, 'utf-8');
  assert.match(md, /Test Weak Point/);
  assert.match(md, /Build Gap Queue/);

  const obsRes = await fetch(`${base}/api/sync-obsidian`, { method: 'POST' });
  assert.equal(obsRes.status, 200);
  const obsPayload = await obsRes.json();
  assert.equal(obsPayload.ok, true);
  assert.equal(obsPayload.syncedCount, initialWpCount + 1);
  const syncedNote = fs.readFileSync(path.join(tmpObsidianDir, 'Test Weak Point.md'), 'utf-8');
  assert.match(syncedNote, /title: "Test Weak Point"/);
  assert.match(syncedNote, /tags: \[programme, weak-point\]/);

  // 6. Static asset serving & traversal protection
  const htmlRes = await fetch(`${base}/`);
  assert.equal(htmlRes.status, 200);
  assert.match(await htmlRes.text(), /Learning OS/);

  const travRes = await fetch(`${base}/../README.md`);
  assert.ok([403, 404].includes(travRes.status));

  // 7. GET /api/lab-files detects missing vs existing exercises/ files
  const labRes1 = await fetch(`${base}/api/lab-files`);
  assert.equal(labRes1.status, 200);
  const labData1 = await labRes1.json();
  assert.equal(labData1.files['lab-w4-strategy'].exists, false);

  const sampleLabPath = path.join(tmpDir, 'exercises', 'week-04', 'ai_provider_strategy.php');
  fs.mkdirSync(path.dirname(sampleLabPath), { recursive: true });
  fs.writeFileSync(sampleLabPath, '<?php\n', 'utf-8');

  const labRes2 = await fetch(`${base}/api/lab-files`);
  const labData2 = await labRes2.json();
  assert.equal(labData2.files['lab-w4-strategy'].exists, true);

  // 8. POST /api/udemy-sync updates AWS + CORS preflight
  const optRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'OPTIONS',
    headers: { Origin: 'moz-extension://test-uuid' },
  });
  assert.equal(optRes.status, 204);
  assert.equal(optRes.headers.get('access-control-allow-origin'), 'moz-extension://test-uuid');

  const udemyAwsRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'moz-extension://test-uuid' },
    body: JSON.stringify({
      course: 'aws',
      currentLecture: 60,
      totalLectures: 397,
      nextLecture: 'Lecture 61: EBS Snapshots',
      resumeUrl: 'https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/learn/lecture/999',
      logHours: 1,
    }),
  });
  assert.equal(udemyAwsRes.status, 200);
  const afterUdemy = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8'));
  assert.equal(afterUdemy.awsTrack.currentLecture, 60);
  assert.equal(afterUdemy.awsTrack.percent, 15);
  assert.equal(afterUdemy.awsTrack.nextLecture, 'Lecture 61: EBS Snapshots');
  assert.equal(afterUdemy.awsTrack.currentStage, 3);

  // 9. Auto-sync with justCompleted increments safely without needing totalLectures
  const autoCompleteRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'moz-extension://test-uuid' },
    body: JSON.stringify({
      course: 'aws',
      auto: true,
      justCompleted: true,
      nextLecture: '62. EBS Multi-Attach',
      resumeUrl: 'https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/learn/lecture/1000',
    }),
  });
  assert.equal(autoCompleteRes.status, 200);
  const afterAuto = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8'));
  assert.equal(afterAuto.awsTrack.currentLecture, 61);
  assert.equal(afterAuto.awsTrack.totalLectures, 397);
  assert.equal(afterAuto.awsTrack.nextLecture, '62. EBS Multi-Attach');

  // 10. Auto-sync revert (unchecking a lecture sends delta: -1) moves progress back
  const autoRevertRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'moz-extension://test-uuid' },
    body: JSON.stringify({
      course: 'aws',
      auto: true,
      delta: -1,
      nextLecture: '61. EBS Snapshots',
      resumeUrl: 'https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/learn/lecture/999',
    }),
  });
  assert.equal(autoRevertRes.status, 200);
  const afterRevert = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8'));
  assert.equal(afterRevert.awsTrack.currentLecture, 60);
  assert.equal(afterRevert.awsTrack.nextLecture, '61. EBS Snapshots');

  // 11. Auto-logged lecture durationMinutes aggregates into one daily session and reverts cleanly
  const durAddRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'moz-extension://test-uuid' },
    body: JSON.stringify({
      course: 'aws',
      auto: true,
      delta: 1,
      durationMinutes: 12,
      nextLecture: '62. EBS Multi-Attach',
    }),
  });
  assert.equal(durAddRes.status, 200);
  const afterDurAdd = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8'));
  const autoSession = afterDurAdd.studySessions.find((s) => String(s.id).startsWith('ss-udemy-auto-aws-'));
  assert.ok(autoSession, 'Expected daily auto-logged Udemy study session');
  assert.equal(autoSession.hours, 0.2);

  const durSubRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'moz-extension://test-uuid' },
    body: JSON.stringify({
      course: 'aws',
      auto: true,
      delta: -1,
      durationMinutes: -12,
      nextLecture: '61. EBS Snapshots',
    }),
  });
  assert.equal(durSubRes.status, 200);
  const afterDurSub = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8'));
  assert.equal(
    afterDurSub.studySessions.find((s) => String(s.id).startsWith('ss-udemy-auto-aws-')),
    undefined
  );

  const badCourseRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ course: 'unknown' }),
  });
  assert.equal(badCourseRes.status, 400);

  console.log('PASS: All 12 dashboard server, persistence, lab-file, Obsidian & Udemy sync assertions succeeded.');
} finally {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

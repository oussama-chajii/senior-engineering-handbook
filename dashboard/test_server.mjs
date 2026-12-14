import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDashboardServer, buildClassicBundle } from './server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const realStatePath = path.join(__dirname, 'data', 'learning-state.json');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'learning-dashboard-test-'));
const tmpStatePath = path.join(tmpDir, 'learning-state.json');
const tmpMdPath = path.join(tmpDir, 'WEAK_POINTS.md');
const tmpObsidianDir = path.join(tmpDir, 'obsidian-weak-points');
fs.mkdirSync(tmpObsidianDir, { recursive: true });

fs.copyFileSync(realStatePath, tmpStatePath);

const tmpAiCachePath = path.join(tmpDir, 'ai-cache.json');
let aiRunnerCalls = 0;
let lastPromptSeen = '';

const server = createDashboardServer({
  staticDir: __dirname,
  repoRoot: tmpDir,
  statePath: tmpStatePath,
  aiCachePath: tmpAiCachePath,
  weakPointsMdPath: tmpMdPath,
  obsidianWeakPointsDir: tmpObsidianDir,
  aiRunner: async (prompt) => {
    aiRunnerCalls++;
    lastPromptSeen = prompt;
    if (prompt.includes('Generate EXACTLY 5') || prompt.includes('Generate EXACTLY 3')) {
      return {
        questions: [
          {
            track: 'AWS SAA',
            difficulty: 'Intermediate',
            topic: 'Elastic Network Interfaces',
            question: 'Can you move an ENI between EC2 instances in the same AZ?',
            codeSnippet: '',
            options: ['Yes, within the same AZ', 'Yes, across regions', 'No, never', 'Only on Spot'],
            correctIndex: 0,
            explanation: 'ENIs are bound to one Availability Zone and can be attached to another EC2 instance there.',
            rule: 'ENI stays inside one AZ and enables fast failover.',
          },
        ],
      };
    }
    if (prompt.includes('PR code review')) {
      return {
        verdict: 'Pass',
        good: 'Clean interface separation.',
        issue: 'No critical bugs found.',
        refactor: 'Add constructor readonly types.',
        criteriaSummary: 'All criteria met.',
      };
    }
    if (prompt.includes('A2UI v0.8 DECLARATIVE UI PROTOCOL') || prompt.includes('Include 2 to 4 concepts')) {
      if (prompt.includes('Topic: Broken Empty Lesson')) {
        return {
          title: 'Broken Empty Lesson',
          a2ui: {
            version: '0.8',
            rootId: 'root',
            components: [
              { id: 'root', type: 'Stack', props: {}, children: ['evil'] },
              { id: 'evil', type: 'EvilHtml', props: { html: '<script>x</script>' } },
            ],
          },
          keyTerms: [],
          quiz: [],
        };
      }
      return {
        title: 'Command / Handler Pattern',
        a2ui: {
          version: '0.8',
          surfaceId: 'lesson-command-handler',
          rootId: 'root',
          components: [
            {
              id: 'root',
              type: 'Stack',
              props: { gap: 'md', columns: 1 },
              children: ['concepts-1', 'diag-1', 'flow-1', 'code-1', 'callout-1'],
            },
            {
              id: 'concepts-1',
              type: 'ConceptList',
              props: {
                title: 'Step-by-step guide in plain English',
                items: [
                  {
                    name: 'Command',
                    tagline: 'An order ticket describing one action',
                    simpleMeaning: 'A small readonly object holding input data for one write action.',
                    realLife: 'A written pizza order ticket handed to the chef.',
                    inYourApp: 'ExtractPdfFieldsCommand holding the uploaded PDF path and user ID.',
                  },
                  {
                    name: 'Event Subscriber',
                    tagline: 'Automatic listener after work finishes',
                    simpleMeaning: 'A class that reacts after an event happens without coupling to the handler.',
                    realLife: 'A delivery driver who leaves as soon as the pizza bell rings.',
                    inYourApp: 'AuditLogSubscriber listening to PdfExtractedEvent.',
                  },
                ],
              },
            },
            {
              id: 'diag-1',
              type: 'MermaidDiagram',
              props: {
                title: 'Command Bus & Event Flow',
                caption: 'Controller dispatches a Command; Handler runs logic and emits an Event.',
                code: 'flowchart LR\n  Ctrl[Controller] --> Bus[MessageBus]\n  Bus --> Hdl[CommandHandler]\n  Hdl -.-> Sub[EventSubscriber]',
              },
            },
            {
              id: 'flow-1',
              type: 'StepFlow',
              props: {
                title: 'Runtime Trace',
                steps: [
                  { label: 'Dispatch', detail: 'Controller creates immutable Command DTO.', io: 'HTTP -> Command' },
                  { label: 'Handle', detail: 'Handler executes write action and flushes.', io: 'Command -> Event' },
                ],
              },
            },
            {
              id: 'code-1',
              type: 'CodeDiff',
              props: {
                title: 'Before vs After',
                explanation: 'Separates HTTP input from business logic.',
                beforeCode: 'class Controller { public function run() {} }',
                afterCode: 'final readonly class CreateInvoiceCommand {}',
                usageCode: '$bus->dispatch(new CreateInvoiceCommand($id));',
                highlights: ['Command carries strict typed data.', 'Handler stays easy to unit test.'],
              },
            },
            {
              id: 'callout-1',
              type: 'Callout',
              props: {
                variant: 'quote',
                title: 'Simple sentence you can say in a meeting',
                body: 'We dispatch write commands through Symfony Messenger and react to side effects with Event Subscribers.',
              },
            },
          ],
        },
        keyTerms: [
          {
            category: 'Core PHP & Architecture',
            term: 'Command Bus',
            meaning: 'Routes command objects to their handler.',
            analogy: 'Restaurant order rail.',
            phrase: 'We dispatch write commands through Symfony Messenger.',
          },
        ],
        quiz: [
          {
            question: 'What does a Command object hold?',
            options: ['Input data only', 'SQL queries', 'HTML templates', 'Routes'],
            correctIndex: 0,
            explanation: 'Commands are immutable DTOs describing intent.',
            rule: 'Keep Commands data-only and logic inside Handlers.',
          },
        ],
      };
    }
    if (prompt.includes('Student question:')) {
      return {
        reply: 'A Command only carries the data for one action, like a form order.',
        example: 'new SendInvoiceCommand($invoiceId);',
        a2ui: {
          version: '0.8',
          surfaceId: 'chat-cmd-flow',
          rootId: 'root',
          components: [
            { id: 'root', type: 'Stack', props: { gap: 'sm' }, children: ['chat-diag'] },
            {
              id: 'chat-diag',
              type: 'MermaidDiagram',
              props: {
                title: 'Command flow',
                code: 'flowchart LR\n  A[Controller] --> B[Command]\n  B --> C[Handler]',
              },
            },
          ],
        },
      };
    }
    if (prompt.includes('30-second Senior developer refresher') || prompt.includes('simplest possible everyday')) {
      return {
        what: 'A clean pattern to swap implementations.',
        why: 'Avoids giant if/else blocks.',
        analogy: 'Picking Car, Bike, or Walk in Google Maps.',
        whenNot: 'When you only ever have 1 implementation.',
        meetingPhrase: 'We swap AI providers via a Strategy interface.',
      };
    }
    return {
      verdict: 'Correct',
      right: 'Clear explanation.',
      missing: 'Nothing important missing.',
      interviewSentence: 'We use this pattern in production.',
      suggestedGrade: 'easy',
    };
  },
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
  assert.equal(afterDurAdd.awsTrack.lastCompletedLecture.quizDone, false);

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

  // 12. Weekly review export to Obsidian folder
  const weeklyRes = await fetch(`${base}/api/export-weekly-review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      weekOf: '2026-12-07',
      hoursThisWeek: 3.5,
      hoursLastWeek: 2,
      topicsDoneThisWeek: 2,
      awsProgress: '60/397 (15%)',
      seniorReadiness: 38,
      vocabMastered: 5,
      vocabTotal: 41,
      skillRadar: [{ label: 'Backend', value: 40, detail: '22/88 core topics' }],
      nextAction: 'AWS SAA — 61. EBS Snapshots',
    }),
  });
  assert.equal(weeklyRes.status, 200);
  const weeklyJson = await weeklyRes.json();
  assert.equal(weeklyJson.file, 'Week-2026-12-07.md');
  const weeklyFile = path.join(tmpDir, 'Weekly Reviews', 'Week-2026-12-07.md');
  assert.ok(fs.existsSync(weeklyFile), 'Expected Weekly-2026-12-07.md in Weekly Reviews');
  assert.ok(fs.readFileSync(weeklyFile, 'utf-8').includes('Senior readiness score:** 38%'));

  // 13. AI flashcard grading endpoint validation + structured response
  const emptyAiRes = await fetch(`${base}/api/ai-grade`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ term: 'Adapter', userAnswer: '' }),
  });
  assert.equal(emptyAiRes.status, 400);

  const okAiRes = await fetch(`${base}/api/ai-grade`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      term: 'Adapter vs Decorator',
      userAnswer: 'Adapter translates a different interface; Decorator wraps the same interface to add logging.',
      meaning: 'Adapter translates; Decorator adds behavior.',
    }),
  });
  assert.equal(okAiRes.status, 200);
  const okAiJson = await okAiRes.json();
  assert.equal(okAiJson.result.verdict, 'Correct');
  assert.equal(okAiJson.result.suggestedGrade, 'easy');

  // 14. AI quiz generator appends validated questions and marks AWS post-lecture quiz done
  const beforeQuizCount = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8')).quizzes.length;
  const quizGenRes = await fetch(`${base}/api/ai-quiz-generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ track: 'AWS SAA', topic: '51. Elastic Network Interfaces', count: 3, markAwsQuizDone: true }),
  });
  assert.equal(quizGenRes.status, 200);
  const quizGenJson = await quizGenRes.json();
  assert.equal(quizGenJson.added, 1);
  assert.equal(quizGenJson.totalQuizzes, beforeQuizCount + 1);
  const afterQuizGen = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8'));
  assert.equal(afterQuizGen.awsTrack.lastCompletedLecture.quizDone, true);

  // 15. AI lab code review handles missing file (400) and real exercises/ file (200)
  const secondLab = JSON.parse(fs.readFileSync(tmpStatePath, 'utf-8')).microLabs[1];
  const missingLabRes = await fetch(`${base}/api/ai-review-lab`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ labId: secondLab.id }),
  });
  assert.equal(missingLabRes.status, 400);

  const labFull = path.join(tmpDir, secondLab.filePath);
  fs.mkdirSync(path.dirname(labFull), { recursive: true });
  fs.writeFileSync(labFull, '<?php interface AiProvider { public function ask(string $q): string; }\n', 'utf-8');
  const okLabRes = await fetch(`${base}/api/ai-review-lab`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ labId: secondLab.id }),
  });
  assert.equal(okLabRes.status, 200);
  const okLabJson = await okLabRes.json();
  assert.equal(okLabJson.review.verdict, 'Pass');

  // 16. AI explain endpoint (cheatsheet + simpler mode + 0-token cache hit)
  const callsBeforeExplain = aiRunnerCalls;
  const explainRes = await fetch(`${base}/api/ai-explain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'cheatsheet', topic: 'Strategy Pattern', track: 'Core Roadmap' }),
  });
  assert.equal(explainRes.status, 200);
  const explainJson = await explainRes.json();
  assert.ok(explainJson.result.analogy.includes('Google Maps'));
  assert.equal(explainJson.cached, false);
  assert.ok(lastPromptSeen.includes('LEARNER PROFILE & LIVE PROGRESSION'), 'Expected learner progression context in prompt');

  const explainCachedRes = await fetch(`${base}/api/ai-explain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'cheatsheet', topic: 'Strategy Pattern', track: 'Core Roadmap' }),
  });
  assert.equal(explainCachedRes.status, 200);
  const explainCachedJson = await explainCachedRes.json();
  assert.equal(explainCachedJson.cached, true);
  assert.equal(aiRunnerCalls, callsBeforeExplain + 1, 'Expected 0-token cache hit on second explain call');

  // 17. AI Study Room A2UI lesson generator + 0-token disk cache + empty-output 502 guard
  const callsBeforeLesson = aiRunnerCalls;
  const lessonRes = await fetch(`${base}/api/ai-lesson`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: 'Command/Handler', track: 'Core Roadmap' }),
  });
  assert.equal(lessonRes.status, 200);
  const lessonJson = await lessonRes.json();
  assert.equal(lessonJson.lesson.title, 'Command / Handler Pattern');
  assert.ok(lessonJson.lesson.a2ui, 'Expected validated A2UI surface on generated lesson');
  assert.equal(lessonJson.lesson.a2ui.version, '0.8');
  assert.equal(lessonJson.lesson.a2ui.components.length, 6);
  assert.ok(lessonJson.lesson.a2ui.components.some((c) => c.type === 'MermaidDiagram'));
  assert.ok(lessonJson.lesson.a2ui.components.some((c) => c.type === 'StepFlow'));
  assert.equal(lessonJson.cached, false);
  assert.ok(lessonJson.lessonKey);

  const lessonCachedRes = await fetch(`${base}/api/ai-lesson`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: 'Command/Handler', track: 'Core Roadmap' }),
  });
  const lessonCachedJson = await lessonCachedRes.json();
  assert.equal(lessonCachedJson.cached, true);
  assert.equal(lessonCachedJson.lesson.a2ui.version, '0.8');
  assert.equal(aiRunnerCalls, callsBeforeLesson + 1, 'Expected 0-token cache hit on repeated lesson');

  // 17b. Empty/invalid A2UI response with no legacy fields returns 502 and does NOT write to cache
  const brokenLessonRes = await fetch(`${base}/api/ai-lesson`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: 'Broken Empty Lesson', track: 'Core Roadmap' }),
  });
  assert.equal(brokenLessonRes.status, 502);
  const cacheAfterBroken = JSON.parse(fs.readFileSync(tmpAiCachePath, 'utf-8'));
  const hasBrokenCached = Object.values(cacheAfterBroken.lessons || {}).some(
    (entry) => entry.topic === 'Broken Empty Lesson'
  );
  assert.equal(hasBrokenCached, false, 'Broken empty lesson must not be persisted to ai-cache.json');

  // 18. AI Study Room chat (with A2UI diagram) + quizAnswers persistence across refresh
  const chatRes = await fetch(`${base}/api/ai-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      topic: 'Command/Handler',
      lessonKey: lessonJson.lessonKey,
      message: 'Draw a diagram of what a command holds',
    }),
  });
  assert.equal(chatRes.status, 200);
  const chatJson = await chatRes.json();
  assert.ok(chatJson.answer.reply.includes('Command'));
  assert.ok(chatJson.answer.a2ui, 'Expected validated A2UI surface in tutor chat answer');
  assert.equal(chatJson.answer.a2ui.components.some((c) => c.type === 'MermaidDiagram'), true);

  const putRoomRes = await fetch(`${base}/api/study-room`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lessonKey: lessonJson.lessonKey, quizAnswers: { 0: 0 }, hours: 1.5 }),
  });
  assert.equal(putRoomRes.status, 200);

  const getRoomRes = await fetch(`${base}/api/study-room`);
  assert.equal(getRoomRes.status, 200);
  const getRoomJson = await getRoomRes.json();
  assert.equal(getRoomJson.activeRoom.lessonKey, lessonJson.lessonKey);
  assert.equal(getRoomJson.activeRoom.quizAnswers['0'], 0);
  assert.equal(getRoomJson.activeRoom.hours, 1.5);
  assert.equal(getRoomJson.activeRoom.chat.length, 2);
  assert.equal(getRoomJson.activeRoom.chat[1].a2ui?.version, '0.8');

  const badCourseRes = await fetch(`${base}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ course: 'unknown' }),
  });
  assert.equal(badCourseRes.status, 400);

  // 23. GET /api/state returns ETag and responds 304 Not Modified when unchanged
  const etagRes1 = await fetch(`${base}/api/state`);
  assert.equal(etagRes1.status, 200);
  const etag = etagRes1.headers.get('etag');
  assert.ok(etag && etag.startsWith('W/"'), 'Expected weak ETag on GET /api/state');
  const etagRes2 = await fetch(`${base}/api/state`, { headers: { 'If-None-Match': etag } });
  assert.equal(etagRes2.status, 304);

  // 24. Automatic classic sidecar bundle parses cleanly with 0 syntax/collision errors
  const classicBundle = buildClassicBundle(path.join(__dirname, 'app', 'main.js'));
  assert.ok(classicBundle.length > 50000);
  new Function(classicBundle);

  // 25. AI usage summary tracks live + cached calls and supports DELETE reset
  const usageRes = await fetch(`${base}/api/ai-usage?quota=0`);
  assert.equal(usageRes.status, 200);
  const usageJson = await usageRes.json();
  assert.equal(usageJson.ok, true);
  assert.ok(usageJson.summary.liveCalls >= 1, 'Expected live AI calls recorded in usage summary');
  assert.ok(usageJson.summary.cacheHits >= 1, 'Expected cached AI hits recorded in usage summary');
  assert.ok(usageJson.summary.recent.length >= 2, 'Expected recent AI usage entries');

  const clearRes = await fetch(`${base}/api/ai-usage`, { method: 'DELETE' });
  assert.equal(clearRes.status, 200);
  const clearJson = await clearRes.json();
  assert.equal(clearJson.summary.liveCalls, 0);
  assert.equal(clearJson.summary.cacheHits, 0);

  // 26. Switch AI CLI provider between claude and agy and persist in ai-cache.json
  const setClaudeRes = await fetch(`${base}/api/ai-provider`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'claude' }),
  });
  assert.equal(setClaudeRes.status, 200);
  const setClaudeJson = await setClaudeRes.json();
  assert.equal(setClaudeJson.settings.provider, 'claude');

  const checkUsageRes = await fetch(`${base}/api/ai-usage?quota=0`);
  const checkUsageJson = await checkUsageRes.json();
  assert.equal(checkUsageJson.settings.provider, 'claude');

  const badProvRes = await fetch(`${base}/api/ai-provider`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'invalid' }),
  });
  assert.equal(badProvRes.status, 400);

  console.log('PASS: All 26 dashboard server, multi-CLI switcher, AI usage, ETag, sidecar bundle & Udemy sync assertions succeeded.');
} finally {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

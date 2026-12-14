import assert from 'node:assert/strict';
import {
  A2UI_VERSION,
  A2UI_CATALOG_TYPES,
  validateA2uiSurface,
  buildA2uiCatalogPrompt,
} from './server/a2ui-schema.mjs';
import { renderMermaidToSvg } from './app/core/mermaid-svg.js';
import { renderA2uiSurface, findA2uiComponent, parseExampleToA2ui, renderFormattedExample } from './app/core/a2ui-renderer.js';
import { renderStudyRoom } from './app/views/study-room.js';

// ---------------------------------------------------------------------------
// Task 1: A2UI Schema Validator & Catalog Prompt Builder
// ---------------------------------------------------------------------------

assert.equal(A2UI_VERSION, '0.8');
assert.deepEqual(A2UI_CATALOG_TYPES, [
  'Stack',
  'MermaidDiagram',
  'StepFlow',
  'DecisionTree',
  'ComparisonTable',
  'ConceptList',
  'CodeDiff',
  'Callout',
]);

// 1. Valid 8-component surface passes and normalizes cleanly
{
  const raw = {
    version: '0.8',
    surfaceId: 'lesson-week4-patterns',
    rootId: 'root',
    components: [
      {
        id: 'root',
        type: 'Stack',
        props: { gap: 'md', columns: 1 },
        children: ['diag-1', 'flow-1', 'tree-1', 'cmp-1', 'concepts-1', 'code-1', 'tip-1'],
      },
      {
        id: 'diag-1',
        type: 'MermaidDiagram',
        props: {
          title: 'Strategy + Decorator Flow',
          caption: 'Controller calls Factory, wrapped by Logging Decorator.',
          code: 'flowchart LR\n  Ctrl[Controller] --> Fac[Factory]\n  Fac --> Dec[LoggingDecorator]',
        },
      },
      {
        id: 'flow-1',
        type: 'StepFlow',
        props: {
          title: 'Request Lifecycle',
          subtitle: 'Click each step',
          steps: [
            { label: 'Dispatch', detail: 'Controller sends Command to bus.', io: 'HTTP -> Command', code: '$bus->dispatch($cmd);' },
            { label: 'Handle', detail: 'Handler runs domain logic.', io: 'Command -> Result', code: 'return $this->service->run($cmd);' },
          ],
        },
      },
      {
        id: 'tree-1',
        type: 'DecisionTree',
        props: {
          title: 'Adapter vs Decorator?',
          subtitle: 'Answer 1 question',
          startId: 'q1',
          nodes: [
            {
              id: 'q1',
              question: 'Does the third-party class already implement your interface?',
              options: [
                { label: 'Yes, same interface', nextId: 'dec' },
                { label: 'No, different method names', nextId: 'adp' },
              ],
            },
            {
              id: 'dec',
              recommendation: 'Use Decorator',
              reason: 'Wrap the same interface to add logging, caching, or timing.',
              whenNot: 'Skip if you only need a single trivial call.',
            },
            {
              id: 'adp',
              recommendation: 'Use Adapter',
              reason: 'Translate the external SDK into your clean domain interface.',
            },
          ],
        },
      },
      {
        id: 'cmp-1',
        type: 'ComparisonTable',
        props: {
          title: 'Pattern Comparison',
          columns: ['Pattern', 'Main Job', 'Real-Life Analogy'],
          rows: [
            { cells: ['Adapter', 'Translate ugly interface', 'EU-to-UK travel plug'], highlight: 'accent' },
            { cells: ['Decorator', 'Add layer on same interface', 'Coffee cup sleeve'] },
          ],
        },
      },
      {
        id: 'concepts-1',
        type: 'ConceptList',
        props: {
          title: 'Core Concepts',
          items: [
            {
              name: 'Strategy',
              tagline: 'Swap implementations cleanly',
              simpleMeaning: 'One interface with multiple swappable classes.',
              realLife: 'Google Maps switching Car, Bike, Walk.',
              inYourApp: 'LlmProviderInterface switching Claude vs Gemini.',
            },
          ],
        },
      },
      {
        id: 'code-1',
        type: 'CodeDiff',
        props: {
          title: 'Before vs After',
          explanation: 'No giant if/else in Controller.',
          beforeCode: 'if ($p === "gemini") { /* raw */ }',
          afterCode: 'interface LlmProviderInterface { public function ask(string $q): string; }',
          usageCode: '$provider = $factory->get("gemini");',
          highlights: ['Clean interface boundary'],
        },
      },
      {
        id: 'tip-1',
        type: 'Callout',
        props: {
          variant: 'difference',
          title: 'The One Difference You Must Remember',
          left: 'Adapter translates a different interface.',
          right: 'Decorator wraps the exact same interface.',
        },
      },
    ],
  };

  const out = validateA2uiSurface(raw, 'fallback-id');
  assert.ok(out, 'Expected valid surface');
  assert.equal(out.version, '0.8');
  assert.equal(out.surfaceId, 'lesson-week4-patterns');
  assert.equal(out.rootId, 'root');
  assert.equal(out.components.length, 8);
  assert.deepEqual(
    out.components.map((c) => c.type),
    ['Stack', 'MermaidDiagram', 'StepFlow', 'DecisionTree', 'ComparisonTable', 'ConceptList', 'CodeDiff', 'Callout']
  );
}

// 2. Unknown / unsafe component types are stripped from components & parent children
{
  const raw = {
    rootId: 'root',
    components: [
      { id: 'root', type: 'Stack', props: {}, children: ['evil', 'good', 'script'] },
      { id: 'evil', type: 'RawHtml', props: { html: '<script>alert(1)</script>' } },
      { id: 'script', type: 'ScriptTag', props: { src: 'https://evil.test/x.js' } },
      { id: 'good', type: 'Callout', props: { variant: 'info', title: 'Safe', body: 'Hello' } },
    ],
  };
  const out = validateA2uiSurface(raw, 'safe-surface');
  assert.ok(out);
  assert.equal(out.surfaceId, 'safe-surface');
  assert.equal(out.components.length, 2);
  const root = out.components.find((c) => c.id === 'root');
  assert.deepEqual(root.children, ['good']);
}

// 3. Circular children references and depth > 4 are broken cleanly without looping
{
  const raw = {
    rootId: 's0',
    components: [
      { id: 's0', type: 'Stack', props: {}, children: ['s1'] },
      { id: 's1', type: 'Stack', props: {}, children: ['s2', 's0'] },
      { id: 's2', type: 'Stack', props: {}, children: ['s3'] },
      { id: 's3', type: 'Stack', props: {}, children: ['s4', 'ok'] },
      { id: 's4', type: 'Stack', props: {}, children: ['too-deep'] },
      { id: 'too-deep', type: 'Callout', props: { variant: 'info', title: 'Too Deep', body: 'Cut off' } },
      { id: 'ok', type: 'Callout', props: { variant: 'info', title: 'Depth 4 OK', body: 'Kept' } },
    ],
  };
  const out = validateA2uiSurface(raw, 'cycle-test');
  assert.ok(out);
  const ids = new Set(out.components.map((c) => c.id));
  assert.ok(ids.has('ok'), 'Expected depth-4 leaf to survive');
  assert.ok(!ids.has('too-deep'), 'Expected depth > 4 leaf to be pruned');
  const s1 = out.components.find((c) => c.id === 's1');
  assert.ok(!s1.children.includes('s0'), 'Expected back-edge cycle s1->s0 to be pruned');
}

// 4. Missing rootId synthesizes a root Stack wrapping top-level valid components
{
  const raw = {
    components: [
      { id: 'c1', type: 'Callout', props: { variant: 'quote', title: 'Say this', body: 'We use Adapter.' } },
      { id: 'c2', type: 'MermaidDiagram', props: { title: 'Flow', code: 'flowchart TD\nA-->B' } },
    ],
  };
  const out = validateA2uiSurface(raw, 'auto-root');
  assert.ok(out);
  assert.equal(out.rootId, 'root');
  const root = out.components.find((c) => c.id === 'root');
  assert.equal(root.type, 'Stack');
  assert.deepEqual(root.children, ['c1', 'c2']);
}

// 5. Component count > 24 is capped at 24 and oversized props are clamped
{
  const many = [];
  const childIds = [];
  for (let i = 0; i < 30; i++) {
    const id = `note-${i}`;
    childIds.push(id);
    many.push({
      id,
      type: 'Callout',
      props: { variant: 'info', title: 'T'.repeat(300), body: 'B'.repeat(2000) },
    });
  }
  const bigDiag = {
    id: 'big-diag',
    type: 'MermaidDiagram',
    props: { title: 'Big', code: 'A-->B\n'.repeat(1000) },
  };
  const raw = {
    rootId: 'root',
    components: [{ id: 'root', type: 'Stack', props: {}, children: ['big-diag', ...childIds] }, bigDiag, ...many],
  };
  const out = validateA2uiSurface(raw, 'capped');
  assert.ok(out);
  assert.ok(out.components.length <= 24, `Expected <= 24 components, got ${out.components.length}`);
  const d = out.components.find((c) => c.id === 'big-diag');
  assert.ok(d.props.code.length <= 3500);
  const firstNote = out.components.find((c) => c.id === 'note-0');
  assert.ok(firstNote.props.title.length <= 160);
  assert.ok(firstNote.props.body.length <= 700);
}

// 6. Empty Stack or null/invalid input returns null
{
  assert.equal(validateA2uiSurface(null, 'x'), null);
  assert.equal(validateA2uiSurface({}, 'x'), null);
  assert.equal(
    validateA2uiSurface({ rootId: 'root', components: [{ id: 'root', type: 'Stack', props: {}, children: [] }] }, 'x'),
    null
  );
  assert.equal(
    validateA2uiSurface({ rootId: 'root', components: [{ id: 'x', type: 'Unknown', props: {} }] }, 'x'),
    null
  );
}

// 7. Catalog prompt builder mentions all 8 types and stays compact
{
  const fullPrompt = buildA2uiCatalogPrompt({ compact: false });
  const compactPrompt = buildA2uiCatalogPrompt({ compact: true });
  for (const t of A2UI_CATALOG_TYPES) {
    assert.ok(fullPrompt.includes(t), `Full catalog prompt missing ${t}`);
  }
  assert.ok(fullPrompt.length < 1800, `Full catalog prompt too long (${fullPrompt.length} chars)`);
  assert.ok(compactPrompt.length < 1000, `Compact catalog prompt too long (${compactPrompt.length} chars)`);
  assert.ok(compactPrompt.includes('MermaidDiagram'));
  assert.ok(compactPrompt.includes('ComparisonTable'));
  assert.ok(compactPrompt.includes('StepFlow'));
}

console.log('PASS: Task 1 A2UI schema validator & catalog prompt tests succeeded.');

// ---------------------------------------------------------------------------
// Task 3: Zero-Dependency SVG Mermaid Engine
// ---------------------------------------------------------------------------

// 1. Flowchart TD with shapes, labels, dotted edge, and subgraph
{
  const code = `
    flowchart TD
      %% comment ignored
      subgraph App["Symfony Backend"]
        Ctrl[Controller] -->|dispatch| Bus(MessageBus)
        Bus --> Check{Valid?}
      end
      Check -->|Yes| DB[(PostgreSQL)]
      Check -.->|No| Err([422 Error])
  `;
  const res = renderMermaidToSvg(code);
  assert.equal(res.ok, true);
  assert.equal(res.type, 'flowchart');
  assert.ok(res.nodeCount >= 5, `Expected >= 5 nodes, got ${res.nodeCount}`);
  assert.ok(res.svg.startsWith('<svg '), 'Expected SVG root');
  assert.ok(res.svg.includes('Symfony Backend'), 'Expected subgraph title');
  assert.ok(res.svg.includes('Controller'));
  assert.ok(res.svg.includes('PostgreSQL'));
  assert.ok(res.svg.includes('dispatch'));
}

// 2. Flowchart LR renders horizontally (width > height for a 4-node chain)
{
  const res = renderMermaidToSvg('flowchart LR\n  A[Client] --> B[API] --> C[Worker] --> D[(Qdrant)]');
  assert.equal(res.ok, true);
  assert.equal(res.type, 'flowchart');
  assert.equal(res.nodeCount, 4);
  const m = res.svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  assert.ok(m, 'Expected viewBox');
  assert.ok(Number(m[1]) > Number(m[2]), `Expected LR width (${m[1]}) > height (${m[2]})`);
}

// 3. Cyclic flowchart (retry loop) terminates cleanly without infinite BFS
{
  const res = renderMermaidToSvg('flowchart LR\n  Req[Request] --> Try[Call API]\n  Try -->|Fail| Retry[Backoff]\n  Retry --> Try\n  Try -->|OK| Done[Return]');
  assert.equal(res.ok, true);
  assert.equal(res.nodeCount, 4);
  assert.ok(res.svg.includes('Backoff'));
}

// 4. Sequence diagram with participants, arrows, and self-call
{
  const code = `
    sequenceDiagram
      participant C as Client
      participant API as Symfony API
      participant LLM as Claude CLI
      C->>API: POST /extract
      API->>API: Validate DTO
      API->>LLM: Prompt JSON
      LLM-->>API: Structured fields
      API-->>C: 200 OK
  `;
  const res = renderMermaidToSvg(code);
  assert.equal(res.ok, true);
  assert.equal(res.type, 'sequence');
  assert.equal(res.nodeCount, 3);
  assert.ok(res.svg.includes('Symfony API'));
  assert.ok(res.svg.includes('Validate DTO'));
  assert.ok(res.svg.includes('200 OK'));
}

// 5. State diagram v2 with [*] start/end sentinel states
{
  const code = `
    stateDiagram-v2
      [*] --> Draft
      Draft --> Reviewing : submit
      Reviewing --> Approved : pass
      Reviewing --> Draft : fix
      Approved --> [*]
  `;
  const res = renderMermaidToSvg(code);
  assert.equal(res.ok, true);
  assert.equal(res.type, 'state');
  assert.ok(res.nodeCount >= 4);
  assert.ok(res.svg.includes('Reviewing'));
  assert.ok(res.svg.includes('submit'));
}

// 6. XSS & XML special characters inside Mermaid labels are strictly escaped
{
  const res = renderMermaidToSvg('flowchart LR\n  A["<script>alert(1)</script> & List<T>"] --> B[Safe]');
  assert.equal(res.ok, true);
  assert.ok(!res.svg.includes('<script>'), 'Raw <script> tag must never appear in SVG');
  assert.ok(res.svg.includes('&lt;script&gt;'), 'Expected escaped angle brackets');
  assert.ok(res.svg.includes('&amp;'), 'Expected escaped ampersand');
}

// 7. Empty or unsupported diagram types gracefully return ok: false without throwing
{
  assert.equal(renderMermaidToSvg('').ok, false);
  assert.equal(renderMermaidToSvg('gantt\n  title Schedule').ok, false);
  assert.equal(renderMermaidToSvg('not valid mermaid text at all').ok, false);
}

console.log('PASS: Task 3 Zero-dependency SVG Mermaid engine tests succeeded.');

// ---------------------------------------------------------------------------
// Task 4: A2UI Declarative Component Renderer
// ---------------------------------------------------------------------------

{
  const surface = validateA2uiSurface({
    version: '0.8',
    surfaceId: 'demo-render',
    rootId: 'root',
    components: [
      {
        id: 'root',
        type: 'Stack',
        props: { gap: 'md', columns: 1 },
        children: ['diag', 'flow', 'tree', 'table', 'concepts', 'code', 'callout'],
      },
      {
        id: 'diag',
        type: 'MermaidDiagram',
        props: {
          title: 'RAG Pipeline',
          caption: 'Chunks go into Qdrant before LLM generation.',
          code: 'flowchart LR\n  Doc[PDF] --> Emb[Embeddings] --> Q[(Qdrant)]',
        },
      },
      {
        id: 'flow',
        type: 'StepFlow',
        props: {
          title: 'Retrieval Trace',
          steps: [
            { label: 'Embed', detail: 'Turn user query into vector.', io: 'Text -> float[]' },
            { label: 'Search', detail: 'Find top-5 nearest chunks.', io: 'Vector -> Chunks', code: 'qdrant.search(vec, limit=5)' },
          ],
        },
      },
      {
        id: 'tree',
        type: 'DecisionTree',
        props: {
          title: 'SQS vs SNS?',
          startId: 'q1',
          nodes: [
            {
              id: 'q1',
              question: 'Need 1-to-many fan-out?',
              options: [
                { label: 'Yes, many consumers', nextId: 'sns' },
                { label: 'No, single worker queue', nextId: 'sqs' },
              ],
            },
            { id: 'sns', recommendation: 'Use SNS + SQS Fan-Out', reason: 'Decouples publisher from all subscribers.', whenNot: 'Single consumer only.' },
            { id: 'sqs', recommendation: 'Use SQS Queue', reason: 'Buffers work safely for one consumer group.' },
          ],
        },
      },
      {
        id: 'table',
        type: 'ComparisonTable',
        props: {
          title: 'Queue vs Topic',
          columns: ['Service', 'Delivery', 'Best For'],
          rows: [
            { cells: ['SQS', 'Pull (1 consumer)', 'Async job buffering'], highlight: 'accent' },
            { cells: ['SNS', 'Push (N subscribers)', 'Event fan-out'] },
          ],
        },
      },
      {
        id: 'concepts',
        type: 'ConceptList',
        props: {
          title: 'Key Concepts',
          items: [
            { name: 'Embedding', tagline: 'Meaning as numbers', simpleMeaning: 'Turns text into a vector.', realLife: 'GPS coordinates for words.', inYourApp: 'Indexing CV chunks.' },
          ],
        },
      },
      {
        id: 'code',
        type: 'CodeDiff',
        props: {
          title: 'Before vs After',
          explanation: 'Use dependency injection.',
          beforeCode: '$c = new Client();',
          afterCode: 'public function __construct(private ClientInterface $c) {}',
          usageCode: '$svc->run();',
          highlights: ['Swappable interface'],
        },
      },
      {
        id: 'callout',
        type: 'Callout',
        props: {
          variant: 'warning',
          title: 'Common trap',
          body: 'Never skip <img src=x onerror=alert(1)> escaping.',
        },
      },
    ],
  }, 'demo-render');

  const html = renderA2uiSurface(surface, {});
  assert.ok(html.includes('a2ui-mermaid-svg'), 'Expected Mermaid SVG in output');
  assert.ok(html.includes('data-action="a2ui-step-set"'), 'Expected interactive StepFlow buttons');
  assert.ok(html.includes('Turn user query into vector.'), 'Expected default step 0 detail');
  assert.ok(html.includes('data-action="a2ui-decision-pick"'), 'Expected interactive DecisionTree options');
  assert.ok(html.includes('Need 1-to-many fan-out?'));
  assert.ok(html.includes('Async job buffering'));
  assert.ok(html.includes('GPS coordinates for words.'));
  assert.ok(html.includes('data-action="a2ui-copy-code"'));
  assert.ok(!html.includes('<img src=x'), 'XSS payload must be escaped');
  assert.ok(html.includes('&lt;img src=x'), 'Expected escaped HTML entities');

  // StepFlow interactive state switches to step 1
  const htmlStep1 = renderA2uiSurface(surface, { 'demo-render:flow': { step: 1 } });
  assert.ok(htmlStep1.includes('Find top-5 nearest chunks.'), 'Expected step 1 detail when active');
  assert.ok(htmlStep1.includes('qdrant.search'));

  // DecisionTree interactive state shows leaf recommendation + reset button
  const htmlLeaf = renderA2uiSurface(surface, { 'demo-render:tree': { nodeId: 'sns', history: ['q1'] } });
  assert.ok(htmlLeaf.includes('Use SNS + SQS Fan-Out'));
  assert.ok(htmlLeaf.includes('data-action="a2ui-decision-reset"'));

  // MermaidDiagram source toggle renders code block instead of SVG
  const htmlSrc = renderA2uiSurface(surface, { 'demo-render:diag': { showSource: true } });
  assert.ok(!htmlSrc.includes('a2ui-mermaid-svg'), 'Expected SVG hidden in Source mode');
  assert.ok(htmlSrc.includes('flowchart LR'));

  // findA2uiComponent helper
  assert.equal(findA2uiComponent(surface, 'diag')?.type, 'MermaidDiagram');
  assert.equal(findA2uiComponent(surface, 'missing'), null);
}

console.log('PASS: Task 4 A2UI declarative component renderer tests succeeded.');

// ---------------------------------------------------------------------------
// Task 5: Study Room A2UI + Legacy Backward-Compatibility Rendering
// ---------------------------------------------------------------------------

{
  // Legacy cached lesson without a2ui renders cleanly with zero errors
  const legacyUi = {
    aiProvider: 'claude',
    a2uiState: {},
    studyRoom: {
      topic: 'Legacy Topic',
      track: 'Core Roadmap',
      loading: false,
      cached: true,
      hours: 1,
      quizAnswers: {},
      chat: [],
      lesson: {
        title: 'Legacy Strategy Pattern',
        concepts: [
          {
            name: 'Strategy',
            tagline: 'Swap algorithms',
            simpleMeaning: 'Use one interface with multiple classes.',
            realLife: 'Google Maps route modes.',
            inYourApp: 'LlmProviderInterface.',
          },
        ],
        beforeCode: 'if ($a) {}',
        afterCode: 'interface Foo {}',
        quiz: [],
        keyTerms: [],
      },
    },
  };
  const legacyHtml = renderStudyRoom({}, legacyUi);
  assert.ok(legacyHtml.includes('Legacy Strategy Pattern'));
  assert.ok(legacyHtml.includes('Google Maps route modes.'));
  assert.ok(legacyHtml.includes('data-action="study-lesson-slide"'), 'Expected Lesson carousel controls');
  assert.ok(legacyHtml.includes('data-action="study-tab"'), 'Expected compact Study Room stage tabs');

  // Tutor tab renders quick visual chips + Close collapse button on messages
  legacyUi.studyRoom.activeTab = 'tutor';
  const tutorTabHtml = renderStudyRoom({}, legacyUi);
  assert.ok(tutorTabHtml.includes('data-action="study-ask-chip"'), 'Expected quick visual chips in Tutor tab');

  // Modern A2UI lesson renders A2UI badge + SVG diagram in Lesson carousel + Tutor Chat A2UI diagram
  const modernSurface = validateA2uiSurface({
    version: '0.8',
    surfaceId: 'lesson-modern',
    rootId: 'root',
    components: [
      { id: 'root', type: 'Stack', props: { gap: 'md' }, children: ['d1', 'c2'] },
      { id: 'd1', type: 'MermaidDiagram', props: { title: 'Flow', code: 'flowchart LR\n  A[Start] --> B[End]' } },
      { id: 'c2', type: 'Callout', props: { variant: 'info', title: 'Rule', body: 'Slide 2 content.' } },
    ],
  }, 'lesson-modern');
  const chatSurface = validateA2uiSurface({
    version: '0.8',
    surfaceId: 'chat-modern',
    rootId: 'root',
    components: [
      { id: 'root', type: 'Stack', props: { gap: 'sm' }, children: ['c1'] },
      { id: 'c1', type: 'Callout', props: { variant: 'info', title: 'Quick tip', body: 'Keep interfaces tiny.' } },
    ],
  }, 'chat-modern');

  const modernUi = {
    aiProvider: 'claude',
    a2uiState: {},
    studyRoom: {
      topic: 'Modern Topic',
      track: 'Core Roadmap',
      loading: false,
      cached: false,
      hours: 1,
      activeTab: 'lesson',
      lessonSlide: 0,
      quizAnswers: {},
      collapsedIds: {},
      chat: [{ role: 'tutor', text: 'Here is a tip.', a2ui: chatSurface }],
      lesson: {
        title: 'Modern A2UI Lesson',
        a2ui: modernSurface,
        quiz: [],
        keyTerms: [],
      },
    },
  };
  const modernHtml = renderStudyRoom({}, modernUi);
  assert.ok(modernHtml.includes('A2UI interactive'));
  assert.ok(modernHtml.includes('a2ui-mermaid-svg'));
  assert.ok(modernHtml.includes('Slide 1 of 2'), 'Expected 1-slide-at-a-time carousel indicator');

  // Advancing carousel to slide 1 shows slide 2
  modernUi.studyRoom.lessonSlide = 1;
  const slide2Html = renderStudyRoom({}, modernUi);
  assert.ok(slide2Html.includes('Slide 2 content.'));

  // Tutor tab renders A2UI chat bubble and allows collapsing it
  modernUi.studyRoom.activeTab = 'tutor';
  const modernTutorHtml = renderStudyRoom({}, modernUi);
  assert.ok(modernTutorHtml.includes('Keep interfaces tiny.'));
  assert.ok(modernTutorHtml.includes('data-action="study-toggle-collapse"'));

  modernUi.studyRoom.collapsedIds = { 'chat-0': true };
  const collapsedTutorHtml = renderStudyRoom({}, modernUi);
  assert.ok(!collapsedTutorHtml.includes('Keep interfaces tiny.'), 'Collapsed chat bubble should hide body');
  assert.ok(collapsedTutorHtml.includes('study-collapsed-bar'));
}

console.log('PASS: Task 5 Study Room A2UI + legacy fallback tests succeeded.');

// ---------------------------------------------------------------------------
// Final Review Fix Pass (Important #1 & Important #2)
// ---------------------------------------------------------------------------

// Fix #1: forceSurfaceId overrides LLM-copied "chat-1" so multiple chat replies never collide
{
  const raw = {
    version: '0.8',
    surfaceId: 'chat-1',
    rootId: 'root',
    components: [
      { id: 'root', type: 'Stack', props: { gap: 'sm' }, children: ['c1'] },
      { id: 'c1', type: 'Callout', props: { variant: 'info', title: 'Tip', body: 'Unique surface.' } },
    ],
  };
  const forced = validateA2uiSurface(raw, 'chat-unique-99', { forceSurfaceId: true });
  assert.ok(forced);
  assert.equal(forced.surfaceId, 'chat-unique-99', 'Expected forceSurfaceId to override prompt-example "chat-1"');
}

// Fix #2a: Cyclic flowchart TD back-edge with long label stays inside SVG viewBox width
{
  const res = renderMermaidToSvg(
    'flowchart TD\n  A[Start] --> B[Call API]\n  B -->|retry after backoff| A\n  B -->|OK| C[Done]'
  );
  assert.equal(res.ok, true);
  const vb = res.svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  assert.ok(vb);
  const vbW = Number(vb[1]);
  // Check every rect x + width fits inside viewBox width
  for (const m of res.svg.matchAll(/<rect x="([^"]+)" y="[^"]+" width="([^"]+)"/g)) {
    const rightEdge = Number(m[1]) + Number(m[2]);
    assert.ok(
      rightEdge <= vbW + 1,
      `Expected rect right edge (${rightEdge}) <= viewBox width (${vbW})`
    );
  }
}

// Fix #2b: Sequence diagram self-call on rightmost actor stays inside SVG viewBox width
{
  const res = renderMermaidToSvg(
    'sequenceDiagram\n  participant C as Client\n  participant S as Server\n  C->>S: POST /order\n  S->>S: Validate inventory and compute total\n  S-->>C: 201 Created'
  );
  assert.equal(res.ok, true);
  const vb = res.svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  assert.ok(vb);
  const vbW = Number(vb[1]);
  const selfTextMatch = res.svg.match(/<text x="([^"]+)" y="[^"]+" text-anchor="start"[^>]*>([^<]+)<\/text>/);
  assert.ok(selfTextMatch, 'Expected self-call text element');
  const textStartX = Number(selfTextMatch[1]);
  const approxTextW = selfTextMatch[2].length * 6.5;
  assert.ok(
    textStartX + approxTextW <= vbW + 1,
    `Expected self-call text end (${textStartX + approxTextW}) <= viewBox width (${vbW})`
  );
}

console.log('PASS: Final Review Fix Pass (Important #1 & #2) tests succeeded.');

// ---------------------------------------------------------------------------
// Auto-Formatter for raw Mermaid / Markdown tables / Code in Tutor Chat
// ---------------------------------------------------------------------------

// 1. Literal \n inside Mermaid labels (like B[Command\n(data only)]) splits into clean multi-line SVG text
{
  const mmdFromScreenshot = [
    '```mermaid',
    'flowchart LR',
    '  A[Controller] --> B[Command\\n(data only)]',
    '  B --> C[Handler\\n#AsMessageHandler]',
    '  C --> D[(Database)]',
    '  C --> E[Event\\n(already happened)]',
    '  E --> F[Event Subscriber\\n(reacts to event)]',
    '```',
  ].join('\n');

  const surface = parseExampleToA2ui(mmdFromScreenshot, 'chat-auto-0');
  assert.ok(surface, 'Expected fenced mermaid block to parse into A2UI surface');
  assert.equal(surface.components.some((c) => c.type === 'MermaidDiagram'), true);

  const html = renderFormattedExample(mmdFromScreenshot, 'chat-auto-0', {});
  assert.ok(html.includes('a2ui-mermaid-svg'), 'Expected rendered SVG diagram');
  assert.ok(!html.includes('\\n'), 'Literal \\n must not appear in rendered SVG text');
  assert.ok(html.includes('Controller'));
  assert.ok(html.includes('Event Subscriber'));
}

// 2. Markdown pipe table auto-formats into A2UI ComparisonTable
{
  const mdTable = [
    '| Part | What it is | When it runs | Example |',
    '|---|---|---|---|',
    '| Command | Data only, no logic | Before the action | CreateUserCommand |',
    '| Handler | Runs the real logic | During the action | #[AsMessageHandler] CreateUserHandler |',
    "| Event | Says 'this happened' | After the action | UserWasCreatedEvent |",
  ].join('\n');

  const surface = parseExampleToA2ui(mdTable, 'chat-auto-1');
  assert.ok(surface, 'Expected Markdown table to parse into A2UI ComparisonTable');
  assert.equal(surface.components.some((c) => c.type === 'ComparisonTable'), true);

  const html = renderFormattedExample(mdTable, 'chat-auto-1', {});
  assert.ok(html.includes('<table class="data-table a2ui-table">'), 'Expected styled HTML table');
  assert.ok(html.includes('CreateUserCommand'));
  assert.ok(!html.includes('|---|---|'), 'Raw markdown separator must not appear');
}

// 3. Code snippet auto-formats with syntax highlighting inside a code-panel
{
  const phpCode = '// Step 1: Controller\n$command = new CreateOrderCommand($productId, $userId);\n$this->bus->dispatch($command);';
  const html = renderFormattedExample(phpCode, 'chat-auto-2', {});
  assert.ok(html.includes('code-panel'), 'Expected styled code-panel');
  assert.ok(html.includes('tok-kw') || html.includes('tok-var'), 'Expected syntax highlighting spans');
}

console.log('PASS: Auto-formatter (Mermaid, Markdown table, highlighted code) tests succeeded.');

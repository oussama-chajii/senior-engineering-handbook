# A2UI Declarative Component Protocol Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Note: per workspace rules, **do NOT auto-commit** — leave all changes uncommitted for user review and approval.

**Goal:** Enable Learning OS's AI CLI (`claude` / `agy`) to compose declarative A2UI `v0.8` visual and interactive learning components (including zero-dependency SVG Mermaid diagrams, interactive `StepFlow` tracers, `DecisionTree` choosers, and `ComparisonTable`s) inside Study Room lessons and Tutor Chat.

**Architecture:** The backend defines a strict 8-component A2UI `v0.8` catalog and validator (`dashboard/server/a2ui-schema.mjs`) used by Study Room lesson/lab and Tutor Chat prompts (`dashboard/server/ai-prompts.mjs`), persisting validated surfaces inside `ai-cache.json` for 0-token reloads. The frontend adds a zero-dependency SVG Mermaid engine (`dashboard/app/core/mermaid-svg.js`) and declarative A2UI renderer (`dashboard/app/core/a2ui-renderer.js`) wired into Study Room and Tutor Chat with pure client-side interactive state (`ui.a2uiState`).

**Tech Stack:** Zero-dependency Node.js (ES modules) + Vanilla ES Modules frontend + inline theme-variable SVG + `node:assert/strict` tests.

**Spec:** [docs/superpowers/specs/2026-12-14-a2ui-learning-components-design.md](file:///Users/oussama/Desktop/learning/docs/superpowers/specs/2026-12-14-a2ui-learning-components-design.md)

## Global Constraints

- Zero npm dependencies; pure Node.js backend (`dashboard/server/*.mjs`) and vanilla ES modules frontend (`dashboard/app/**/*.js`).
- Must compile cleanly via `buildClassicBundle` (`dashboard/server/bundle.mjs`) with zero top-level symbol collisions across all concatenated frontend modules and zero external CDN script tags.
- Strict XSS safety: every string rendered from A2UI props or Mermaid labels must pass through `esc()` (or `highlightCode()` which escapes first); never inject raw AI HTML or JS.
- Theme parity: all components and SVGs must use existing CSS custom properties (`--bg-card`, `--bg-inset`, `--border-default`, `--border-strong`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--accent-soft`, `--accent-border`, `--success`, `--warning`, `--danger`).
- Compact prompt budget: A2UI catalog prompt instructions must stay concise (~220–280 tokens); validated surfaces capped at 24 components and max tree depth 4.
- Backward compatibility: existing cached lessons in `ai-cache.json` without `lesson.a2ui` must continue rendering cleanly.

## Review Focus

- **Cyclic flowchart graphs (`A --> B` and `B --> A`, e.g. retry loops):** `renderMermaidToSvg` must detect back-edges and never enter an infinite BFS loop (tested in Task 3).
- **XML/XSS characters in labels and props (`<script>`, `List<T>`, `A & B`, quotes):** Both `renderMermaidToSvg` and `renderA2uiSurface` must escape all text so SVG stays well-formed and no raw HTML executes (tested in Tasks 3 & 4).
- **Malformed/empty CLI A2UI responses:** `POST /api/ai-lesson` must reject empty/invalid payloads (when neither valid `a2ui` nor legacy fields exist) with HTTP `502` and must NOT write a broken entry into `ai-cache.json` (tested in Task 2).
- **Legacy pre-A2UI cached lessons:** Study Room must render legacy `{ concepts, beforeCode, afterCode }` lessons cleanly without throwing when `lesson.a2ui` is absent (tested in Task 5).
- **Antigravity sidecar `buildClassicBundle` IIFE collisions:** Concatenating all frontend modules including `mermaid-svg.js` and `a2ui-renderer.js` must parse cleanly with `new Function(bundle)` (tested in Task 5).

---

### Task 1: A2UI Schema Validator & Catalog Prompt Builder

**Files:**
- Create: `dashboard/server/a2ui-schema.mjs`
- Create: `dashboard/test_a2ui.mjs`

**Interfaces:**
- Consumes: none (pure Node ESM)
- Produces (`dashboard/server/a2ui-schema.mjs`):
  - `export const A2UI_VERSION = '0.8'`
  - `export const A2UI_CATALOG_TYPES = ['Stack', 'MermaidDiagram', 'StepFlow', 'DecisionTree', 'ComparisonTable', 'ConceptList', 'CodeDiff', 'Callout']`
  - `export function validateA2uiSurface(rawSurface, fallbackSurfaceId = 'surface')` -> `{ version: '0.8', surfaceId: string, rootId: string, components: Array<{ id, type, props, children? }> } | null`
  - `export function buildA2uiCatalogPrompt({ compact = false } = {})` -> `string`

- [ ] **Step 1: Write failing unit tests for `validateA2uiSurface` and `buildA2uiCatalogPrompt` in `dashboard/test_a2ui.mjs`**

Tests to include:
- Valid 8-component surface returns normalized `{ version: '0.8', surfaceId, rootId, components }` with all 8 types preserved.
- Unknown component types (e.g. `RawHtml`, `ScriptTag`) are stripped from `components` and from parent `children`.
- Circular `children` references (`root -> a -> root`) and depth > 4 are pruned cleanly without throwing or looping.
- Missing `rootId` synthesizes a `root` `Stack` wrapping all valid top-level components.
- Component count > 24 is capped at 24; oversized prop strings are clamped (Mermaid `code` <= 3500, `CodeDiff` code <= 8000, text fields <= 700).
- Surface with only an empty `Stack` or invalid/null input returns `null`.
- `buildA2uiCatalogPrompt({ compact: false })` and `{ compact: true }` mention all 8 component types and stay concise (`< 1600` chars).

- [ ] **Step 2: Run `node dashboard/test_a2ui.mjs` to verify it fails**

Run: `node dashboard/test_a2ui.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `./server/a2ui-schema.mjs`)

- [ ] **Step 3: Implement `dashboard/server/a2ui-schema.mjs`**

Implement strict per-type prop sanitizers matching Spec §5.2:
- `Stack`: `{ gap: 'sm'|'md'|'lg', columns: 1|2 }`, `children: string[]`
- `MermaidDiagram`: `{ title, caption, code }` (requires non-empty `code`, max 3500 chars)
- `StepFlow`: `{ title, subtitle, steps: [{ label, detail, io, code }] }` (requires 2..7 valid steps)
- `DecisionTree`: `{ title, subtitle, startId, nodes: [{ id, question, options: [{ label, nextId }], recommendation, reason, whenNot }] }` (requires 2..10 nodes; validates `startId` falls back to `nodes[0].id` and strips dangling `nextId` targets)
- `ComparisonTable`: `{ title, subtitle, columns, rows: [{ cells, highlight }] }` (2..5 columns, 1..8 rows; pads/slices `cells` to `columns.length`)
- `ConceptList`: `{ title, subtitle, items: [{ name, tagline, simpleMeaning, realLife, inYourApp }] }` (1..5 items)
- `CodeDiff`: `{ title, explanation, beforeCode, afterCode, usageCode, highlights }` (requires at least one of `beforeCode`/`afterCode`/`usageCode`)
- `Callout`: `{ variant: 'info'|'warning'|'success'|'quote'|'difference', title, body, left, right }`

Then prune unreachable/circular `children` via DFS with `ancestors` set and `maxDepth = 4`, cap total components at 24, and return `null` if zero non-`Stack` valid components remain.

- [ ] **Step 4: Run `node dashboard/test_a2ui.mjs` to verify Task 1 passes**

Run: `node dashboard/test_a2ui.mjs`
Expected: PASS

---

### Task 2: Server Prompts & Caching Integration (`ai-prompts.mjs` & `routes.mjs`)

**Files:**
- Modify: `dashboard/server/ai-prompts.mjs:187-322`
- Modify: `dashboard/server/routes.mjs:433-470`
- Modify: `dashboard/test_server.mjs:55-120, 440-495`

**Interfaces:**
- Consumes: `validateA2uiSurface`, `buildA2uiCatalogPrompt` from `./a2ui-schema.mjs`
- Produces:
  - `generateLessonWithGeminiCli(...)` returns `{ title, a2ui, concepts, keyDifference, analogy, whenNot, explanation, beforeCode, afterCode, usageCode, codeExplanation, codeHighlights, meetingSentence, keyTerms, quiz, meta }` and throws if `a2ui === null` AND no legacy content exists.
  - `chatWithTutorGeminiCli(...)` returns `{ reply, example, a2ui }` (`a2ui` is validated surface or `null`).
  - `POST /api/ai-chat` persists `a2ui` on the saved tutor message inside `cache.lessons[lessonKey].chat[]`.

- [ ] **Step 1: Update `dashboard/test_server.mjs` with failing A2UI lesson, lab, failure-guard, and chat tests**

Update mock `aiRunner` and add assertions in `dashboard/test_server.mjs`:
- Mock lesson response returns `{ title, a2ui, keyTerms, quiz }` (with `Stack`, `MermaidDiagram`, `StepFlow`, `ConceptList`, `CodeDiff`, `Callout`) and verify `POST /api/ai-lesson` returns `lesson.a2ui.version === '0.8'`, preserves all valid components, and serves `lesson.a2ui` on 0-token cache hit.
- Verify `POST /api/ai-lesson` with `mode: 'lab'` sends lab A2UI guidance (`CodeDiff` + architecture diagram) and caches cleanly.
- Verify `POST /api/ai-lesson` when `aiRunner` returns `{ title: 'Broken', a2ui: { components: [{ id: 'x', type: 'EvilHtml', props: {} }] } }` (no valid A2UI and no legacy fields) returns HTTP `502` and does NOT persist a broken lesson to `ai-cache.json`.
- Mock `POST /api/ai-chat` returning `{ reply, example, a2ui }` with a `MermaidDiagram`, verify response includes `answer.a2ui`, and verify `GET /api/study-room` returns the persisted `a2ui` on `activeRoom.chat[1].a2ui`.

- [ ] **Step 2: Run `node dashboard/test_server.mjs` to verify new assertions fail**

Run: `node dashboard/test_server.mjs`
Expected: FAIL (`lesson.a2ui` undefined / chat `a2ui` not persisted)

- [ ] **Step 3: Update `dashboard/server/ai-prompts.mjs` and `dashboard/server/routes.mjs`**

- In `ai-prompts.mjs`:
  - Import `validateA2uiSurface`, `buildA2uiCatalogPrompt` from `./a2ui-schema.mjs`.
  - Update `generateLessonWithGeminiCli` prompt (for both `mode === 'lesson'` and `mode === 'lab'`) to request `{ title, a2ui, keyTerms, quiz }` using `buildA2uiCatalogPrompt({ compact: false })`.
  - Validate `raw.a2ui` via `validateA2uiSurface(raw.a2ui, ...)` while still normalizing any legacy fields (`concepts`, `beforeCode`, `afterCode`, `explanation`, etc.) if present.
  - Guard: if `!a2ui && !hasLegacyContent`, throw `new Error('AI returned an invalid lesson layout. Click Try again.')` so `POST /api/ai-lesson` returns `502` without writing to cache.
  - Update `chatWithTutorGeminiCli` prompt to request `{ reply, example, a2ui }` using `buildA2uiCatalogPrompt({ compact: true })`, instructing the model to set `a2ui: null` for simple text answers and include a focused 1–2 component A2UI surface (`MermaidDiagram`, `ComparisonTable`, `StepFlow`, or `DecisionTree`) whenever a visual helps or the user asks for one.
- In `routes.mjs`:
  - In `POST /api/ai-chat`, save `a2ui: answer.a2ui || null` on the persisted tutor message object inside `cache.lessons[body.lessonKey].chat`.

- [ ] **Step 4: Run `node dashboard/test_server.mjs` to verify all server tests pass**

Run: `node dashboard/test_server.mjs`
Expected: PASS

---

### Task 3: Zero-Dependency SVG Mermaid Engine

**Files:**
- Create: `dashboard/app/core/mermaid-svg.js`
- Modify: `dashboard/test_a2ui.mjs`

**Interfaces:**
- Consumes: `esc` from `./utils.js`
- Produces (`dashboard/app/core/mermaid-svg.js`):
  - `export function renderMermaidToSvg(code)` -> `{ ok: boolean, type: 'flowchart'|'sequence'|'state'|'unknown', svg: string, nodeCount: number }`

- [ ] **Step 1: Add failing Mermaid SVG tests to `dashboard/test_a2ui.mjs`**

Tests to include:
- `flowchart TD` with `[Box]`, `(Round)`, `{Decision}`, `[(DB)]`, `([Stadium])`, `-->|label|`, `-.->`, and `subgraph ... end` returns `{ ok: true, type: 'flowchart' }`, `nodeCount >= 4`, valid `<svg ...>...</svg>`, and subgraph title present.
- `flowchart LR` renders horizontal layout (`width > height` for a 4-node chain).
- **Cyclic flowchart** (`A --> B`, `B --> C`, `C --> A`) terminates immediately and returns `{ ok: true, nodeCount: 3 }`.
- `sequenceDiagram` with `participant`, `->>`, `-->>`, and self-call (`App->>App: Validate`) returns `{ ok: true, type: 'sequence' }` with lifelines and message labels.
- `stateDiagram-v2` with `[*] --> Draft`, `Draft --> Sent : submit`, `Sent --> [*]` returns `{ ok: true, type: 'state' }`.
- **XSS / XML escaping**: label containing `<script>alert(1)</script> & "x"` is escaped to `&lt;script&gt;` and `&amp;` with zero raw `<script>` tags in the returned SVG.
- Empty string or unsupported `gantt` syntax returns `{ ok: false, svg: '' }` without throwing.

- [ ] **Step 2: Run `node dashboard/test_a2ui.mjs` to verify Mermaid tests fail**

Run: `node dashboard/test_a2ui.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `./app/core/mermaid-svg.js`)

- [ ] **Step 3: Implement `dashboard/app/core/mermaid-svg.js`**

Implement clean, modular pure-JS parser + SVG emitter with:
- Shared XML/HTML escape via imported `esc` from `./utils.js` (and prefixed internal helper names so `buildClassicBundle` IIFE has zero collisions with `charts.js` or `utils.js`).
- **Flowchart parser & layered layout**: strips `%%` comments and `style`/`classDef` directives; parses `subgraph id [Label] ... end`, node shapes, chained arrows (`A --> B --> C`), dotted/thick arrows, and `|label|` / `-- label -->`; assigns topological ranks with cycle-safe Kahn/BFS traversal (back-edges routed cleanly with curved dashed/accent arcs); computes bounding boxes for subgraphs; emits responsive `<svg viewBox="0 0 W H" class="a2ui-mermaid-svg">` using CSS custom properties (`var(--bg-card)`, `var(--border-strong)`, `var(--accent)`, `var(--text-primary)`, `var(--text-muted)`).
- **Sequence diagram parser & layout**: parses `participant`/`actor` (with optional `as Alias`) and messages (`->>`, `-->>`, `->`, `-->`), auto-registers undeclared actors in order, renders top + bottom actor boxes, vertical dashed lifelines, horizontal arrows with markers, and loop-back arcs for self-calls.
- **State diagram parser**: normalizes `[*]` start/end sentinel circles, `state "Label" as Id`, and `A --> B : label` transitions, delegating layout to the layered SVG renderer with circle markers for `[*]`.

- [ ] **Step 4: Run `node dashboard/test_a2ui.mjs` to verify Task 3 passes**

Run: `node dashboard/test_a2ui.mjs`
Expected: PASS

---

### Task 4: A2UI Declarative Component Renderer

**Files:**
- Create: `dashboard/app/core/a2ui-renderer.js`
- Modify: `dashboard/test_a2ui.mjs`

**Interfaces:**
- Consumes: `esc`, `highlightCode` from `./utils.js`; `icon` from `./icons.js`; `renderMermaidToSvg` from `./mermaid-svg.js`
- Produces (`dashboard/app/core/a2ui-renderer.js`):
  - `export function renderA2uiSurface(surface, uiState = {}, options = {})` -> `string` (escaped HTML)
  - `export function findA2uiComponent(surface, componentId)` -> `object | null`

- [ ] **Step 1: Add failing A2UI renderer tests to `dashboard/test_a2ui.mjs`**

Tests to include:
- `renderA2uiSurface` renders all 8 component types (`Stack`, `MermaidDiagram`, `StepFlow`, `DecisionTree`, `ComparisonTable`, `ConceptList`, `CodeDiff`, `Callout`) cleanly into HTML.
- `StepFlow` respects active step index from `uiState["<surfaceId>:<componentId>"]` and emits `data-action="a2ui-step-set"` buttons.
- `DecisionTree` renders initial question + `data-action="a2ui-decision-pick"` options, and when `uiState` points to a leaf node ID, renders the `recommendation`, `reason`, and `data-action="a2ui-decision-reset"` button.
- `MermaidDiagram` renders `<svg` by default; when `uiState[key]?.showSource === true` OR when Mermaid code is unparseable, renders the escaped Mermaid source block.
- **XSS safety**: `<img src=x onerror=alert(1)>` in `Callout.body`, `ComparisonTable.rows`, `ConceptList.items`, and `StepFlow.steps` is always escaped (`&lt;img`).
- `findA2uiComponent(surface, id)` locates components cleanly and returns `null` for missing IDs.

- [ ] **Step 2: Run `node dashboard/test_a2ui.mjs` to verify renderer tests fail**

Run: `node dashboard/test_a2ui.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `./app/core/a2ui-renderer.js`)

- [ ] **Step 3: Implement `dashboard/app/core/a2ui-renderer.js`**

Implement clean, XSS-safe renderers for all 8 catalog types using Learning OS CSS primitives (`.card`, `.card-header`, `.grid-2`, `.table-wrap`, `.data-table`, `.code-panel`, `.quiz-code`, `.step-num`, `.badge`) plus dedicated `.a2ui-*` classes:
- `MermaidDiagram`: header with title + compact buttons `data-action="a2ui-mermaid-toggle"` (Diagram/Source) and `data-action="a2ui-copy-mermaid"`, SVG stage (`.a2ui-mermaid-stage`), optional caption.
- `StepFlow`: horizontal clickable stepper (`.a2ui-step-bar`), active detail card with optional `Input -> Output` pill and highlighted code snippet, Prev/Next buttons (`data-action="a2ui-step-set"`).
- `DecisionTree`: breadcrumb/back bar, question + clickable option cards (`data-action="a2ui-decision-pick"`), leaf recommendation card with `whenNot` warning and Reset button (`data-action="a2ui-decision-reset"`).
- `ComparisonTable`: responsive `.table-wrap` + `.data-table`.
- `ConceptList`: numbered B1 English concept cards matching existing Study Room clarity.
- `CodeDiff`: Before / After / Usage `.code-panel` blocks with `highlightCode()` and `data-action="a2ui-copy-code"`, plus numbered highlights.
- `Callout`: styled variants (`info`, `warning`, `success`, `quote`, `difference` 2-bullet contrast).
- `Stack`: vertical flex/grid stack or `.grid-2` when `columns === 2`; tracks visited IDs to prevent cycles even on untrusted input.
- Supports `options.compact = true` for Tutor Chat bubbles (lighter inset cards instead of full page `.card` borders).

- [ ] **Step 4: Run `node dashboard/test_a2ui.mjs` to verify Task 4 passes**

Run: `node dashboard/test_a2ui.mjs`
Expected: PASS

---

### Task 5: Study Room + Tutor Chat Wiring, Styles & Full Verification

**Files:**
- Modify: `dashboard/app/main.js:48-56`
- Modify: `dashboard/app/views/study-room.js:1-386`
- Modify: `dashboard/app/actions/ai-actions.js:403-625`
- Modify: `dashboard/styles.css:1100-1207`

**Interfaces:**
- Consumes: `renderA2uiSurface`, `findA2uiComponent` from `../core/a2ui-renderer.js`
- Produces: interactive Study Room + Tutor Chat A2UI surfaces, quick-prompt chips, and dark/light CSS styling.

- [ ] **Step 1: Add `ui.a2uiState = {}` in `dashboard/app/main.js`**

Initialize `a2uiState: {}` on `ui` so interactive A2UI widget state persists smoothly across `render()` calls during a session.

- [ ] **Step 2: Wire A2UI rendering & Tutor quick chips into `dashboard/app/views/study-room.js`**

- Import `renderA2uiSurface` from `../core/a2ui-renderer.js`.
- Update loading stage labels to mention composing interactive diagrams & components.
- If `lesson.a2ui` is present, render `renderA2uiSurface(lesson.a2ui, ui.a2uiState)` for the main lesson body (and add a subtle `A2UI` badge in the page header); if absent (legacy cached lesson), keep rendering the existing legacy sections untouched.
- In `chatHtml`, when `msg.a2ui` is present on a tutor reply, render `renderA2uiSurface(msg.a2ui, ui.a2uiState, { compact: true })` below the reply text.
- Add 3 compact quick-action chips above `#studyChatInput`:
  - `data-action="study-ask-chip" data-prompt="Draw a clear Mermaid diagram showing how the pieces in this topic connect."` -> **Draw diagram**
  - `data-action="study-ask-chip" data-prompt="Build a side-by-side comparison table of the key options or trade-offs in this topic."` -> **Compare**
  - `data-action="study-ask-chip" data-prompt="Walk me through a step-by-step interactive flow of what happens at runtime."` -> **Step-by-step**

- [ ] **Step 3: Wire A2UI interactive actions into `dashboard/app/actions/ai-actions.js`**

Import `findA2uiComponent` from `../core/a2ui-renderer.js` and add click handlers in `handleAiClick`:
- Helper `findSurfaceById(surfaceId)` checking `ui.studyRoom?.lesson?.a2ui` and `ui.studyRoom?.chat[].a2ui`.
- `a2ui-step-set`: updates `ui.a2uiState[key] = { step: Number(act.dataset.step) }` and calls `render()`.
- `a2ui-decision-pick`: pushes current node onto `history`, sets `nodeId = act.dataset.next`, calls `render()`.
- `a2ui-decision-reset`: resets to `startId` (or pops `history` if `data-mode="back"`), calls `render()`.
- `a2ui-mermaid-toggle`: toggles `ui.a2uiState[key].showSource`, calls `render()`.
- `a2ui-copy-mermaid`: looks up component via `findA2uiComponent`, copies `comp.props.code` via `copyText`, shows toast.
- `a2ui-copy-code`: looks up `CodeDiff` component via `findA2uiComponent`, copies `beforeCode`/`afterCode`/`usageCode`, shows toast.
- `study-ask-chip`: fills `#studyChatInput` with `act.dataset.prompt` and delegates directly to `handleAiClick('study-ask', act)`.
- In `study-ask` response handler: save `a2ui: ans.a2ui || null` on the pushed tutor chat entry, and pass A2UI component summaries into `lessonSummary` when `lesson.a2ui` exists so Tutor Chat always has context.

- [ ] **Step 4: Add A2UI & SVG Mermaid styles in `dashboard/styles.css`**

Add clean dark/light theme styles for `.a2ui-surface`, `.a2ui-mermaid-stage`, `.a2ui-mermaid-svg`, `.a2ui-step-bar`, `.a2ui-step-btn`, `.a2ui-decision-opts`, `.a2ui-callout-*`, `.a2ui-chip-row`, and responsive mobile wrapping (no overflow at `900×800` or `820px`).

- [ ] **Step 5: Run full automated verification & live browser QA**

1. Run `node dashboard/test_a2ui.mjs` -> Expected: PASS
2. Run `node dashboard/test_server.mjs` -> Expected: PASS (includes `buildClassicBundle` + `new Function(bundle)` IIFE collision check)
3. Start/verify local dashboard on `http://localhost:4173` and inspect Study Room in browser (Dark & Light mode, `1280×800` & `900×800`), verifying Mermaid SVG diagrams, interactive `StepFlow`, `DecisionTree`, `ComparisonTable`, Tutor Chat chips, and zero console errors.
4. Leave changes uncommitted for user review per workspace Git rules.

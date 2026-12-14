# A2UI Declarative Component Protocol for Learning OS — Design

**Date:** 2026-12-14
**Status:** Draft for user approval
**Repo:** `senior-engineering-handbook` (`/Users/oussama/Desktop/learning`)

---

## 1. Intent & Why

Today, Learning OS's AI CLI (`claude` / `agy`) returns a fixed, plain-text JSON template for every Study Room lesson (`concepts`, `beforeCode`, `afterCode`, `quiz`) and plain text (`reply`, `example`) for Tutor Chat. Every topic — whether it is Design Patterns, AWS VPC networking, PostgreSQL indexing, or RAG pipelines — gets rendered with the exact same static layout.

Visual topics need diagrams (`flowchart`, `sequenceDiagram`, `stateDiagram`), decision-heavy topics need clickable decision trees or comparison tables, and runtime/request topics need interactive step-by-step tracers.

Inspired by Google's **A2UI protocol** (used by Flutter GenUI), the AI CLI should act as a **UI composer** that outputs a declarative, flat component graph (`surfaceId`, `rootId`, `components[]`) referencing a strict client-owned catalog of safe, theme-matched learning components.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Declarative A2UI protocol (`v0.8` subset):** CLI emits a flat adjacency list of typed components (`{ version, surfaceId, rootId, components[] }`) validated on the server before caching or sending to the browser.
- **Topic-adaptive visual learning in Study Room:** Each generated lesson dynamically composes the 4–6 most effective visual/interactive components for the topic (e.g. a Mermaid architecture diagram + interactive `StepFlow` + `CodeDiff` + `Callout`), while preserving the existing Mastery Quiz, Vocabulary auto-add, study-hour logging, and `Finish & save` workflow.
- **Component-capable Tutor Chat:** Follow-up Tutor replies can include an optional mini A2UI surface (e.g. a Mermaid diagram, comparison table, or step flow) alongside text, plus 3 one-click prompt chips (`Draw diagram`, `Compare`, `Step-by-step`).
- **Zero-dependency SVG Mermaid renderer:** Render `flowchart` / `graph` (`TD`, `LR`), `sequenceDiagram`, and `stateDiagram-v2` directly to crisp dark/light-themed SVG with **Copy Mermaid** and **Source** toggle — no npm packages, no CDN calls, 100% Antigravity sidecar safe.
- **Client-side interactivity at 0 tokens:** Interactive widgets (`StepFlow`, `DecisionTree`, `CodeDiff` copy, `MermaidDiagram` source toggle) update purely in browser state without calling the CLI again.
- **Full caching & backward compatibility:** Generated A2UI surfaces are persisted inside `dashboard/data/ai-cache.json` (0 tokens on reload). Existing cached lessons without `a2ui` continue rendering cleanly without errors.

### Non-Goals
- Full Mermaid.js parity (Gantt charts, GitGraph, Pie charts, Mindmaps, Class/ER diagrams are out of scope).
- Arbitrary AI-generated HTML, CSS, or executable JavaScript.
- Converting non-Study-Room modals (30s cheat sheets, weak-point "Explain simpler", lab code reviews) to A2UI in this iteration (explicitly scoped to Study Room lessons + Tutor Chat).

### Anti-Goals (Failure Modes to Prevent)
- **Broken or ugly diagrams on minor LLM typos:** If the AI emits slightly messy Mermaid syntax, the diagram must gracefully recover or show a clean styled source fallback — never crash rendering or show raw error text.
- **XSS / unsafe HTML injection:** Every string from A2UI props MUST pass through `esc()` (or `highlightCode()` which escapes first). Never inject raw HTML from the model.
- **Token bloat:** The A2UI catalog prompt instructions must stay compact (~220–280 tokens) so `claude --safe-mode` and `agy` stay fast and low-token.
- **Breaking Antigravity sidecar (`buildClassicBundle`):** All new frontend files must be clean ES modules using relative imports (`./` / `../`) with zero external imports and no duplicate top-level symbol names when concatenated into an IIFE bundle.

---

## 3. Constraints

1. **Zero npm dependencies:** Pure Node.js backend + vanilla ES modules frontend (`dashboard/server/*`, `dashboard/app/*`).
2. **Dual runtime compatibility:** Must work identically on `http://localhost:4173` and inside the Antigravity sidecar plugin (`buildClassicBundle` in `dashboard/server/bundle.mjs`, where external CDN scripts may be blocked by CSP).
3. **Theme parity:** All A2UI components and SVGs must use existing CSS custom properties (`--bg-inset`, `--bg-card`, `--border-default`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--accent-soft`, `--success`, `--warning`, `--danger`) so both dark and light themes look native.
4. **Disk cache bounds:** `ai-cache.json` already enforces LRU caps (60 lessons); server validation must also cap component count (max 24 components per surface) and string lengths so cache files stay small and fast.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **A. Real A2UI Protocol + Built-in Zero-Dependency SVG Mermaid & Interactive Widgets** | Flat `components[]` A2UI graph validated server-side + 8 safe learning components + native JS SVG renderer for `flowchart`, `sequenceDiagram`, `stateDiagram`. | Zero dependencies, <5ms render, 100% sidecar/offline safe, resilient parser, authentic A2UI architecture. Does not cover exotic Mermaid types (Gantt/Pie). | **Selected** |
| **B. A2UI Protocol + Vendored `mermaid.min.js`** | Same A2UI catalog, but bundles official ~2.7 MB `mermaid.min.js`. | Full Mermaid syntax coverage, but bloats public repo, breaks zero-dependency design, slows sidecar bundle, and Mermaid crashes on small LLM typos. | Rejected |
| **C. Fixed Template + Optional `mermaid` / `table` Fields** | Keep static Study Room layout and bolt on 2 extra JSON fields. | Smallest change, but not true A2UI — AI cannot compose interactive `StepFlow` or `DecisionTree` components or dynamic layouts. | Rejected |

---

## 5. Architecture & Protocol Design

### 5.1 Wire Format (A2UI v0.8 Subset)

Every A2UI payload stored in `lesson.a2ui` (and optional `chatMessage.a2ui`) follows this exact flat adjacency-list shape:

```json
{
  "version": "0.8",
  "surfaceId": "lesson-week4-patterns",
  "rootId": "root",
  "components": [
    {
      "id": "root",
      "type": "Stack",
      "props": { "gap": "md" },
      "children": ["diag-1", "flow-1", "cmp-1", "code-1", "tip-1"]
    },
    {
      "id": "diag-1",
      "type": "MermaidDiagram",
      "props": {
        "title": "How Strategy + Decorator + Factory Connect",
        "caption": "Controller asks Factory, gets a Logging Decorator wrapping the chosen Adapter.",
        "code": "flowchart LR\n  Ctrl[Controller] --> Fac[LlmProviderFactory]\n  Fac --> Dec[LoggingLlmProvider]\n  Dec --> Adp[GeminiAdapter]\n  Adp --> SDK[(Gemini API)]"
      }
    }
  ]
}
```

### 5.2 Whitelisted Component Catalog (8 Components)

Only these 8 component types are accepted by `a2ui-schema.mjs` and rendered by `a2ui-renderer.js`. Unknown types are silently stripped during server validation.

1. **`Stack`** (layout container)
   - `props`: `{ gap?: "sm" | "md" | "lg", columns?: 1 | 2 }`
   - `children`: `string[]` (ordered child component IDs; rendered in a vertical stack or responsive 2-column `.grid-2` when `columns === 2`).
2. **`MermaidDiagram`** (visual diagram)
   - `props`: `{ title: string, caption?: string, code: string }`
   - Renders `flowchart`/`graph` (`TD`/`TB`/`LR`/`RL`), `sequenceDiagram`, or `stateDiagram`/`stateDiagram-v2` into inline themed SVG via `dashboard/app/core/mermaid-svg.js`.
   - Includes header actions: **Source / Diagram** toggle button and **Copy Mermaid** button.
   - If the parser cannot extract at least 1 valid node/message, falls back cleanly to a styled code block showing the Mermaid source with a note.
3. **`StepFlow`** (interactive clickable walkthrough)
   - `props`: `{ title: string, subtitle?: string, steps: [{ label: string, detail: string, io?: string, code?: string }] }` (2–7 steps).
   - Client renders a horizontal clickable step bar (`1 -> 2 -> 3 ...`) + **Prev / Next** buttons + detail panel for the active step showing `detail`, optional `io` badge (`Input -> Output`), and optional short highlighted `code` snippet.
   - Active step index lives in client `ui.a2uiState["<surfaceId>:<componentId>"]` (default `0`).
4. **`DecisionTree`** (interactive scenario chooser)
   - `props`: `{ title: string, subtitle?: string, startId: string, nodes: [{ id: string, question?: string, options?: [{ label: string, nextId: string }], recommendation?: string, reason?: string, whenNot?: string }] }` (2–10 nodes).
   - Client displays the current question with clickable option buttons; clicking an option advances to `nextId` (pushing breadcrumb history + a **Reset / Back** button). Reaching a leaf node renders the `recommendation`, `reason`, and optional `whenNot` highlight card.
5. **`ComparisonTable`** (structured side-by-side matrix)
   - `props`: `{ title: string, subtitle?: string, columns: string[], rows: [{ cells: string[], highlight?: string }] }` (2–5 columns, 2–8 rows).
   - Renders inside `.table-wrap` using existing `.data-table` styling so it stays responsive without horizontal page overflow.
6. **`ConceptList`** (plain-English concept cards)
   - `props`: `{ title?: string, subtitle?: string, items: [{ name: string, tagline?: string, simpleMeaning: string, realLife?: string, inYourApp?: string }] }` (1–5 items).
   - Preserves the high-clarity B1 English concept card style already loved in Study Room.
7. **`CodeDiff`** (Before vs. After + Usage)
   - `props`: `{ title?: string, explanation?: string, beforeCode?: string, afterCode?: string, usageCode?: string, highlights?: string[] }`
   - Uses existing `highlightCode()` + Copy buttons (copying directly from the A2UI component prop by `surfaceId` + `componentId` + `which`).
8. **`Callout`** (focused rule / warning / meeting phrase)
   - `props`: `{ variant: "info" | "warning" | "success" | "quote" | "difference", title: string, body?: string, left?: string, right?: string }`
   - Covers "The One Difference You Must Remember" (`difference`), "When NOT to use" (`warning`), and "Sentence to say in a meeting" (`quote`).

### 5.3 Server Validation & Sanitization (`dashboard/server/a2ui-schema.mjs`)

- Exports `validateA2uiSurface(rawSurface, fallbackSurfaceId)` and `buildA2uiCatalogPrompt({ compact })`.
- Validation rules:
  - Must have `components` array with `1..24` items.
  - Deduplicates component IDs, drops unknown `type` values, sanitizes and clamps all string props (e.g. `code` max 3500 chars for Mermaid, 8000 chars for `CodeDiff`, text fields 120–700 chars).
  - Resolves `rootId` (falls back to first `Stack` or creates a synthetic `Stack` wrapping all top-level valid components if `rootId` is missing).
  - Prevents cycles during tree traversal (max recursion depth = 4).
  - Returns `null` if zero valid non-container components remain, triggering graceful fallback.

### 5.4 Prompt Updates (`dashboard/server/ai-prompts.mjs`)

1. **`generateLessonWithGeminiCli`** (covers BOTH `mode === 'lesson'` and `mode === 'lab'`):
   - Instructs the CLI to return `{ title, a2ui, keyTerms, quiz }` where `a2ui` is a valid A2UI `v0.8` surface choosing **4 to 6 components** best suited to the topic:
     - For **`mode === 'lesson'`**: always include `ConceptList` (or `ComparisonTable` when comparing concepts) so plain B1 English clarity is never lost; include **at least one visual/interactive component** (`MermaidDiagram`, `StepFlow`, or `DecisionTree`) tailored to the topic (e.g. `MermaidDiagram` for architecture/AWS/RAG/event flows; `StepFlow` for request/execution lifecycles; `DecisionTree` for pattern/service choices); include `CodeDiff` for coding/architecture topics (PHP 8.2+/Symfony 7 or Python 3.12+ matching the track) and `Callout` for "When NOT to use" + "Meeting sentence".
     - For **`mode === 'lab'` (Build guide)** *(builder call)*: also uses A2UI, requiring an architecture `MermaidDiagram` or build-order `StepFlow`, a mandatory `CodeDiff` (complete messy starter `beforeCode`, complete clean Senior `afterCode`, and `usageCode`), and a `Callout` for key edge cases / acceptance checks.
   - Keeps `keyTerms` and `quiz` as top-level structured fields so Study Room's existing mastery quiz -> auto weak-point capture and vocabulary auto-add on **Finish & save** work identically with zero regressions.
   - **Failure / empty-lesson guard** *(builder call)*: if `validateA2uiSurface` returns `null`, first check if the model accidentally returned legacy fields (`concepts`, `explanation`, `beforeCode`, `afterCode`) and preserve them for fallback rendering; if BOTH `a2ui` is `null` AND no legacy content exists, throw an error so `POST /api/ai-lesson` returns `502` and **never** caches an empty broken lesson in `ai-cache.json`.
2. **`chatWithTutorGeminiCli`**:
   - Extends the JSON response schema to `{ reply, example, a2ui }`, where `a2ui` is **optional** (`null` for simple 2-sentence text questions to save tokens, or a 1–2 component A2UI surface when a visual diagram, comparison table, or step flow makes the answer clearer — or when the user clicks a quick chip).
   - Persists `a2ui` inside `cache.lessons[lessonKey].chat[]` so reloading the Study Room restores all chat diagrams at 0 tokens.

### 5.5 Frontend Rendering & Interaction (`dashboard/app/`)

- **New file `dashboard/app/core/mermaid-svg.js`**:
  - Zero-dependency Mermaid parser + SVG layout engine supporting:
    1. **`flowchart` / `graph`** (`TD`, `TB`, `LR`, `RL`): parses node shapes `[Rect]`, `(Rounded)`, `{Diamond}`, `[(Database)]`, `([Stadium])`, edge styles (`-->`, `-.->`, `==>`), edge labels (`-->|label|` and `-- label -->`), and `subgraph Title ... end` groups. Uses layered topological layout (BFS rank assignment + clean horizontal/vertical spacing + curved/orthogonal SVG paths with arrowheads).
    2. **`sequenceDiagram`**: parses `participant`/`actor` declarations and messages (`->>`, `-->>`, `->`, `-->`) with lifelines, actor boxes, numbered/labeled message arrows, and self-calls.
    3. **`stateDiagram` / `stateDiagram-v2`**: parses `[*]` start/end circles, state nodes, transitions `A --> B : label`, and renders using the layered SVG layout.
  - All SVG colors reference CSS variables (`var(--bg-card)`, `var(--border-strong)`, `var(--text-primary)`, `var(--accent)`, etc.) so switching dark/light theme updates diagrams immediately without re-rendering.
- **New file `dashboard/app/core/a2ui-renderer.js`**:
  - Exports `renderA2uiSurface(surface, uiState, options)` returning safe escaped HTML.
  - Renders each catalog component with consistent Learning OS `.card` / `.inset-row` aesthetics.
  - Exposes helper `findA2uiComponent(surface, componentId)` so click handlers (`a2ui-step-set`, `a2ui-decision-pick`, `a2ui-decision-reset`, `a2ui-mermaid-toggle`, `a2ui-copy-code`) work uniformly in both Study Room lessons and Tutor Chat bubbles.
- **Updates to `dashboard/app/views/study-room.js`**:
  - If `lesson.a2ui` exists, renders `renderA2uiSurface(lesson.a2ui, ui.a2uiState)` for the main lesson body; otherwise falls back to the legacy template so existing cached lessons keep working untouched.
  - In Tutor Chat messages, renders `renderA2uiSurface(msg.a2ui, ui.a2uiState, { compact: true })` below the tutor reply when present.
  - Adds 3 compact quick-prompt chips above the Tutor Chat input: **Draw diagram**, **Compare**, **Step-by-step** (clicking sends a targeted prompt asking the tutor for that visual component on the current lesson).
- **Updates to `dashboard/app/actions/ai-actions.js` & `dashboard/app/main.js`**:
  - Adds `ui.a2uiState = {}` and handles A2UI interactive actions (`a2ui-step-set`, `a2ui-decision-pick`, `a2ui-decision-reset`, `a2ui-mermaid-toggle`, `a2ui-copy-mermaid`, `a2ui-copy-code`, `study-ask-chip`).

---

## 6. Verification Plan

1. **Automated Node tests (`dashboard/test_server.mjs`):**
   - `validateA2uiSurface`: accepts valid 8-type graph, strips unknown component types, breaks circular `children`, clamps oversized fields, handles missing `rootId`.
   - `POST /api/ai-lesson` & `POST /api/ai-chat`: stores and reloads `a2ui` surfaces from `ai-cache.json` (0-token cache hit preserves `a2ui`).
   - `buildClassicBundle`: compiles cleanly with all new frontend modules (`mermaid-svg.js`, `a2ui-renderer.js`) and has zero syntax errors (`new Function(bundle)` check).
   - Pure unit assertions on `mermaid-svg.js` parsing `flowchart TD`, `flowchart LR` with `subgraph`, `sequenceDiagram`, `stateDiagram-v2`, and invalid syntax fallback.
2. **Live browser QA:**
   - Open Study Room in both Dark and Light themes at `1280×800` and `900×800`, test clicking `StepFlow` steps, `DecisionTree` branches, `MermaidDiagram` Source/Copy toggle, and Tutor Chat quick chips.

---

## 7. Left to the Builder

- Exact SVG padding, font sizes, node dimensions, and arrow bezier curves in `mermaid-svg.js`.
- Exact CSS class names and animations in `dashboard/styles.css`.
- Exact compact wording of the A2UI catalog prompt in `a2ui-schema.mjs` (must stay under ~280 tokens).

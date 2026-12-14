import { esc, highlightCode } from './utils.js';
import { icon } from './icons.js';
import { renderMermaidToSvg } from './mermaid-svg.js';

export function findA2uiComponent(surface, componentId) {
  if (!surface || !Array.isArray(surface.components) || !componentId) return null;
  return surface.components.find((c) => c && c.id === componentId) || null;
}

function _a2uiCardWrap(innerHtml, compact) {
  return compact
    ? `<div class="a2ui-compact-card">${innerHtml}</div>`
    : `<section class="card a2ui-card">${innerHtml}</section>`;
}

function _a2uiRenderMermaid(comp, surfaceId, state, compact) {
  const p = comp.props || {};
  const showSource = Boolean(state?.showSource);
  const rendered = showSource ? { ok: false, svg: '' } : renderMermaidToSvg(p.code || '');
  const diagramOk = !showSource && rendered.ok;

  const body = diagramOk
    ? `<div class="a2ui-mermaid-stage">${rendered.svg}</div>`
    : `<pre class="quiz-code a2ui-mermaid-src">${esc(p.code || '')}</pre>${
        !showSource && !rendered.ok
          ? '<div class="text-muted" style="font-size:11.5px;margin-top:6px;">Showing Mermaid source (unsupported diagram syntax).</div>'
          : ''
      }`;

  const inner = `
    <div class="card-header" style="${compact ? 'margin-bottom:10px;' : ''}">
      <div>
        <h2 class="card-title">${icon('layers', 15)} ${esc(p.title || 'Architecture diagram')}</h2>
        ${p.caption ? `<div class="card-subtitle">${esc(p.caption)}</div>` : ''}
      </div>
      <div class="a2ui-header-actions">
        <button class="btn btn-xs" type="button" data-action="a2ui-mermaid-toggle" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}">
          ${showSource ? 'Diagram' : 'Source'}
        </button>
        <button class="icon-btn" type="button" data-action="a2ui-copy-mermaid" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" title="Copy Mermaid code" aria-label="Copy Mermaid code">
          ${icon('copy', 14)}
        </button>
      </div>
    </div>
    ${body}
  `;
  return _a2uiCardWrap(inner, compact);
}

function _a2uiRenderStepFlow(comp, surfaceId, state, compact) {
  const p = comp.props || {};
  const steps = Array.isArray(p.steps) ? p.steps : [];
  if (steps.length === 0) return '';

  const rawIdx = Number.isInteger(state?.step) ? state.step : 0;
  const activeIdx = Math.max(0, Math.min(steps.length - 1, rawIdx));
  const cur = steps[activeIdx];

  const barHtml = steps
    .map((st, idx) => {
      const cls = idx === activeIdx ? 'is-active' : idx < activeIdx ? 'is-visited' : '';
      return `
        <button class="a2ui-step-btn ${cls}" type="button" data-action="a2ui-step-set" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" data-step="${idx}">
          <span class="a2ui-step-index">${idx + 1}</span>
          <span class="a2ui-step-label">${esc(st.label)}</span>
        </button>
      `;
    })
    .join('');

  const inner = `
    <div class="card-header" style="${compact ? 'margin-bottom:10px;' : ''}">
      <div>
        <h2 class="card-title">${icon('activity', 15)} ${esc(p.title || 'Step-by-step flow')}</h2>
        ${p.subtitle ? `<div class="card-subtitle">${esc(p.subtitle)}</div>` : ''}
      </div>
      <span class="mono text-muted" style="font-size:12px;">Step ${activeIdx + 1} / ${steps.length}</span>
    </div>
    <div class="a2ui-step-bar" role="tablist">${barHtml}</div>
    <div class="a2ui-step-panel">
      <div class="a2ui-step-panel-head">
        <strong>${activeIdx + 1}. ${esc(cur.label)}</strong>
        ${cur.io ? `<span class="badge badge-accent mono">${esc(cur.io)}</span>` : ''}
      </div>
      <div class="a2ui-step-detail">${esc(cur.detail)}</div>
      ${cur.code ? `<pre class="quiz-code" style="margin:10px 0 0;">${highlightCode(cur.code)}</pre>` : ''}
      <div class="a2ui-step-nav">
        <button class="btn btn-xs" type="button" data-action="a2ui-step-set" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" data-step="${activeIdx - 1}" ${activeIdx <= 0 ? 'disabled' : ''}>&larr; Prev</button>
        <button class="btn btn-xs btn-primary" type="button" data-action="a2ui-step-set" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" data-step="${activeIdx + 1}" ${activeIdx >= steps.length - 1 ? 'disabled' : ''}>Next &rarr;</button>
      </div>
    </div>
  `;
  return _a2uiCardWrap(inner, compact);
}

function _a2uiRenderDecisionTree(comp, surfaceId, state, compact) {
  const p = comp.props || {};
  const nodes = Array.isArray(p.nodes) ? p.nodes : [];
  if (nodes.length === 0) return '';

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const startId = nodeMap.has(p.startId) ? p.startId : nodes[0].id;
  const activeId = state?.nodeId && nodeMap.has(state.nodeId) ? state.nodeId : startId;
  const history = Array.isArray(state?.history) ? state.history : [];
  const node = nodeMap.get(activeId);

  const isLeaf = Boolean(node.recommendation) && (!node.options || node.options.length === 0);

  const bodyHtml = isLeaf
    ? `
      <div class="a2ui-decision-result">
        <div class="a2ui-decision-badge">${icon('checkCircle', 14)} Recommended</div>
        <div class="a2ui-decision-title">${esc(node.recommendation)}</div>
        ${node.reason ? `<div class="a2ui-decision-reason">${esc(node.reason)}</div>` : ''}
        ${
          node.whenNot
            ? `<div class="a2ui-decision-trap"><strong>Watch out:</strong> ${esc(node.whenNot)}</div>`
            : ''
        }
      </div>
    `
    : `
      <div class="a2ui-decision-question">${esc(node.question || node.recommendation || 'Choose a scenario:')}</div>
      <div class="a2ui-decision-opts">
        ${(node.options || [])
          .map(
            (opt) => `
          <button class="a2ui-decision-opt" type="button" data-action="a2ui-decision-pick" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" data-current="${esc(node.id)}" data-next="${esc(opt.nextId)}">
            <span>${esc(opt.label)}</span>
            ${icon('arrowRight', 14)}
          </button>
        `
          )
          .join('')}
      </div>
    `;

  const inner = `
    <div class="card-header" style="${compact ? 'margin-bottom:10px;' : ''}">
      <div>
        <h2 class="card-title">${icon('target', 15)} ${esc(p.title || 'Which one should I use?')}</h2>
        ${p.subtitle ? `<div class="card-subtitle">${esc(p.subtitle)}</div>` : ''}
      </div>
      ${
        history.length > 0 || activeId !== startId
          ? `<div class="a2ui-header-actions">
               ${
                 history.length > 0
                   ? `<button class="btn btn-xs" type="button" data-action="a2ui-decision-reset" data-mode="back" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}">&larr; Back</button>`
                   : ''
               }
               <button class="btn btn-xs" type="button" data-action="a2ui-decision-reset" data-mode="reset" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}">Reset</button>
             </div>`
          : ''
      }
    </div>
    ${bodyHtml}
  `;
  return _a2uiCardWrap(inner, compact);
}

function _a2uiRenderComparisonTable(comp, compact) {
  const p = comp.props || {};
  const cols = Array.isArray(p.columns) ? p.columns : [];
  const rows = Array.isArray(p.rows) ? p.rows : [];
  if (cols.length < 2 || rows.length === 0) return '';

  const inner = `
    <div class="card-header" style="${compact ? 'margin-bottom:10px;' : ''}">
      <div>
        <h2 class="card-title">${icon('dashboard', 15)} ${esc(p.title || 'Comparison')}</h2>
        ${p.subtitle ? `<div class="card-subtitle">${esc(p.subtitle)}</div>` : ''}
      </div>
    </div>
    <div class="table-wrap">
      <table class="data-table a2ui-table">
        <thead>
          <tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rows
            .map((r) => {
              const rowCls = r.highlight ? `a2ui-row-${esc(r.highlight)}` : '';
              return `<tr class="${rowCls}">${(r.cells || [])
                .map((cell, ci) =>
                  ci === 0
                    ? `<td><strong style="color:var(--text-primary);">${esc(cell)}</strong></td>`
                    : `<td>${esc(cell)}</td>`
                )
                .join('')}</tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;
  return _a2uiCardWrap(inner, compact);
}

function _a2uiRenderConceptList(comp, compact) {
  const p = comp.props || {};
  const items = Array.isArray(p.items) ? p.items : [];
  if (items.length === 0) return '';

  const inner = `
    <div class="card-header" style="${compact ? 'margin-bottom:10px;' : ''}">
      <div>
        <h2 class="card-title">${icon('bookOpen', 15)} ${esc(p.title || 'Step-by-step guide in plain English')}</h2>
        ${p.subtitle ? `<div class="card-subtitle">${esc(p.subtitle)}</div>` : ''}
      </div>
    </div>
    <div style="display:grid;gap:12px;">
      ${items
        .map(
          (c, i) => `
        <div class="a2ui-concept-item">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
            <span class="step-num">${i + 1}</span>
            <strong style="font-size:15px;color:var(--text-primary);">${esc(c.name)}</strong>
            ${c.tagline ? `<span class="badge badge-accent">${esc(c.tagline)}</span>` : ''}
          </div>
          <div style="display:grid;gap:6px;padding-left:34px;font-size:13.5px;line-height:1.56;">
            <div style="color:var(--text-primary);"><strong>Simple meaning:</strong> ${esc(c.simpleMeaning)}</div>
            ${c.realLife ? `<div style="color:var(--text-secondary);"><strong>Real life:</strong> ${esc(c.realLife)}</div>` : ''}
            ${c.inYourApp ? `<div style="color:var(--accent);"><strong>In your app:</strong> ${esc(c.inYourApp)}</div>` : ''}
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;
  return _a2uiCardWrap(inner, compact);
}

function _a2uiRenderCodeDiff(comp, surfaceId, compact) {
  const p = comp.props || {};
  if (!p.beforeCode && !p.afterCode && !p.usageCode) return '';

  const inner = `
    <div class="card-header" style="${compact ? 'margin-bottom:10px;' : ''}">
      <div>
        <h2 class="card-title">${icon('code', 15)} ${esc(p.title || 'Complete code example (Before vs. After)')}</h2>
        ${p.explanation ? `<div class="card-subtitle">${esc(p.explanation)}</div>` : ''}
      </div>
    </div>
    <div style="display:grid;gap:14px;">
      ${
        p.beforeCode
          ? `<div class="code-panel">
               <div class="code-panel-head">
                 <span class="badge badge-danger">Before &middot; Messy</span>
                 <button class="btn btn-xs" type="button" data-action="a2ui-copy-code" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" data-which="before">${icon('copy', 12)} Copy</button>
               </div>
               <pre class="quiz-code">${highlightCode(p.beforeCode)}</pre>
             </div>`
          : ''
      }
      ${
        p.afterCode
          ? `<div class="code-panel">
               <div class="code-panel-head">
                 <span class="badge badge-success">After &middot; Clean Senior Pattern</span>
                 <button class="btn btn-xs" type="button" data-action="a2ui-copy-code" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" data-which="after">${icon('copy', 12)} Copy</button>
               </div>
               <pre class="quiz-code">${highlightCode(p.afterCode)}</pre>
             </div>`
          : ''
      }
      ${
        p.usageCode
          ? `<div class="code-panel">
               <div class="code-panel-head">
                 <span class="badge badge-accent">How you call it</span>
                 <button class="btn btn-xs" type="button" data-action="a2ui-copy-code" data-surface="${esc(surfaceId)}" data-comp="${esc(comp.id)}" data-which="usage">${icon('copy', 12)} Copy</button>
               </div>
               <pre class="quiz-code">${highlightCode(p.usageCode)}</pre>
             </div>`
          : ''
      }
    </div>
    ${
      Array.isArray(p.highlights) && p.highlights.length
        ? `<div style="display:grid;gap:8px;margin-top:14px;">
             ${p.highlights
               .map(
                 (h, i) => `
               <div class="step-item" style="padding:10px 13px;">
                 <span class="step-num" style="width:20px;height:20px;font-size:10.5px;">${i + 1}</span>
                 <div style="font-size:13px;color:var(--text-secondary);line-height:1.5;">${esc(h)}</div>
               </div>
             `
               )
               .join('')}
           </div>`
        : ''
    }
  `;
  return _a2uiCardWrap(inner, compact);
}

function _a2uiRenderCallout(comp) {
  const p = comp.props || {};
  const variant = ['info', 'warning', 'success', 'quote', 'difference'].includes(p.variant)
    ? p.variant
    : 'info';

  if (variant === 'difference' && (p.left || p.right)) {
    return `
      <div class="a2ui-callout a2ui-callout-difference">
        <div class="a2ui-callout-title">${esc(p.title || 'The One Difference You Must Remember')}</div>
        ${p.left ? `<div class="a2ui-callout-line">&bull; ${esc(p.left)}</div>` : ''}
        ${p.right ? `<div class="a2ui-callout-line">&bull; ${esc(p.right)}</div>` : ''}
      </div>
    `;
  }

  return `
    <div class="a2ui-callout a2ui-callout-${esc(variant)}">
      ${p.title ? `<div class="a2ui-callout-title">${esc(p.title)}</div>` : ''}
      <div class="a2ui-callout-body">${variant === 'quote' ? `"${esc(p.body || '')}"` : esc(p.body || '')}</div>
    </div>
  `;
}

export function renderA2uiSurface(surface, uiState = {}, options = {}) {
  if (!surface || !Array.isArray(surface.components) || surface.components.length === 0) return '';
  const compact = Boolean(options.compact);
  const surfaceId = String(surface.surfaceId || 'surface');
  const byId = new Map(surface.components.map((c) => [c.id, c]));
  const rootId = surface.rootId && byId.has(surface.rootId) ? surface.rootId : surface.components[0].id;

  function renderNode(id, depth, ancestors) {
    if (depth > 4 || ancestors.has(id)) return '';
    const comp = byId.get(id);
    if (!comp) return '';

    const stateKey = `${surfaceId}:${comp.id}`;
    const compState = uiState[stateKey] || null;

    switch (comp.type) {
      case 'Stack': {
        const nextAnc = new Set(ancestors);
        nextAnc.add(id);
        const childHtml = (comp.children || [])
          .map((cid) => renderNode(cid, depth + 1, nextAnc))
          .filter(Boolean)
          .join('');
        if (!childHtml) return '';
        const gap = comp.props?.gap === 'sm' ? '10px' : comp.props?.gap === 'lg' ? '22px' : '16px';
        const cls = comp.props?.columns === 2 ? 'a2ui-stack grid-2' : 'a2ui-stack';
        return `<div class="${cls}" style="gap:${gap};">${childHtml}</div>`;
      }
      case 'MermaidDiagram':
        return _a2uiRenderMermaid(comp, surfaceId, compState, compact);
      case 'StepFlow':
        return _a2uiRenderStepFlow(comp, surfaceId, compState, compact);
      case 'DecisionTree':
        return _a2uiRenderDecisionTree(comp, surfaceId, compState, compact);
      case 'ComparisonTable':
        return _a2uiRenderComparisonTable(comp, compact);
      case 'ConceptList':
        return _a2uiRenderConceptList(comp, compact);
      case 'CodeDiff':
        return _a2uiRenderCodeDiff(comp, surfaceId, compact);
      case 'Callout':
        return _a2uiRenderCallout(comp);
      default:
        return '';
    }
  }

  const content = renderNode(rootId, 0, new Set());
  if (!content) return '';
  return `<div class="a2ui-surface ${compact ? 'is-compact' : ''}" data-a2ui-surface="${esc(surfaceId)}">${content}</div>`;
}

function _a2uiSlideShortLabel(comp, idx) {
  const map = {
    MermaidDiagram: 'Diagram',
    StepFlow: 'Step flow',
    DecisionTree: 'Decision tree',
    ComparisonTable: 'Compare',
    ConceptList: 'Concepts',
    CodeDiff: 'Code',
    Callout: comp.props?.variant === 'quote' ? 'Meeting phrase' : comp.props?.variant === 'warning' ? 'Watch out' : 'Key rule',
    Stack: `Section ${idx + 1}`,
  };
  const title = String(comp.props?.title || '').trim();
  if (title && title.length <= 26) return title;
  return map[comp.type] || `Slide ${idx + 1}`;
}

export function getA2uiTopLevelSlides(surface, uiState = {}) {
  if (!surface || !Array.isArray(surface.components) || surface.components.length === 0) return [];
  const byId = new Map(surface.components.map((c) => [c.id, c]));
  const root = byId.get(surface.rootId) || surface.components[0];
  const slideIds = root?.type === 'Stack' && Array.isArray(root.children) && root.children.length
    ? root.children
    : [root.id];

  const slides = [];
  for (let i = 0; i < slideIds.length; i++) {
    const cid = slideIds[i];
    const comp = byId.get(cid);
    if (!comp) continue;
    const subSurface = {
      version: surface.version || '0.8',
      surfaceId: surface.surfaceId || 'surface',
      rootId: cid,
      components: surface.components,
    };
    const html = renderA2uiSurface(subSurface, uiState);
    if (!html) continue;
    slides.push({
      id: cid,
      type: comp.type,
      label: _a2uiSlideShortLabel(comp, slides.length),
      title: String(comp.props?.title || _a2uiSlideShortLabel(comp, slides.length)),
      html,
    });
  }
  return slides;
}

export function parseExampleToA2ui(example, surfaceId = 'chat-ex') {
  const raw = String(example || '').replace(/\r\n/g, '\n').trim();
  if (!raw) return null;

  // 1. Fenced ```mermaid ... ``` or unfenced Mermaid syntax
  const fencedMmd = raw.match(/```mermaid\s*\n([\s\S]*?)```/i);
  const candidateMmd = fencedMmd ? fencedMmd[1].trim() : raw;
  if (/^(?:flowchart|graph)\s+(?:TD|TB|LR|RL)\b|^sequenceDiagram\b|^stateDiagram(?:-v2)?\b/im.test(candidateMmd)) {
    const check = renderMermaidToSvg(candidateMmd);
    if (check.ok) {
      return {
        version: '0.8',
        surfaceId,
        rootId: 'root',
        components: [
          { id: 'root', type: 'Stack', props: { gap: 'sm', columns: 1 }, children: ['auto-diag'] },
          {
            id: 'auto-diag',
            type: 'MermaidDiagram',
            props: {
              title: check.type === 'sequence' ? 'Sequence diagram' : check.type === 'state' ? 'State diagram' : 'Architecture diagram',
              caption: '',
              code: candidateMmd,
            },
          },
        ],
      };
    }
  }

  // 2. Markdown pipe table (| Col | Col | \n |---|---| \n | val | val |)
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  const sepIdx = lines.findIndex((l) => /^\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(l));
  if (sepIdx >= 1 && sepIdx < lines.length - 1) {
    const parseRow = (line) =>
      line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());
    const columns = parseRow(lines[sepIdx - 1]).filter(Boolean);
    if (columns.length >= 2) {
      const rows = [];
      for (let i = sepIdx + 1; i < lines.length; i++) {
        if (!lines[i].includes('|')) break;
        const cells = parseRow(lines[i]);
        if (cells.some(Boolean)) {
          rows.push({ cells: columns.map((_, ci) => cells[ci] || ''), highlight: '' });
        }
      }
      if (rows.length >= 1) {
        return {
          version: '0.8',
          surfaceId,
          rootId: 'root',
          components: [
            { id: 'root', type: 'Stack', props: { gap: 'sm', columns: 1 }, children: ['auto-table'] },
            {
              id: 'auto-table',
              type: 'ComparisonTable',
              props: { title: 'Comparison', subtitle: '', columns, rows },
            },
          ],
        };
      }
    }
  }

  return null;
}

export function renderFormattedExample(example, surfaceId, uiState = {}) {
  const raw = String(example || '').replace(/\r\n/g, '\n').trim();
  if (!raw) return '';

  const autoSurface = parseExampleToA2ui(raw, surfaceId);
  if (autoSurface) {
    return renderA2uiSurface(autoSurface, uiState, { compact: true });
  }

  // Strip optional markdown code fences ```php ... ``` so code displays cleanly
  const fenceMatch = raw.match(/^```([a-zA-Z0-9_-]*)\s*\n([\s\S]*?)```$/);
  const lang = fenceMatch && fenceMatch[1] ? fenceMatch[1].toUpperCase() : 'Code example';
  const code = fenceMatch ? fenceMatch[2].trim() : raw;

  return `
    <div class="code-panel" style="margin-top:8px;">
      <div class="code-panel-head">
        <span class="badge badge-accent">${esc(lang)}</span>
        <button class="btn btn-xs" type="button" data-action="a2ui-copy-example" data-surface="${esc(surfaceId)}">${icon('copy', 12)} Copy</button>
      </div>
      <pre class="quiz-code">${highlightCode(code)}</pre>
    </div>
  `;
}

export const A2UI_VERSION = '0.8';

export const A2UI_CATALOG_TYPES = [
  'Stack',
  'MermaidDiagram',
  'StepFlow',
  'DecisionTree',
  'ComparisonTable',
  'ConceptList',
  'CodeDiff',
  'Callout',
];

const MAX_COMPONENTS = 24;
const MAX_DEPTH = 4;

function clampStr(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function clampCode(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function sanitizeId(raw, fallback) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 64);
  return cleaned || fallback;
}

function sanitizeComponent(raw, idx) {
  if (!raw || typeof raw !== 'object') return null;
  const type = String(raw.type || '').trim();
  if (!A2UI_CATALOG_TYPES.includes(type)) return null;

  const id = sanitizeId(raw.id, `cmp-${idx + 1}`);
  const p = raw.props && typeof raw.props === 'object' ? raw.props : {};

  if (type === 'Stack') {
    const gap = ['sm', 'md', 'lg'].includes(p.gap) ? p.gap : 'md';
    const columns = Number(p.columns) === 2 ? 2 : 1;
    const rawChildren = Array.isArray(raw.children)
      ? raw.children
      : Array.isArray(p.children)
      ? p.children
      : [];
    const children = rawChildren
      .slice(0, MAX_COMPONENTS)
      .map((cid) => sanitizeId(cid, ''))
      .filter(Boolean);
    return { id, type, props: { gap, columns }, children };
  }

  if (type === 'MermaidDiagram') {
    const code = clampCode(p.code, 3500);
    if (!code) return null;
    return {
      id,
      type,
      props: {
        title: clampStr(p.title, 160) || 'Architecture diagram',
        caption: clampStr(p.caption, 320),
        code,
      },
    };
  }

  if (type === 'StepFlow') {
    const steps = (Array.isArray(p.steps) ? p.steps : [])
      .slice(0, 7)
      .filter((s) => s && typeof s === 'object' && (s.label || s.detail))
      .map((s, sIdx) => ({
        label: clampStr(s.label, 80) || `Step ${sIdx + 1}`,
        detail: clampStr(s.detail, 500),
        io: clampStr(s.io, 160),
        code: clampCode(s.code, 900),
      }))
      .filter((s) => s.detail || s.code);
    if (steps.length < 2) return null;
    return {
      id,
      type,
      props: {
        title: clampStr(p.title, 160) || 'Step-by-step flow',
        subtitle: clampStr(p.subtitle, 220),
        steps,
      },
    };
  }

  if (type === 'DecisionTree') {
    const rawNodes = (Array.isArray(p.nodes) ? p.nodes : []).slice(0, 10);
    const seenNodeIds = new Set();
    const nodes = [];
    for (let i = 0; i < rawNodes.length; i++) {
      const n = rawNodes[i];
      if (!n || typeof n !== 'object') continue;
      const nid = sanitizeId(n.id, `node-${i + 1}`);
      if (seenNodeIds.has(nid)) continue;
      seenNodeIds.add(nid);
      const question = clampStr(n.question, 260);
      const recommendation = clampStr(n.recommendation, 180);
      const reason = clampStr(n.reason, 420);
      const whenNot = clampStr(n.whenNot, 320);
      const options = (Array.isArray(n.options) ? n.options : [])
        .slice(0, 5)
        .filter((o) => o && typeof o === 'object' && o.label && o.nextId)
        .map((o) => ({
          label: clampStr(o.label, 120),
          nextId: sanitizeId(o.nextId, ''),
        }))
        .filter((o) => o.label && o.nextId);
      if (!question && !recommendation) continue;
      nodes.push({ id: nid, question, options, recommendation, reason, whenNot });
    }
    if (nodes.length < 2) return null;
    const validNodeIds = new Set(nodes.map((n) => n.id));
    for (const n of nodes) {
      n.options = n.options.filter((o) => validNodeIds.has(o.nextId) && o.nextId !== n.id);
    }
    const requestedStart = sanitizeId(p.startId, '');
    const startId = validNodeIds.has(requestedStart) ? requestedStart : nodes[0].id;
    return {
      id,
      type,
      props: {
        title: clampStr(p.title, 160) || 'Which one should I use?',
        subtitle: clampStr(p.subtitle, 220),
        startId,
        nodes,
      },
    };
  }

  if (type === 'ComparisonTable') {
    const columns = (Array.isArray(p.columns) ? p.columns : [])
      .slice(0, 5)
      .map((c) => clampStr(String(c || ''), 80))
      .filter(Boolean);
    if (columns.length < 2) return null;
    const rows = (Array.isArray(p.rows) ? p.rows : [])
      .slice(0, 8)
      .map((r) => {
        const rawCells = Array.isArray(r) ? r : Array.isArray(r?.cells) ? r.cells : [];
        const cells = columns.map((_, colIdx) => clampStr(String(rawCells[colIdx] ?? ''), 260));
        const highlight = typeof r?.highlight === 'string' && ['accent', 'success', 'warning'].includes(r.highlight)
          ? r.highlight
          : '';
        return { cells, highlight };
      })
      .filter((r) => r.cells.some(Boolean));
    if (rows.length < 1) return null;
    return {
      id,
      type,
      props: {
        title: clampStr(p.title, 160) || 'Comparison',
        subtitle: clampStr(p.subtitle, 220),
        columns,
        rows,
      },
    };
  }

  if (type === 'ConceptList') {
    const items = (Array.isArray(p.items) ? p.items : [])
      .slice(0, 5)
      .filter((it) => it && typeof it === 'object' && (it.name || it.simpleMeaning))
      .map((it) => ({
        name: clampStr(it.name, 100),
        tagline: clampStr(it.tagline, 140),
        simpleMeaning: clampStr(it.simpleMeaning, 480),
        realLife: clampStr(it.realLife, 380),
        inYourApp: clampStr(it.inYourApp, 380),
      }))
      .filter((it) => it.name && it.simpleMeaning);
    if (items.length < 1) return null;
    return {
      id,
      type,
      props: {
        title: clampStr(p.title, 160) || 'Step-by-step guide in plain English',
        subtitle: clampStr(p.subtitle, 220),
        items,
      },
    };
  }

  if (type === 'CodeDiff') {
    const beforeCode = clampCode(p.beforeCode, 6000);
    const afterCode = clampCode(p.afterCode, 8000);
    const usageCode = clampCode(p.usageCode, 3000);
    if (!beforeCode && !afterCode && !usageCode) return null;
    const highlights = (Array.isArray(p.highlights) ? p.highlights : [])
      .slice(0, 5)
      .map((h) => clampStr(String(h || ''), 280))
      .filter(Boolean);
    return {
      id,
      type,
      props: {
        title: clampStr(p.title, 160) || 'Complete code example (Before vs. After)',
        explanation: clampStr(p.explanation, 500),
        beforeCode,
        afterCode,
        usageCode,
        highlights,
      },
    };
  }

  if (type === 'Callout') {
    const variant = ['info', 'warning', 'success', 'quote', 'difference'].includes(p.variant)
      ? p.variant
      : 'info';
    const title = clampStr(p.title, 160);
    const body = clampStr(p.body, 700);
    const left = clampStr(p.left, 340);
    const right = clampStr(p.right, 340);
    if (!body && !left && !right) return null;
    return {
      id,
      type,
      props: { variant, title, body, left, right },
    };
  }

  return null;
}

export function validateA2uiSurface(rawSurface, fallbackSurfaceId = 'surface', options = {}) {
  if (!rawSurface || typeof rawSurface !== 'object') return null;
  if (!Array.isArray(rawSurface.components) || rawSurface.components.length === 0) return null;

  const byId = new Map();
  const order = [];
  for (let i = 0; i < rawSurface.components.length; i++) {
    const clean = sanitizeComponent(rawSurface.components[i], i);
    if (!clean || byId.has(clean.id)) continue;
    byId.set(clean.id, clean);
    order.push(clean.id);
  }
  if (byId.size === 0) return null;

  const safeFallback = sanitizeId(fallbackSurfaceId, 'surface');
  const surfaceId = options?.forceSurfaceId
    ? safeFallback
    : sanitizeId(rawSurface.surfaceId, safeFallback);
  let rootId = sanitizeId(rawSurface.rootId, '');

  if (!rootId || !byId.has(rootId)) {
    const firstStack = order.find((id) => byId.get(id).type === 'Stack');
    if (firstStack) {
      rootId = firstStack;
    } else {
      rootId = byId.has('root') ? 'a2ui-root' : 'root';
      const topIds = order.slice(0, MAX_COMPONENTS - 1);
      byId.set(rootId, { id: rootId, type: 'Stack', props: { gap: 'md', columns: 1 }, children: topIds });
    }
  }

  const kept = new Map();
  const keptOrder = [];

  function walk(id, depth, ancestors) {
    if (kept.size >= MAX_COMPONENTS) return false;
    if (depth > MAX_DEPTH) return false;
    if (ancestors.has(id)) return false;
    const node = byId.get(id);
    if (!node) return false;
    if (kept.has(id)) return true;

    if (node.type === 'Stack') {
      const nextAncestors = new Set(ancestors);
      nextAncestors.add(id);
      const validChildren = [];
      const placeholder = { id: node.id, type: 'Stack', props: node.props, children: validChildren };
      kept.set(id, placeholder);
      keptOrder.push(id);

      for (const childId of node.children || []) {
        if (kept.size >= MAX_COMPONENTS) break;
        if (walk(childId, depth + 1, nextAncestors)) {
          validChildren.push(childId);
        }
      }
      if (validChildren.length === 0) {
        kept.delete(id);
        const pos = keptOrder.indexOf(id);
        if (pos !== -1) keptOrder.splice(pos, 1);
        return false;
      }
      return true;
    }

    kept.set(id, node);
    keptOrder.push(id);
    return true;
  }

  walk(rootId, 0, new Set());

  const components = keptOrder.map((id) => kept.get(id)).filter(Boolean);
  const nonContainerCount = components.filter((c) => c.type !== 'Stack').length;
  if (nonContainerCount === 0 || !kept.has(rootId)) return null;

  return {
    version: A2UI_VERSION,
    surfaceId,
    rootId,
    components,
  };
}

export function buildA2uiCatalogPrompt({ compact = false } = {}) {
  if (compact) {
    return [
      'A2UI v0.8 optional visual block (set "a2ui":null for simple text replies; use 1-2 components when a visual helps or the user asks):',
      '{"version":"0.8","surfaceId":"chat-1","rootId":"root","components":[{"id":"root","type":"Stack","props":{"gap":"sm"},"children":["c1"]},{"id":"c1","type":"...","props":{...}}]}',
      'Allowed types:',
      '- MermaidDiagram: {"title","caption","code"} — ONLY flowchart TD/LR, sequenceDiagram, or stateDiagram-v2 (simple node IDs like A[Label] --> B[Label]).',
      '- StepFlow: {"title","steps":[{"label","detail","io","code"}]} (2-6 steps).',
      '- DecisionTree: {"title","startId","nodes":[{"id","question","options":[{"label","nextId"}],"recommendation","reason","whenNot"}]}.',
      '- ComparisonTable: {"title","columns":[...],"rows":[{"cells":[...]}]} (2-4 cols).',
      '- Callout: {"variant":"info"|"warning"|"quote"|"difference","title","body","left","right"}.',
    ].join('\n');
  }

  return [
    'A2UI v0.8 DECLARATIVE UI PROTOCOL:',
    'Return "a2ui":{"version":"0.8","surfaceId":"<slug>","rootId":"root","components":[...]} as a flat list of components connected by children IDs.',
    'Allowed catalog types (pick the best 4 to 6 components for this topic):',
    '1. Stack: props {"gap":"sm"|"md","columns":1|2}, children:["id1","id2",...]',
    '2. ConceptList: props {"title","subtitle","items":[{"name","tagline","simpleMeaning","realLife","inYourApp"}]} (2-4 plain-English concepts)',
    '3. MermaidDiagram: props {"title","caption","code"} — ONLY flowchart TD/LR, sequenceDiagram, or stateDiagram-v2. Use clean IDs (e.g. Ctrl[Controller] --> Svc[Service], [(DB)], {Decision}, subgraph Name ... end).',
    '4. StepFlow: props {"title","subtitle","steps":[{"label","detail","io","code"}]} (3-6 interactive runtime steps)',
    '5. DecisionTree: props {"title","subtitle","startId","nodes":[{"id","question","options":[{"label","nextId"}],"recommendation","reason","whenNot"}]} (interactive chooser)',
    '6. ComparisonTable: props {"title","subtitle","columns":["..."],"rows":[{"cells":["..."],"highlight":""|"accent"}]} (2-4 columns)',
    '7. CodeDiff: props {"title","explanation","beforeCode","afterCode","usageCode","highlights":["..."]} (complete real code, NO placeholders)',
    '8. Callout: props {"variant":"info"|"warning"|"success"|"quote"|"difference","title","body","left","right"}',
  ].join('\n');
}

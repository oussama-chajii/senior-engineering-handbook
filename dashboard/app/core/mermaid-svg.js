import { esc } from './utils.js';

let _mmdSvgCounter = 0;

function _mmdStripQuotes(s) {
  const t = String(s || '').trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).trim();
  }
  return t;
}

function _mmdWrapLines(text, maxChars = 20, maxLines = 3) {
  const clean = String(text || '')
    .replace(/\\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .trim();
  if (!clean) return [''];
  const rawLines = clean.split('\n');
  const out = [];
  for (const part of rawLines) {
    const words = part.trim().split(/\s+/).filter(Boolean);
    let cur = '';
    for (const w of words) {
      if (!cur) {
        cur = w;
      } else if (cur.length + 1 + w.length <= maxChars) {
        cur += ' ' + w;
      } else {
        out.push(cur);
        cur = w;
        if (out.length >= maxLines) break;
      }
    }
    if (cur && out.length < maxLines) out.push(cur);
    if (out.length >= maxLines) break;
  }
  if (out.length === 0) return [clean.slice(0, maxChars)];
  return out.slice(0, maxLines);
}

function _mmdSplitTopLevelAmp(str) {
  const out = [];
  let cur = '';
  let depth = 0;
  let inQuote = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inQuote) {
      cur += ch;
      if (ch === inQuote && str[i - 1] !== '\\') inQuote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      cur += ch;
    } else if (ch === '[' || ch === '(' || ch === '{') {
      depth++;
      cur += ch;
    } else if (ch === ']' || ch === ')' || ch === '}') {
      depth = Math.max(0, depth - 1);
      cur += ch;
    } else if (ch === '&' && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function _mmdParseNodeToken(rawToken) {
  const tok = String(rawToken || '').trim().replace(/;+$/, '').trim();
  if (!tok) return null;

  // Match shapes: [(db)], ([stadium]), ((circle)), {diamond}, [rect], (round)
  const patterns = [
    { re: /^([A-Za-z0-9_.-]+)\s*\[\(([\s\S]+?)\)\]$/, shape: 'db' },
    { re: /^([A-Za-z0-9_.-]+)\s*\(\[([\s\S]+?)\]\)$/, shape: 'stadium' },
    { re: /^([A-Za-z0-9_.-]+)\s*\(\(([\s\S]+?)\)\)$/, shape: 'circle' },
    { re: /^([A-Za-z0-9_.-]+)\s*\{([\s\S]+?)\}$/, shape: 'diamond' },
    { re: /^([A-Za-z0-9_.-]+)\s*\[([\s\S]+?)\]$/, shape: 'rect' },
    { re: /^([A-Za-z0-9_.-]+)\s*\(([\s\S]+?)\)$/, shape: 'round' },
  ];

  for (const { re, shape } of patterns) {
    const m = tok.match(re);
    if (m) {
      return { id: m[1], label: _mmdStripQuotes(m[2]) || m[1], shape };
    }
  }

  const bare = tok.match(/^([A-Za-z0-9_.-]+)$/);
  if (bare) {
    return { id: bare[1], label: bare[1], shape: 'rect', implicit: true };
  }
  return null;
}

function _mmdParseFlowchart(lines, dirRaw) {
  const dir = ['LR', 'RL', 'TD', 'TB'].includes(dirRaw) ? dirRaw : 'TD';
  const nodes = new Map();
  const nodeOrder = [];
  const edges = [];
  const subgraphs = [];
  const subgraphStack = [];

  function ensureNode(tokObj) {
    if (!tokObj || !tokObj.id) return null;
    const existing = nodes.get(tokObj.id);
    if (!existing) {
      const node = {
        id: tokObj.id,
        label: tokObj.label || tokObj.id,
        shape: tokObj.shape || 'rect',
        subgraph: subgraphStack.length ? subgraphStack[subgraphStack.length - 1].id : null,
      };
      nodes.set(tokObj.id, node);
      nodeOrder.push(tokObj.id);
      if (node.subgraph) {
        subgraphStack[subgraphStack.length - 1].nodeIds.push(tokObj.id);
      }
      return node;
    }
    if (!tokObj.implicit && tokObj.label) {
      existing.label = tokObj.label;
      if (tokObj.shape) existing.shape = tokObj.shape;
    }
    if (!existing.subgraph && subgraphStack.length) {
      existing.subgraph = subgraphStack[subgraphStack.length - 1].id;
      subgraphStack[subgraphStack.length - 1].nodeIds.push(existing.id);
    }
    return existing;
  }

  // Edge matcher capturing arrow style and optional label:
  // -->|label|, -.->|label|, ==>|label|, -- label -->, -. label .->, -->, -.->, ==>
  const edgeTokenRe = /(-->|-\.->|==>|---)\s*(?:\|([^|]+)\|)?|--\s+([^-\n]+?)\s+(-->)|-\.\s+([^.\n]+?)\s+(\.->)/g;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;
    if (/^(?:style|classDef|class|linkStyle|click|direction)\b/i.test(line)) continue;

    if (/^subgraph\b/i.test(line)) {
      const rest = line.replace(/^subgraph\b/i, '').trim();
      let sgId = `sg-${subgraphs.length + 1}`;
      let sgLabel = rest || `Group ${subgraphs.length + 1}`;
      const bracketMatch = rest.match(/^([A-Za-z0-9_-]+)\s*\[([\s\S]+)\]$/);
      if (bracketMatch) {
        sgId = bracketMatch[1];
        sgLabel = _mmdStripQuotes(bracketMatch[2]);
      } else {
        sgLabel = _mmdStripQuotes(rest);
      }
      const sg = { id: sgId, label: sgLabel, nodeIds: [] };
      subgraphs.push(sg);
      subgraphStack.push(sg);
      continue;
    }

    if (/^end\s*;?$/i.test(line)) {
      if (subgraphStack.length) subgraphStack.pop();
      continue;
    }

    // Split chained edges on a single line (e.g. A --> B -->|yes| C)
    edgeTokenRe.lastIndex = 0;
    const matches = [...line.matchAll(edgeTokenRe)];
    if (matches.length > 0) {
      const segments = [];
      const edgeSpecs = [];
      let cursor = 0;
      for (const m of matches) {
        segments.push(line.slice(cursor, m.index).trim());
        const arrow = m[1] || m[4] || m[6] || '-->';
        const label = _mmdStripQuotes(m[2] || m[3] || m[5] || '');
        const style = arrow.includes('.') ? 'dotted' : arrow.includes('=') ? 'thick' : 'solid';
        edgeSpecs.push({ style, label });
        cursor = m.index + m[0].length;
      }
      segments.push(line.slice(cursor).trim());

      for (let i = 0; i < edgeSpecs.length; i++) {
        const leftParts = _mmdSplitTopLevelAmp(segments[i]);
        const rightParts = _mmdSplitTopLevelAmp(segments[i + 1]);
        for (const lp of leftParts) {
          const fromNode = ensureNode(_mmdParseNodeToken(lp));
          if (!fromNode) continue;
          for (const rp of rightParts) {
            const toNode = ensureNode(_mmdParseNodeToken(rp));
            if (!toNode) continue;
            edges.push({
              from: fromNode.id,
              to: toNode.id,
              label: edgeSpecs[i].label,
              style: edgeSpecs[i].style,
            });
          }
        }
      }
      continue;
    }

    // Standalone node declaration
    const solo = _mmdParseNodeToken(line);
    if (solo && !solo.implicit) {
      ensureNode(solo);
    }
  }

  return { dir, nodes, nodeOrder, edges, subgraphs };
}

function _mmdParseStateDiagram(lines) {
  const nodes = new Map();
  const nodeOrder = [];
  const edges = [];
  let startCount = 0;
  let endCount = 0;

  function ensureState(rawId, isSource) {
    const clean = String(rawId || '').trim();
    if (!clean) return null;
    if (clean === '[*]') {
      const id = isSource ? `__start_${++startCount}` : `__end_${++endCount}`;
      const shape = isSource ? 'start' : 'end';
      const node = { id, label: '', shape, subgraph: null };
      nodes.set(id, node);
      nodeOrder.push(id);
      return node;
    }
    if (!nodes.has(clean)) {
      const node = { id: clean, label: clean, shape: 'round', subgraph: null };
      nodes.set(clean, node);
      nodeOrder.push(clean);
    }
    return nodes.get(clean);
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%') || /^(?:note|direction)\b/i.test(line)) continue;

    const alias = line.match(/^state\s+"([^"]+)"\s+as\s+([A-Za-z0-9_-]+)/i);
    if (alias) {
      const n = ensureState(alias[2], false);
      if (n) n.label = alias[1];
      continue;
    }

    const trans = line.match(/^(\[\*\]|[A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*-->\s*(\[\*\]|[A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)(?:\s*:\s*(.+))?$/);
    if (trans) {
      const fromNode = ensureState(trans[1], true);
      const toNode = ensureState(trans[2], false);
      if (fromNode && toNode) {
        edges.push({
          from: fromNode.id,
          to: toNode.id,
          label: _mmdStripQuotes(trans[3] || ''),
          style: 'solid',
        });
      }
    }
  }

  return { dir: 'LR', nodes, nodeOrder, edges, subgraphs: [] };
}

function _mmdAssignRanks(nodeOrder, edges) {
  const rank = new Map();
  const inDegree = new Map();
  const adj = new Map();
  for (const id of nodeOrder) {
    rank.set(id, 0);
    inDegree.set(id, 0);
    adj.set(id, []);
  }

  // Detect back-edges safely via DFS so cycles never cause infinite rank loops
  const state = new Map(); // 0=unvisited, 1=visiting, 2=done
  const forwardEdges = [];
  const backEdgeSet = new Set();

  function dfs(u) {
    state.set(u, 1);
    for (const e of edges) {
      if (e.from !== u) continue;
      const vState = state.get(e.to) || 0;
      if (vState === 1 || e.from === e.to) {
        backEdgeSet.add(e);
      } else {
        forwardEdges.push(e);
        if (vState === 0) dfs(e.to);
      }
    }
    state.set(u, 2);
  }
  for (const id of nodeOrder) {
    if (!state.get(id)) dfs(id);
  }

  for (const e of forwardEdges) {
    adj.get(e.from)?.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) || 0) + 1);
  }

  const queue = nodeOrder.filter((id) => (inDegree.get(id) || 0) === 0);
  const visited = new Set();
  let guard = 0;
  const maxSteps = nodeOrder.length * Math.max(2, forwardEdges.length + 2);

  while (queue.length > 0 && guard < maxSteps) {
    guard++;
    const u = queue.shift();
    visited.add(u);
    const uRank = rank.get(u) || 0;
    for (const v of adj.get(u) || []) {
      if ((rank.get(v) || 0) < uRank + 1) {
        rank.set(v, uRank + 1);
      }
      const nextIn = (inDegree.get(v) || 1) - 1;
      inDegree.set(v, nextIn);
      if (nextIn <= 0) queue.push(v);
    }
  }

  return { rank, backEdgeSet };
}

function _mmdRenderGraphSvg(parsed, diagramType) {
  const { dir, nodes, nodeOrder, edges, subgraphs } = parsed;
  if (nodeOrder.length === 0) {
    return { ok: false, type: diagramType, svg: '', nodeCount: 0 };
  }

  const isHorizontal = dir === 'LR' || dir === 'RL';
  const { rank, backEdgeSet } = _mmdAssignRanks(nodeOrder, edges);

  // Measure each node
  const dims = new Map();
  for (const id of nodeOrder) {
    const n = nodes.get(id);
    if (n.shape === 'start' || n.shape === 'end') {
      dims.set(id, { w: 28, h: 28, lines: [] });
      continue;
    }
    const lines = _mmdWrapLines(n.label, n.shape === 'diamond' ? 14 : 20, 3);
    const longest = Math.max(...lines.map((l) => l.length), 6);
    const baseW = Math.max(108, Math.min(200, longest * 7.6 + 34));
    const baseH = Math.max(44, lines.length * 16 + 22);
    if (n.shape === 'diamond') {
      dims.set(id, { w: Math.max(118, baseW + 18), h: Math.max(66, baseH + 18), lines });
    } else if (n.shape === 'db') {
      dims.set(id, { w: baseW, h: baseH + 10, lines });
    } else {
      dims.set(id, { w: baseW, h: baseH, lines });
    }
  }

  // Group nodes by rank
  const maxRank = Math.max(...nodeOrder.map((id) => rank.get(id) || 0), 0);
  const layers = Array.from({ length: maxRank + 1 }, () => []);
  for (const id of nodeOrder) {
    const r = rank.get(id) || 0;
    const layerIdx = dir === 'RL' ? maxRank - r : r;
    layers[layerIdx].push(id);
  }

  const pad = 28;
  const gapMain = isHorizontal ? 68 : 56;
  const gapCross = isHorizontal ? 30 : 36;
  const hasSubgraphs = subgraphs.some((sg) => sg.nodeIds.length > 0);
  const topOffset = hasSubgraphs ? pad + 20 : pad;

  const layerMainSizes = layers.map((ids) =>
    ids.length
      ? Math.max(...ids.map((id) => (isHorizontal ? dims.get(id).w : dims.get(id).h)))
      : 0
  );
  const layerCrossTotals = layers.map((ids) =>
    ids.reduce((sum, id) => sum + (isHorizontal ? dims.get(id).h : dims.get(id).w), 0) +
    Math.max(0, ids.length - 1) * gapCross
  );
  const maxCross = Math.max(...layerCrossTotals, 120);

  const pos = new Map();
  let mainCursor = isHorizontal ? pad : topOffset;

  for (let l = 0; l < layers.length; l++) {
    const ids = layers[l];
    const layerMain = layerMainSizes[l];
    const totalCross = layerCrossTotals[l];
    let crossCursor = (isHorizontal ? topOffset : pad) + (maxCross - totalCross) / 2;

    for (const id of ids) {
      const d = dims.get(id);
      if (isHorizontal) {
        const x = mainCursor + (layerMain - d.w) / 2;
        const y = crossCursor;
        pos.set(id, { x, y, cx: x + d.w / 2, cy: y + d.h / 2, w: d.w, h: d.h, lines: d.lines });
        crossCursor += d.h + gapCross;
      } else {
        const x = crossCursor;
        const y = mainCursor + (layerMain - d.h) / 2;
        pos.set(id, { x, y, cx: x + d.w / 2, cy: y + d.h / 2, w: d.w, h: d.h, lines: d.lines });
        crossCursor += d.w + gapCross;
      }
    }
    mainCursor += layerMain + gapMain;
  }

  let maxBackLabelW = 0;
  for (const e of backEdgeSet) {
    if (e.label) {
      const lbl = e.label.slice(0, 28);
      maxBackLabelW = Math.max(maxBackLabelW, Math.max(36, lbl.length * 6.5 + 14));
    }
  }
  const extraBackSpace = backEdgeSet.size > 0
    ? (isHorizontal ? 44 : Math.max(44, Math.ceil(maxBackLabelW / 2) + 42))
    : 0;
  const totalW = Math.ceil(
    isHorizontal ? mainCursor - gapMain + pad : maxCross + pad * 2 + extraBackSpace
  );
  const totalH = Math.ceil(
    isHorizontal ? topOffset + maxCross + pad + extraBackSpace : mainCursor - gapMain + pad
  );

  const markerId = `mmd-arrow-${++_mmdSvgCounter}`;
  const parts = [];
  parts.push(
    `<svg class="a2ui-mermaid-svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" role="img" aria-label="${esc(diagramType)} diagram">`
  );
  parts.push(
    `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent)"/></marker></defs>`
  );

  // Subgraph boxes behind nodes
  for (const sg of subgraphs) {
    const boxes = sg.nodeIds.map((id) => pos.get(id)).filter(Boolean);
    if (!boxes.length) continue;
    const minX = Math.min(...boxes.map((b) => b.x)) - 14;
    const minY = Math.min(...boxes.map((b) => b.y)) - 26;
    const maxX = Math.max(...boxes.map((b) => b.x + b.w)) + 14;
    const maxY = Math.max(...boxes.map((b) => b.y + b.h)) + 14;
    parts.push(
      `<g class="a2ui-mmd-subgraph"><rect x="${minX}" y="${minY}" width="${maxX - minX}" height="${maxY - minY}" rx="10" fill="var(--bg-inset)" stroke="var(--border-strong)" stroke-dasharray="5 4" stroke-width="1.2"/><text x="${minX + 10}" y="${minY + 16}" font-size="11" font-weight="600" fill="var(--text-muted)">${esc(sg.label)}</text></g>`
    );
  }

  // Edges
  for (const e of edges) {
    const a = pos.get(e.from);
    const b = pos.get(e.to);
    if (!a || !b) continue;
    const isBack = backEdgeSet.has(e);
    const dash = e.style === 'dotted' ? ' stroke-dasharray="5 4"' : '';
    const sw = e.style === 'thick' ? '2.4' : '1.6';

    let pathD = '';
    let lx = 0;
    let ly = 0;

    if (isBack) {
      if (isHorizontal) {
        const x1 = a.cx;
        const y1 = a.y + a.h;
        const x2 = b.cx;
        const y2 = b.y + b.h;
        const bendY = Math.max(y1, y2) + 28;
        pathD = `M ${x1} ${y1} C ${x1} ${bendY}, ${x2} ${bendY}, ${x2} ${y2}`;
        lx = (x1 + x2) / 2;
        ly = bendY - 6;
      } else {
        const x1 = a.x + a.w;
        const y1 = a.cy;
        const x2 = b.x + b.w;
        const y2 = b.cy;
        const bendX = Math.max(x1, x2) + 28;
        pathD = `M ${x1} ${y1} C ${bendX} ${y1}, ${bendX} ${y2}, ${x2} ${y2}`;
        lx = bendX + 4;
        ly = (y1 + y2) / 2;
      }
    } else if (isHorizontal) {
      const goRight = b.cx >= a.cx;
      const x1 = goRight ? a.x + a.w : a.x;
      const y1 = a.cy;
      const x2 = goRight ? b.x : b.x + b.w;
      const y2 = b.cy;
      const midX = (x1 + x2) / 2;
      pathD = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
      lx = midX;
      ly = (y1 + y2) / 2 - 6;
    } else {
      const goDown = b.cy >= a.cy;
      const x1 = a.cx;
      const y1 = goDown ? a.y + a.h : a.y;
      const x2 = b.cx;
      const y2 = goDown ? b.y : b.y + b.h;
      const midY = (y1 + y2) / 2;
      pathD = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
      lx = (x1 + x2) / 2;
      ly = midY - 4;
    }

    parts.push(
      `<path d="${pathD}" fill="none" stroke="var(--accent)" stroke-opacity="0.78" stroke-width="${sw}"${dash} marker-end="url(#${markerId})"/>`
    );

    if (e.label) {
      const lbl = e.label.slice(0, 28);
      const pillW = Math.max(36, lbl.length * 6.5 + 14);
      parts.push(
        `<rect x="${lx - pillW / 2}" y="${ly - 10}" width="${pillW}" height="18" rx="4" fill="var(--bg-card)" stroke="var(--border-default)" stroke-width="1"/>`
      );
      parts.push(
        `<text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="10.5" font-weight="500" fill="var(--text-secondary)">${esc(lbl)}</text>`
      );
    }
  }

  // Nodes
  for (const id of nodeOrder) {
    const n = nodes.get(id);
    const p = pos.get(id);
    if (!n || !p) continue;

    if (n.shape === 'start') {
      parts.push(`<circle cx="${p.cx}" cy="${p.cy}" r="9" fill="var(--accent)"/>`);
      continue;
    }
    if (n.shape === 'end') {
      parts.push(
        `<circle cx="${p.cx}" cy="${p.cy}" r="11" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="${p.cx}" cy="${p.cy}" r="6" fill="var(--accent)"/>`
      );
      continue;
    }

    if (n.shape === 'diamond') {
      const pts = `${p.cx},${p.y} ${p.x + p.w},${p.cy} ${p.cx},${p.y + p.h} ${p.x},${p.cy}`;
      parts.push(
        `<polygon points="${pts}" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.5"/>`
      );
    } else if (n.shape === 'db') {
      const ry = 7;
      const bodyTop = p.y + ry;
      const bodyH = p.h - ry * 2;
      parts.push(
        `<path d="M ${p.x} ${bodyTop} L ${p.x} ${bodyTop + bodyH} A ${p.w / 2} ${ry} 0 0 0 ${p.x + p.w} ${bodyTop + bodyH} L ${p.x + p.w} ${bodyTop} Z" fill="var(--bg-card)" stroke="var(--border-strong)" stroke-width="1.5"/>`
      );
      parts.push(
        `<ellipse cx="${p.cx}" cy="${bodyTop}" rx="${p.w / 2}" ry="${ry}" fill="var(--bg-inset)" stroke="var(--border-strong)" stroke-width="1.5"/>`
      );
    } else if (n.shape === 'stadium' || n.shape === 'circle') {
      const rx = p.shape === 'circle' ? p.h / 2 : p.h / 2;
      parts.push(
        `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${rx}" fill="var(--bg-card)" stroke="var(--accent-border)" stroke-width="1.5"/>`
      );
    } else {
      const rx = n.shape === 'round' ? 12 : 6;
      parts.push(
        `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${rx}" fill="var(--bg-card)" stroke="var(--border-strong)" stroke-width="1.5"/>`
      );
    }

    const lineHeight = 15;
    const startY = p.cy - ((p.lines.length - 1) * lineHeight) / 2 + 4;
    for (let i = 0; i < p.lines.length; i++) {
      parts.push(
        `<text x="${p.cx}" y="${startY + i * lineHeight}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--text-primary)">${esc(p.lines[i])}</text>`
      );
    }
  }

  parts.push('</svg>');
  return { ok: true, type: diagramType, svg: parts.join(''), nodeCount: nodeOrder.length };
}

function _mmdRenderSequenceSvg(lines) {
  const participants = new Map();
  const order = [];
  const messages = [];

  function ensureActor(id, label) {
    const cleanId = String(id || '').trim();
    if (!cleanId) return;
    if (!participants.has(cleanId)) {
      participants.set(cleanId, { id: cleanId, label: _mmdStripQuotes(label || cleanId) });
      order.push(cleanId);
    } else if (label) {
      participants.get(cleanId).label = _mmdStripQuotes(label);
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;
    if (/^(?:autonumber|activate|deactivate|note|loop|alt|else|opt|end)\b/i.test(line)) continue;

    const pMatch = line.match(/^(?:participant|actor)\s+([A-Za-z0-9_.-]+)(?:\s+as\s+(.+))?$/i);
    if (pMatch) {
      ensureActor(pMatch[1], pMatch[2] || pMatch[1]);
      continue;
    }

    const mMatch = line.match(/^([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*:\s*(.+)$/);
    if (mMatch) {
      ensureActor(mMatch[1]);
      ensureActor(mMatch[3]);
      messages.push({
        from: mMatch[1],
        arrow: mMatch[2],
        to: mMatch[3],
        label: _mmdStripQuotes(mMatch[4]),
      });
    }
  }

  if (order.length === 0 || messages.length === 0) {
    return { ok: false, type: 'sequence', svg: '', nodeCount: order.length };
  }

  const colW = 165;
  const padX = 28;
  const topBoxY = 18;
  const boxH = 38;
  const rowH = 44;
  const xMap = new Map();
  order.forEach((id, i) => {
    xMap.set(id, padX + i * colW + colW / 2);
  });

  let baseW = padX * 2 + order.length * colW;
  for (let idx = 0; idx < messages.length; idx++) {
    const m = messages[idx];
    const lbl = `${idx + 1}. ${m.label}`.slice(0, 42);
    if (m.from === m.to) {
      const textRight = (xMap.get(m.from) || 0) + 42 + lbl.length * 6.8 + 16;
      baseW = Math.max(baseW, Math.ceil(textRight));
    } else {
      const midX = ((xMap.get(m.from) || 0) + (xMap.get(m.to) || 0)) / 2;
      const pillW = Math.max(46, lbl.length * 6.5 + 16);
      baseW = Math.max(baseW, Math.ceil(midX + pillW / 2 + 12));
    }
  }
  const totalW = baseW;
  const lifelineTop = topBoxY + boxH;
  const lifelineBottom = lifelineTop + 26 + messages.length * rowH + 16;
  const totalH = lifelineBottom + boxH + 18;

  const markerId = `mmd-seq-${++_mmdSvgCounter}`;
  const parts = [];
  parts.push(
    `<svg class="a2ui-mermaid-svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" role="img" aria-label="sequence diagram">`
  );
  parts.push(
    `<defs><marker id="${markerId}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent)"/></marker></defs>`
  );

  // Lifelines & top/bottom actor boxes
  for (const id of order) {
    const cx = xMap.get(id);
    const label = participants.get(id).label.slice(0, 20);
    const bw = Math.min(144, Math.max(92, label.length * 7.6 + 26));
    parts.push(
      `<line x1="${cx}" y1="${lifelineTop}" x2="${cx}" y2="${lifelineBottom}" stroke="var(--border-strong)" stroke-dasharray="4 4" stroke-width="1.3"/>`
    );
    parts.push(
      `<rect x="${cx - bw / 2}" y="${topBoxY}" width="${bw}" height="${boxH}" rx="7" fill="var(--bg-card)" stroke="var(--accent-border)" stroke-width="1.5"/>`
    );
    parts.push(
      `<text x="${cx}" y="${topBoxY + 23}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--text-primary)">${esc(label)}</text>`
    );
    parts.push(
      `<rect x="${cx - bw / 2}" y="${lifelineBottom}" width="${bw}" height="${boxH}" rx="7" fill="var(--bg-inset)" stroke="var(--border-default)" stroke-width="1.2"/>`
    );
    parts.push(
      `<text x="${cx}" y="${lifelineBottom + 23}" text-anchor="middle" font-size="11.5" font-weight="500" fill="var(--text-secondary)">${esc(label)}</text>`
    );
  }

  // Messages
  messages.forEach((m, idx) => {
    const x1 = xMap.get(m.from);
    const x2 = xMap.get(m.to);
    const y = lifelineTop + 34 + idx * rowH;
    const isDashed = m.arrow.startsWith('--');
    const dash = isDashed ? ' stroke-dasharray="5 4"' : '';
    const lbl = `${idx + 1}. ${m.label}`.slice(0, 42);

    if (m.from === m.to) {
      const loopW = 36;
      parts.push(
        `<path d="M ${x1} ${y - 6} H ${x1 + loopW} V ${y + 14} H ${x1 + 3}" fill="none" stroke="var(--accent)" stroke-width="1.6"${dash} marker-end="url(#${markerId})"/>`
      );
      parts.push(
        `<text x="${x1 + loopW + 6}" y="${y + 7}" text-anchor="start" font-size="11" font-weight="500" fill="var(--text-primary)">${esc(lbl)}</text>`
      );
    } else {
      const dir = x2 > x1 ? 1 : -1;
      parts.push(
        `<line x1="${x1}" y1="${y}" x2="${x2 - dir * 4}" y2="${y}" stroke="var(--accent)" stroke-width="1.6"${dash} marker-end="url(#${markerId})"/>`
      );
      const midX = (x1 + x2) / 2;
      const pillW = Math.max(46, lbl.length * 6.5 + 16);
      parts.push(
        `<rect x="${midX - pillW / 2}" y="${y - 20}" width="${pillW}" height="17" rx="4" fill="var(--bg-card)" stroke="var(--border-default)" stroke-width="0.9"/>`
      );
      parts.push(
        `<text x="${midX}" y="${y - 8}" text-anchor="middle" font-size="10.8" font-weight="500" fill="var(--text-primary)">${esc(lbl)}</text>`
      );
    }
  });

  parts.push('</svg>');
  return { ok: true, type: 'sequence', svg: parts.join(''), nodeCount: order.length };
}

export function renderMermaidToSvg(code) {
  const raw = String(code || '').replace(/\r\n/g, '\n').trim();
  if (!raw) return { ok: false, type: 'unknown', svg: '', nodeCount: 0 };

  const lines = raw.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('%%'));
  if (lines.length === 0) return { ok: false, type: 'unknown', svg: '', nodeCount: 0 };

  const first = lines[0];

  const flowMatch = first.match(/^(?:flowchart|graph)\s+(TD|TB|LR|RL)\b/i);
  if (flowMatch) {
    const parsed = _mmdParseFlowchart(lines.slice(1), flowMatch[1].toUpperCase());
    return _mmdRenderGraphSvg(parsed, 'flowchart');
  }

  if (/^sequenceDiagram\b/i.test(first)) {
    return _mmdRenderSequenceSvg(lines.slice(1));
  }

  if (/^stateDiagram(?:-v2)?\b/i.test(first)) {
    const parsed = _mmdParseStateDiagram(lines.slice(1));
    return _mmdRenderGraphSvg(parsed, 'state');
  }

  return { ok: false, type: 'unknown', svg: '', nodeCount: 0 };
}

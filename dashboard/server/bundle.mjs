import fs from 'node:fs';
import path from 'node:path';

const IMPORT_RE = /^\s*import\s+[\s\S]*?from\s+["']([^"']+)["'];?\s*$/gm;

/**
 * Walks relative ES module imports starting from `entryPath` in dependency order
 * (dependencies emitted before importers) and outputs a single classic IIFE bundle
 * compatible with blob:/SafeContentFrame iframes (e.g. Antigravity sidecar).
 */
export function buildClassicBundle(entryPath) {
  const resolvedEntry = path.resolve(entryPath);
  const visited = new Set();
  const ordered = [];

  function visit(filePath) {
    const abs = path.resolve(filePath);
    if (visited.has(abs)) return;
    visited.add(abs);

    const source = fs.readFileSync(abs, 'utf-8');
    const dir = path.dirname(abs);
    const deps = [];
    for (const match of source.matchAll(IMPORT_RE)) {
      const spec = match[1];
      if (spec.startsWith('./') || spec.startsWith('../')) {
        deps.push(path.resolve(dir, spec));
      }
    }

    for (const dep of deps) {
      visit(dep);
    }

    let stripped = source
      .replace(IMPORT_RE, '')
      .replace(/^\s*export\s+\{[^}]*\}\s*(?:from\s+["'][^"']+["'])?;?\s*$/gm, '')
      .replace(/^\s*export\s+(?=(?:function|class|const|let|var|async)\b)/gm, '');

    ordered.push({ file: path.relative(path.dirname(resolvedEntry), abs), code: stripped });
  }

  visit(resolvedEntry);

  const chunks = ordered.map(({ file, code }) => `\n/* === ${file} === */\n${code}\n`);
  return `(function() {\n"use strict";\n${chunks.join('')}\n})();\n`;
}

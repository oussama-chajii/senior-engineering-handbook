import { icon } from './icons.js';

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function toLocalIso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalIso(d);
}

export function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed / SafeContentFrame iframes disallow localStorage; repo-backed API persists state.
  }
}

export function apiFetch(url, options) {
  if (typeof window !== 'undefined' && window.sidecar && typeof window.sidecar.fetch === 'function') {
    return window.sidecar.fetch(url, options);
  }
  return fetch(url, options);
}

export function highlightCode(raw) {
  const escaped = esc(raw || '');
  const tokenRe =
    /(\/\/[^\n]*|#\[[^\]]+\]|'(?:\\.|[^'\\])*'|&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|\$[a-zA-Z_]\w*|\b(?:declare|strict_types|namespace|use|final|readonly|abstract|class|interface|trait|enum|extends|implements|public|private|protected|static|function|return|new|throw|try|catch|if|else|foreach|for|while|match|async|await|def|from|import|const|let|var|export)\b|\b(?:string|int|float|bool|void|array|object|mixed|never|self|true|false|null|None|True|False)\b)/g;

  return escaped.replace(tokenRe, (m) => {
    if (m.startsWith('//')) return `<span class="tok-com">${m}</span>`;
    if (m.startsWith('#[')) return `<span class="tok-attr">${m}</span>`;
    if (m.startsWith("'") || m.startsWith('&quot;')) return `<span class="tok-str">${m}</span>`;
    if (m.startsWith('$')) return `<span class="tok-var">${m}</span>`;
    if (/^(string|int|float|bool|void|array|object|mixed|never|self|true|false|null|None|True|False)$/.test(m)) {
      return `<span class="tok-type">${m}</span>`;
    }
    return `<span class="tok-kw">${m}</span>`;
  });
}

export const NEXT_STATUS = {
  todo: 'built_gap',
  built_gap: 'done',
  done: 'todo',
};

export function statusButtonContent(status) {
  if (status === 'done') return `${icon('checkCircle', 13)} Learned`;
  if (status === 'built_gap') return `${icon('wrench', 13)} Build gap`;
  return `${icon('circle', 13)} To learn`;
}

export function statusDotContent(status) {
  if (status === 'done') return icon('checkCircle', 15);
  if (status === 'built_gap') return icon('wrench', 14);
  return icon('circle', 15);
}

export function statusLabelText(status) {
  if (status === 'done') return 'Learned';
  if (status === 'built_gap') return 'Build gap';
  return 'To learn';
}

export function getAiBranding(ui) {
  const isClaude = ui?.aiProvider === 'claude';
  return {
    provider: isClaude ? 'claude' : 'agy',
    name: isClaude ? 'Claude' : 'Gemini',
    cliName: isClaude ? 'Claude CLI' : 'Antigravity CLI',
    fastLabel: isClaude ? 'Fast (Haiku)' : 'Fast (Hydrogen)',
    deepLabel: isClaude ? 'Deep (Sonnet)' : 'Deep (Carbon)',
  };
}

export function confidenceBadge(c) {
  if (c >= 3) return `<span class="badge badge-success">${icon('checkCircle', 12)} Solid</span>`;
  if (c === 2) return `<span class="badge badge-warning">${icon('alertCircle', 12)} Explainable</span>`;
  return `<span class="badge badge-danger">${icon('alertCircle', 12)} Shaky</span>`;
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand inside sandboxed iframes
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

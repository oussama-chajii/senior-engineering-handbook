// Firefox background script: proxies local Learning OS sync requests cleanly
// (avoids HTTPS -> HTTP localhost mixed-content restrictions on udemy.com)

const API_BASE = 'http://127.0.0.1:4173';
const ext = typeof browser !== 'undefined' ? browser : chrome;

ext.runtime.onMessage.addListener((message) => {
  if (!message || message.type !== 'UDEMY_AUTO_SYNC') return undefined;

  return fetch(`${API_BASE}/api/udemy-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message.payload),
  })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data.error || `HTTP ${res.status}` };
      return { ok: true, summary: data.summary, savedAt: data.savedAt };
    })
    .catch(() => ({ ok: false, error: 'Learning OS server offline' }));
});

import { icon } from '../core/icons.js';
import { esc } from '../core/utils.js';

function fmtTokens(n) {
  const num = Number(n || 0);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 10_000) return `${(num / 1000).toFixed(1)}k`;
  return num.toLocaleString('en-US');
}

function fmtLatency(ms) {
  const n = Number(ms || 0);
  if (n <= 0) return '—';
  if (n < 1000) return `${n}ms`;
  return `${(n / 1000).toFixed(1)}s`;
}

function fmtTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return esc(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function renderUsageView(store, ui) {
  const data = ui.aiUsage;
  const loading = Boolean(ui.aiUsageLoading);
  const summary = data?.summary || null;
  const quota = data?.quota || null;
  const settings = data?.settings || {
    provider: 'agy',
    agyAvailable: true,
    claudeAvailable: true,
    models: {
      agy: { fast: 'gemini-4-hydrogen-low', deep: 'gemini-4-carbon-medium' },
      claude: { fast: 'haiku', deep: 'sonnet' },
    },
  };
  const activeProvider = settings.provider === 'claude' ? 'claude' : 'agy';

  const header = `
    <div class="page-header">
      <div>
        <h1 class="page-title">AI usage &amp; tokens</h1>
        <div class="page-subtitle">Antigravity subscription quota and tokens spent during your learning sessions</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <button class="btn btn-sm" type="button" data-action="refresh-ai-usage" ${loading ? 'disabled' : ''}>
          ${loading ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Refreshing…' : `${icon('refreshCw', 14)} Refresh quota`}
        </button>
        ${
          summary && (summary.liveCalls > 0 || summary.cacheHits > 0)
            ? `<button class="btn btn-sm" type="button" data-action="clear-ai-usage">${icon('trash', 14)} Clear log</button>`
            : ''
        }
      </div>
    </div>
  `;

  if (!data && loading) {
    return `
      ${header}
      <section class="card">
        <div style="padding:36px 20px;text-align:center;">
          <span class="ai-spinner" aria-hidden="true"></span>
          <div style="margin-top:12px;color:var(--text-primary);font-weight:600;">Loading Antigravity quota and token history…</div>
          <div class="ai-progress-track"><div class="ai-progress-bar"></div></div>
        </div>
      </section>
    `;
  }

  const quotaRows = quota?.rows || [];
  const quotaHtml = quotaRows.length
    ? `
      <div class="grid-2">
        ${quotaRows
          .map((row) => {
            const pct = Number(row.remainingPercent || 0);
            const barColor = pct >= 50 ? 'var(--success)' : pct >= 20 ? 'var(--warning)' : 'var(--danger)';
            const badgeCls = pct >= 50 ? 'badge-success' : pct >= 20 ? 'badge-warning' : 'badge-danger';
            return `
              <div style="padding:14px 16px;border:1px solid var(--border-default);border-radius:var(--radius-sm);background:var(--bg-inset);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                  <div>
                    <div style="font-weight:600;color:var(--text-primary);font-size:13.5px;">${esc(row.group)}</div>
                    <div class="text-muted" style="font-size:12px;">${esc(row.window)}</div>
                  </div>
                  <span class="badge ${badgeCls} mono">${pct}% left</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%;background:${barColor};"></div>
                </div>
                ${row.resetsAt ? `<div class="mono text-muted" style="font-size:11px;margin-top:6px;">Resets ${fmtTime(row.resetsAt)}</div>` : ''}
              </div>
            `;
          })
          .join('')}
      </div>
    `
    : `<div class="text-muted" style="font-size:13px;">${esc(quota?.error || 'Click Refresh quota to load live Antigravity subscription limits.')}</div>`;

  const s = summary || {
    totalTokens: 0,
    todayTokens: 0,
    weekTokens: 0,
    inputTokens: 0,
    outputTokens: 0,
    thinkingTokens: 0,
    cacheReadTokens: 0,
    liveCalls: 0,
    cacheHits: 0,
    estimatedSavedTokens: 0,
    avgLatencyMs: 0,
    cachedLessonsCount: 0,
    cachedExplainsCount: 0,
    activeModels: { fast: 'gemini-4-hydrogen-low', deep: 'gemini-4-carbon-medium' },
    byModel: [],
    byFeature: [],
    recent: [],
  };

  const totalCalls = s.liveCalls + s.cacheHits;
  const cacheRate = totalCalls > 0 ? Math.round((s.cacheHits / totalCalls) * 100) : 0;

  const modelRowsHtml = s.byModel.length
    ? s.byModel
        .map((m) => {
          const share = s.totalTokens > 0 ? Math.round((m.totalTokens / s.totalTokens) * 100) : 0;
          return `
            <div style="padding:12px 14px;border:1px solid var(--border-default);border-radius:var(--radius-sm);background:var(--bg-inset);margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                <span class="mono" style="font-size:12.5px;font-weight:600;color:var(--text-primary);">${esc(m.model)}</span>
                <span class="mono" style="font-size:12.5px;color:var(--accent);font-weight:600;">${fmtTokens(m.totalTokens)} (${share}%)</span>
              </div>
              <div class="progress-track" style="margin-bottom:6px;">
                <div class="progress-fill" style="width:${share}%;background:var(--accent);"></div>
              </div>
              <div class="mono text-muted" style="font-size:11.5px;display:flex;gap:12px;flex-wrap:wrap;">
                <span>${m.calls} ${m.calls === 1 ? 'call' : 'calls'}</span>
                <span>In ${fmtTokens(m.inputTokens)}</span>
                <span>Out ${fmtTokens(m.outputTokens)}</span>
                ${m.thinkingTokens > 0 ? `<span>Think ${fmtTokens(m.thinkingTokens)}</span>` : ''}
              </div>
            </div>
          `;
        })
        .join('')
    : `<div class="text-muted" style="font-size:13px;">No live AI calls logged yet. Use any AI button (Explain simpler, 30s sheet, Study now, Check answer) to start tracking.</div>`;

  const featureRowsHtml = s.byFeature.length
    ? s.byFeature
        .map(
          (f) => `
          <div class="inset-row">
            <div>
              <div style="font-weight:500;color:var(--text-primary);">${esc(f.feature)}</div>
              <div class="text-muted" style="font-size:12px;">${f.liveCalls} live · ${f.cacheHits} cached (0 tokens)</div>
            </div>
            <span class="mono" style="font-weight:600;color:var(--text-primary);">${fmtTokens(f.totalTokens)}</span>
          </div>
        `
        )
        .join('')
    : `<div class="text-muted" style="font-size:13px;">Feature breakdown appears after your first AI call.</div>`;

  const recentRowsHtml = s.recent
    .map(
      (r) => {
        const providerBadge = r.cached
          ? `<span class="badge badge-success">Cache hit</span>`
          : r.provider === 'claude-subscription'
          ? `<span class="badge badge-warning">Claude</span>`
          : `<span class="badge badge-accent">Gemini</span>`;
        return `
        <tr>
          <td class="mono text-muted" style="font-size:12px;white-space:nowrap;">${fmtTime(r.timestamp)}</td>
          <td style="white-space:nowrap;"><span class="badge">${esc(r.feature)}</span></td>
          <td style="min-width:160px;">
            <button
              type="button"
              data-action="open-usage-call"
              data-feature="${esc(r.feature)}"
              data-topic="${esc(r.topic || '')}"
              data-track="${esc(r.track || '')}"
              style="background:none;border:none;padding:0;margin:0;color:var(--accent);font:inherit;font-weight:500;text-align:left;cursor:pointer;display:inline-flex;align-items:center;gap:5px;"
              title="Open ${esc(r.feature)} (uses 0-token cache when saved)"
            >
              <span>${esc(r.topic || '—')}</span>
              ${icon('chevronRight', 13)}
            </button>
          </td>
          <td class="mono text-muted" style="font-size:12px;white-space:nowrap;">${esc(r.model)}</td>
          <td class="mono" style="white-space:nowrap;color:${r.cached ? 'var(--success)' : 'var(--text-primary)'};">
            ${r.cached ? '0' : fmtTokens(r.totalTokens)}
          </td>
          <td class="mono text-muted" style="font-size:12px;white-space:nowrap;">
            ${r.cached ? '—' : `${fmtTokens(r.inputTokens)} / ${fmtTokens(r.outputTokens)}`}
          </td>
          <td class="mono text-muted" style="font-size:12px;white-space:nowrap;">${fmtLatency(r.latencyMs)}</td>
          <td style="white-space:nowrap;">${providerBadge}</td>
        </tr>
      `;
      }
    )
    .join('');

  const switcherCard = `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('terminal', 16)} Active AI CLI subscription</h2>
          <div class="card-subtitle">Choose which local CLI subscription powers your Study Room, quizzes, cheat sheets, and grading</div>
        </div>
        <span class="badge ${activeProvider === 'claude' ? 'badge-warning' : 'badge-accent'}">
          Active: ${activeProvider === 'claude' ? 'Claude CLI' : 'Antigravity (Gemini)'}
        </span>
      </div>

      <div class="grid-2" style="margin-bottom:12px;">
        <button
          type="button"
          data-action="set-ai-provider"
          data-provider="agy"
          ${!settings.agyAvailable ? 'disabled' : ''}
          style="text-align:left;padding:16px;border-radius:var(--radius-sm);cursor:pointer;background:var(--bg-inset);border:1.5px solid ${activeProvider === 'agy' ? 'var(--accent)' : 'var(--border-default)'};transition:border-color 120ms ease;"
        >
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong style="color:var(--text-primary);font-size:14px;">Antigravity CLI (Gemini)</strong>
            ${
              activeProvider === 'agy'
                ? `<span class="badge badge-accent">${icon('checkCircle', 11)} Selected</span>`
                : settings.agyAvailable
                ? `<span class="badge">Ready</span>`
                : `<span class="badge badge-danger">Not found</span>`
            }
          </div>
          <div class="text-secondary" style="font-size:12.5px;margin-bottom:8px;">Uses your Antigravity subscription quota directly via <code>agy</code>.</div>
          <div class="mono text-muted" style="font-size:11.5px;">Fast: ${esc(settings.models?.agy?.fast || 'gemini-4-hydrogen-low')} · Deep: ${esc(settings.models?.agy?.deep || 'gemini-4-carbon-medium')}</div>
        </button>

        <button
          type="button"
          data-action="set-ai-provider"
          data-provider="claude"
          ${!settings.claudeAvailable ? 'disabled' : ''}
          style="text-align:left;padding:16px;border-radius:var(--radius-sm);cursor:pointer;background:var(--bg-inset);border:1.5px solid ${activeProvider === 'claude' ? 'var(--warning)' : 'var(--border-default)'};transition:border-color 120ms ease;"
        >
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong style="color:var(--text-primary);font-size:14px;">Claude Code CLI (Claude)</strong>
            ${
              activeProvider === 'claude'
                ? `<span class="badge badge-warning">${icon('checkCircle', 11)} Selected</span>`
                : settings.claudeAvailable
                ? `<span class="badge">Ready</span>`
                : `<span class="badge badge-danger">Not found</span>`
            }
          </div>
          <div class="text-secondary" style="font-size:12.5px;margin-bottom:8px;">Uses your Claude subscription in ultra-low-token <code>--safe-mode</code> (no MCP bloat).</div>
          <div class="mono text-muted" style="font-size:11.5px;">Fast: ${esc(settings.models?.claude?.fast || 'haiku')} (~3s) · Deep: ${esc(settings.models?.claude?.deep || 'sonnet')} (~4s)</div>
        </button>
      </div>

      <div class="text-muted" style="font-size:12px;">
        Shared 0-token disk cache · Compact learner context · Claude runs in <code>--safe-mode</code> (no MCP bloat) · Auto-fallback between CLIs
      </div>
    </section>
  `;

  return `
    ${header}

    ${switcherCard}

    <!-- Antigravity Subscription Quota -->
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('activity', 16)} Antigravity subscription quota</h2>
          <div class="card-subtitle">
            Active models: <span class="mono">${esc(s.activeModels?.fast || 'gemini-4-hydrogen-low')}</span> (fast) ·
            <span class="mono">${esc(s.activeModels?.deep || 'gemini-4-carbon-medium')}</span> (deep lessons)
          </div>
        </div>
        ${quota?.checkedAt ? `<span class="badge mono">Checked ${fmtTime(quota.checkedAt)}</span>` : ''}
      </div>
      ${quotaHtml}
    </section>

    <!-- 4 Token KPI Cards -->
    <section class="grid-4">
      <div class="card kpi-card">
        <div>
          <div class="kpi-label">Tokens spent</div>
          <div class="kpi-value-row"><span class="kpi-value mono">${fmtTokens(s.totalTokens)}</span></div>
          <div class="kpi-meta">${fmtTokens(s.todayTokens)} today · ${fmtTokens(s.weekTokens)} last 7d</div>
        </div>
        <div class="kpi-icon-tile">${icon('activity', 17)}</div>
      </div>

      <div class="card kpi-card">
        <div>
          <div class="kpi-label">Input / Output</div>
          <div class="kpi-value-row"><span class="kpi-value mono">${fmtTokens(s.inputTokens)}</span></div>
          <div class="kpi-meta">Out ${fmtTokens(s.outputTokens)} · Think ${fmtTokens(s.thinkingTokens)}</div>
        </div>
        <div class="kpi-icon-tile">${icon('cpu', 17)}</div>
      </div>

      <div class="card kpi-card">
        <div>
          <div class="kpi-label">Cache savings</div>
          <div class="kpi-value-row"><span class="kpi-value mono text-success">${cacheRate}%</span></div>
          <div class="kpi-meta">${s.cacheHits} free hits (~${fmtTokens(s.estimatedSavedTokens)} saved)</div>
        </div>
        <div class="kpi-icon-tile">${icon('sparkles', 17)}</div>
      </div>

      <div class="card kpi-card">
        <div>
          <div class="kpi-label">Avg response speed</div>
          <div class="kpi-value-row"><span class="kpi-value mono">${fmtLatency(s.avgLatencyMs)}</span></div>
          <div class="kpi-meta">${s.liveCalls} live · ${s.cachedLessonsCount} lessons cached</div>
        </div>
        <div class="kpi-icon-tile">${icon('clock', 17)}</div>
      </div>
    </section>

    <!-- Breakdown by Model & Feature -->
    <section class="grid-2">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('cpu', 16)} Spend by model</h2>
        </div>
        ${modelRowsHtml}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('sparkles', 16)} Spend by feature</h2>
        </div>
        ${featureRowsHtml}
      </div>
    </section>

    <!-- Recent AI Calls Table -->
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Recent AI calls (${s.recent.length})</h2>
          <div class="card-subtitle">Saved locally in ai-cache.json · Disk cache hits spend 0 tokens</div>
        </div>
      </div>
      ${
        recentRowsHtml
          ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Feature</th>
                <th>Topic</th>
                <th>Model</th>
                <th>Total</th>
                <th>In / Out</th>
                <th>Speed</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>${recentRowsHtml}</tbody>
          </table>
        </div>
      `
          : `<div class="empty-state">${icon('activity', 26)}<h3>No AI usage logged yet</h3><p>Use any AI action (Study, Simpler, Cheat sheet, or Check) — every call and its token count will appear here.</p></div>`
      }
    </section>
  `;
}

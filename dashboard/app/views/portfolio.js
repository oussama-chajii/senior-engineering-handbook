import { icon } from '../core/icons.js';
import { esc, statusDotContent } from '../core/utils.js';

export function renderPortfolioView(store, ui) {
  const s = store.state;
  const m = store.getMetrics();
  const phaseMap = Object.fromEntries(m.phaseStats.map((p) => [p.id, p]));
  const ciMap = ui.githubCi?.repos || {};

  const pinCards = s.portfolio.pins
    .map((pin) => {
      const doneChecks = pin.checklist.filter((c) => c.done).length;
      const pct = pin.checklist.length ? Math.round((doneChecks / pin.checklist.length) * 100) : 0;
      const badgeCls = pin.status === 'public' ? 'badge-success' : '';
      const badgeTxt = pin.status === 'public' ? 'Public' : 'Private';

      const ci = ciMap[pin.name];
      let ciBadge = '';
      if (ci) {
        if (ci.conclusion === 'success') {
          ciBadge = `<a class="badge badge-success" href="${esc(ci.runUrl)}" target="_blank" rel="noopener">${icon('checkCircle', 12)} CI passing${ci.pushedAt ? ` · ${esc(ci.pushedAt)}` : ''}</a>`;
        } else if (ci.conclusion === 'failure' || ci.conclusion === 'cancelled') {
          ciBadge = `<a class="badge badge-danger" href="${esc(ci.runUrl)}" target="_blank" rel="noopener">${icon('alertCircle', 12)} CI failing${ci.pushedAt ? ` · ${esc(ci.pushedAt)}` : ''}</a>`;
        } else if (ci.error && pin.status === 'public') {
          ciBadge = `<span class="badge badge-warning">CI: ${esc(ci.error)}</span>`;
        } else if (pin.status === 'public') {
          ciBadge = `<span class="badge">CI: ${esc(ci.conclusion)}${ci.pushedAt ? ` · ${esc(ci.pushedAt)}` : ''}</span>`;
        }
      }

      return `
        <div class="card">
          <div class="card-header" style="margin-bottom:8px;">
            <div>
              <h2 class="card-title">
                ${pin.url ? `<a href="${esc(pin.url)}" target="_blank" rel="noopener">${esc(pin.name)} ${icon('externalLink', 13)}</a>` : esc(pin.name)}
              </h2>
              <div class="text-muted" style="font-size:12px;margin-top:2px;">${esc(pin.source)}</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              ${ciBadge}
              <span class="badge ${badgeCls}">${badgeTxt}</span>
            </div>
          </div>
          <p class="text-secondary" style="font-size:13px;margin:0 0 10px;">${esc(pin.proves)}</p>
          <div class="progress-track" style="margin-bottom:10px;">
            <div class="progress-fill" style="width:${pct}%;background:var(--success);"></div>
          </div>
          ${pin.checklist
            .map(
              (c, i) => `
              <label style="display:flex;align-items:flex-start;gap:8px;padding:4px 0;font-size:12.5px;cursor:pointer;">
                <input type="checkbox" ${c.done ? 'checked' : ''} data-action="toggle-pin-check" data-pin="${pin.pin}" data-idx="${i}" style="margin-top:2px;" />
                <span class="${c.done ? 'text-muted' : ''}" style="${c.done ? 'text-decoration:line-through;' : ''}">${esc(c.text)}</span>
              </label>
            `
            )
            .join('')}
        </div>
      `;
    })
    .join('');

  const phaseProjectRows = (s.portfolio.phaseProjects || [])
    .map((proj) => {
      const ps = phaseMap[proj.phaseId];
      const phasePct = ps ? ps.percent : 0;
      const dotStatus = proj.status === 'shipped' ? 'done' : proj.status === 'building' ? 'built_gap' : 'todo';
      const statusLabel =
        proj.status === 'shipped' ? 'Shipped' : proj.status === 'building' ? 'Building' : 'Planned';
      return `
        <div style="padding:14px 16px;border:1px solid var(--border-default);border-radius:var(--radius-sm);background:var(--bg-inset);">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;flex:1;">
              <button class="status-dot-btn s-${dotStatus}" type="button" data-action="cycle-phase-project" data-id="${esc(proj.id)}" title="${statusLabel} — click to change" aria-label="${statusLabel}">${statusDotContent(dotStatus)}</button>
              <strong style="color:var(--text-primary);font-size:14px;">${esc(proj.title)}</strong>
              <span class="mono text-muted" style="font-size:11.5px;">${esc(proj.phaseLabel)}${ps ? ` · ${phasePct}%` : ''}</span>
            </div>
            <button class="btn btn-xs" type="button" style="flex-shrink:0;" data-action="open-study-room" data-mode="lab" data-topic="${esc(`${proj.title} (${proj.phaseLabel})`)}" data-track="Core Roadmap" data-context="${esc(`Project idea: ${proj.idea}. Stack: ${proj.stack}`)}">${icon('sparkles', 12)} Guide</button>
          </div>
          <div class="text-secondary" style="font-size:13px;line-height:1.5;margin-bottom:4px;">${esc(proj.idea)}</div>
          <div class="mono text-muted" style="font-size:11.5px;">${esc(proj.stack)}</div>
        </div>
      `;
    })
    .join('');

  const cvRows = (s.cvEvidence || [])
    .map(
      (c) => `
        <tr>
          <td>
            <div style="font-weight:500;color:var(--text-primary);">${esc(c.claim)}</div>
            <div class="text-muted" style="font-size:11.5px;">${esc(c.builtIn)} · ${esc(c.proofArtifact)}</div>
          </td>
          <td style="min-width:190px;width:36%;">
            <input class="input" placeholder="Enter real metric…" title="${esc(c.metricLabel)}" value="${esc(c.metricValue || '')}" data-action="cv-metric-input" data-id="${esc(c.id)}" />
          </td>
          <td>
            ${c.metricValue?.trim() ? `<span class="badge badge-success">${icon('checkCircle', 12)} Measured</span>` : `<span class="badge">Pending</span>`}
          </td>
        </tr>
      `
    )
    .join('');

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Portfolio &amp; CV</h1>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" data-action="check-github-ci" ${ui.githubCiLoading ? 'disabled' : ''}>
          ${ui.githubCiLoading ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Checking CI…' : `${icon('refreshCw', 13)} Check live CI`}
        </button>
        <a class="btn btn-sm" href="https://github.com/oussama-chajii" target="_blank" rel="noopener">
          github.com/oussama-chajii ${icon('externalLink', 13)}
        </a>
      </div>
    </div>

    <section class="grid-2">${pinCards}</section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('folderGit', 16)} Phase project ideas (Phases 1–8)</h2>
        <span class="card-subtitle">${(s.portfolio.phaseProjects || []).filter((p) => p.status === 'shipped').length}/${(s.portfolio.phaseProjects || []).length} shipped</span>
      </div>
      <div style="display:grid;gap:10px;">
        ${phaseProjectRows}
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('award', 16)} CV evidence (${m.cvMeasured}/${m.cvTotal} measured)</h2>
        <div class="filter-bar">
          <button class="btn btn-sm" data-action="copy-cv" data-lang="en">${icon('copy', 13)} Copy EN</button>
          <button class="btn btn-sm" data-action="copy-cv" data-lang="de">${icon('copy', 13)} Copy DE</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>CV claim</th><th>Measured number</th><th>Status</th></tr></thead>
          <tbody>${cvRows}</tbody>
        </table>
      </div>
    </section>
  `;
}

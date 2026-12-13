import { icon } from '../core/icons.js';
import { esc, statusDotContent, statusLabelText, getAiBranding } from '../core/utils.js';

export function renderRoadmap(store, ui) {
  const m = store.getMetrics();
  const sub = ui.roadmapSub || 'core';

  const header = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Roadmap</h1>
      </div>
      <div class="segmented-tabs" role="tablist" aria-label="Roadmap tracks">
        <button class="seg-tab ${sub === 'core' ? 'active' : ''}" role="tab" aria-selected="${sub === 'core'}" data-roadmap-sub="core">
          ${icon('code', 14)} Core
        </button>
        <button class="seg-tab ${sub === 'ai' ? 'active' : ''}" role="tab" aria-selected="${sub === 'ai'}" data-roadmap-sub="ai">
          ${icon('cpu', 14)} AI (${m.aiGap})
        </button>
        <button class="seg-tab ${sub === 'cloud' ? 'active' : ''}" role="tab" aria-selected="${sub === 'cloud'}" data-roadmap-sub="cloud">
          ${icon('cloud', 14)} AWS &amp; Phase 9
        </button>
      </div>
    </div>
  `;

  if (sub === 'ai') return header + renderRoadmapAi(store, ui);
  if (sub === 'cloud') return header + renderRoadmapCloud(store);
  return header + renderRoadmapCore(store, ui);
}

function renderRoadmapCore(store, ui) {
  const s = store.state;
  const ai = getAiBranding(ui);
  const q = ui.search.trim().toLowerCase();
  const statusFilter = ui.roadmapStatus || 'all';

  const statusPills = [
    ['all', 'All topics'],
    ['done', 'Learned'],
    ['built_gap', 'Build gap'],
    ['todo', 'To learn'],
    ['new', 'Nov 2026 additions'],
  ]
    .map(([key, label]) => `<button class="pill-tab ${statusFilter === key ? 'active' : ''}" data-roadmap-status="${key}">${label}</button>`)
    .join('');

  const accordions = s.phases
    .map((p) => {
      let total = 0;
      let done = 0;
      const weeksHtml = p.weeks
        .map((w) => {
          for (const t of w.topics) {
            total++;
            if (t.status === 'done') done++;
          }
          const matching = w.topics.filter((t) => {
            if (statusFilter === 'new' && !t.isNew) return false;
            if (['done', 'built_gap', 'todo'].includes(statusFilter) && t.status !== statusFilter) return false;
            if (q && !`${t.title} ${w.title} ${p.title} ${t.notes?.what || ''}`.toLowerCase().includes(q)) return false;
            return true;
          });
          if (!matching.length) return '';

          const topicsHtml = matching
            .map((t) => {
              const hasNotes = Boolean(t.notes?.what || t.notes?.why || t.notes?.whenNot || t.notes?.example);
              return `
                <div class="topic-row ${t.isCurrent ? 'is-current' : ''}">
                  <button class="status-dot-btn s-${t.status}" data-action="cycle-core-status" data-phase="${p.id}" data-week="${w.week}" data-topic="${t.id}" title="${statusLabelText(t.status)} — click to change" aria-label="${statusLabelText(t.status)}">
                    ${statusDotContent(t.status)}
                  </button>
                  <div class="topic-title">
                    ${t.isCurrent ? `<span class="badge badge-accent" style="margin-right:6px;">Active</span>` : ''}
                    ${esc(t.title)}
                    ${t.completedDate ? `<span class="mono text-muted" style="font-size:11.5px;margin-left:6px;white-space:nowrap;">${esc(t.completedDate)}</span>` : ''}
                  </div>
                  <div class="topic-actions">
                    <button class="icon-btn" type="button" data-action="ai-cheatsheet" data-topic="${esc(t.title)}" data-track="Core Roadmap" data-context="${esc(`Phase ${p.number} Week ${w.week}: ${w.title}`)}" title="30-second cheat sheet (${ai.name})" aria-label="30-second cheat sheet">
                      ${icon('bookOpen', 14)}
                    </button>
                    <button class="icon-btn ${hasNotes ? 'is-accent' : ''}" type="button" data-action="edit-topic-note" data-phase="${p.id}" data-week="${w.week}" data-topic="${t.id}" title="${hasNotes ? 'Edit 4-point note' : 'Add 4-point note'}" aria-label="4-point note">
                      ${icon('fileText', 14)}
                    </button>
                    ${
                      t.isCurrent
                        ? ''
                        : `<button class="icon-btn" type="button" data-action="set-current-core" data-phase="${p.id}" data-week="${w.week}" data-topic="${t.id}" title="Set as active topic" aria-label="Set as active topic">${icon('target', 14)}</button>`
                    }
                    <button class="btn btn-xs ${t.isCurrent ? 'btn-primary' : ''}" type="button" data-action="open-study-room" data-topic="${esc(t.title)}" data-track="Core Roadmap" data-context="${esc(`Phase ${p.number} Week ${w.week}: ${w.title}`)}" data-phase="${esc(p.id)}" data-week="${w.week}" data-topic-id="${esc(t.id)}" title="Open interactive lesson (${ai.name})">
                      ${icon('sparkles', 12)} Study
                    </button>
                  </div>
                </div>
              `;
            })
            .join('');

          return `
            <div class="week-block">
              <div class="week-header">
                <strong>Week ${w.week} · ${esc(w.title)}</strong>
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--text-muted);cursor:pointer;">
                  <input type="checkbox" ${w.capstoneDone ? 'checked' : ''} data-action="toggle-capstone-week" data-phase="${p.id}" data-week="${w.week}" />
                  Capstone proof: ${esc(w.capstoneProof)}
                </label>
              </div>
              ${topicsHtml}
            </div>
          `;
        })
        .join('');

      if (!weeksHtml) return '';
      const isOpen = Boolean(q || statusFilter !== 'all' || ui.openPhases.has(p.id));
      const pct = total ? Math.round((done / total) * 100) : 0;

      return `
        <section class="phase-accordion">
          <button class="phase-summary" type="button" data-action="toggle-phase" data-phase="${p.id}" aria-expanded="${isOpen}">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <span class="text-muted">${isOpen ? icon('chevronDown', 16) : icon('chevronRight', 16)}</span>
              <div>
                <div style="font-weight:600;font-size:14.5px;color:var(--text-primary);">
                  Phase ${p.number} · ${esc(p.title)} <span class="text-muted" style="font-weight:400;">(${esc(p.weeksLabel)})</span>
                </div>
                <div class="text-muted" style="font-size:12px;margin-top:2px;">${esc(p.goal)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
              ${p.optional ? '<span class="badge">Optional</span>' : ''}
              <span class="mono text-secondary" style="font-size:12.5px;">${done}/${total} (${pct}%)</span>
            </div>
          </button>
          ${isOpen ? `<div class="phase-body">${weeksHtml}</div>` : ''}
        </section>
      `;
    })
    .join('');

  return `
    <div class="filter-bar">${statusPills}</div>
    ${accordions || `<div class="card empty-state">${icon('search', 24)}<h3>No matching topics</h3><p>Try clearing the filter or search query.</p></div>`}
  `;
}

function renderRoadmapAi(store, ui) {
  const s = store.state;
  const m = store.getMetrics();
  const ai = getAiBranding(ui);
  const q = ui.search.trim().toLowerCase();

  const buildGapCards = m.aiBuildGaps
    .map(
      ({ section, item }) => `
        <div class="inset-row" style="flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <div style="font-weight:600;color:var(--text-primary);">${esc(item.title)}</div>
            <div class="text-muted" style="font-size:12px;">Section ${section.number} · ${esc(section.title)}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <input class="input" style="width:200px;max-width:100%;" placeholder="e.g. hit@3 62% -> 81%" value="${esc(item.metricProof || '')}" data-action="ai-metric-input" data-section="${section.number}" data-item="${item.id}" />
            <button class="btn btn-xs btn-primary" type="button" data-action="open-study-room" data-mode="lab" data-topic="${esc(item.title)}" data-track="AI Engineering" data-context="${esc(`Section ${section.number} (${section.title}) — close build gap with runnable code & measured proof`)}" data-section="${section.number}" data-item="${esc(item.id)}" title="Open lab guide (${ai.name})">${icon('sparkles', 12)} Build</button>
            <button class="icon-btn" type="button" data-action="graduate-ai-gap" data-section="${section.number}" data-item="${item.id}" title="Mark as mastered" aria-label="Mark as mastered" style="color:var(--success);">${icon('checkCircle', 16)}</button>
          </div>
        </div>
      `
    )
    .join('');

  const sectionsHtml = s.aiTrack.sections
    .map((sec) => {
      const items = sec.items.filter((it) => !q || `${sec.title} ${it.title}`.toLowerCase().includes(q));
      if (!items.length) return '';
      return `
        <div class="week-block">
          <div class="week-header">
            <strong>Section ${sec.number} · ${esc(sec.title)}</strong>
            ${sec.number === s.aiTrack.currentSection ? '<span class="badge badge-accent">Active</span>' : ''}
          </div>
          ${items
            .map(
              (it) => `
              <div class="topic-row">
                <button class="status-dot-btn s-${it.status}" data-action="cycle-ai-status" data-section="${sec.number}" data-item="${it.id}" title="${statusLabelText(it.status)} — click to change" aria-label="${statusLabelText(it.status)}">
                  ${statusDotContent(it.status)}
                </button>
                <div class="topic-title">
                  ${esc(it.title)}
                  ${it.metricProof ? `<span class="mono text-success" style="font-size:11.5px;margin-left:8px;">✓ ${esc(it.metricProof)}</span>` : ''}
                </div>
                <div class="topic-actions">
                  <button class="icon-btn" type="button" data-action="ai-cheatsheet" data-topic="${esc(it.title)}" data-track="AI Engineering" data-context="${esc(`Section ${sec.number}: ${sec.title}`)}" title="30-second cheat sheet (${ai.name})" aria-label="30-second cheat sheet">
                    ${icon('bookOpen', 14)}
                  </button>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      `;
    })
    .join('');

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('wrench', 16)} Build gaps to prove (${m.aiGap})</h2>
          <div class="card-subtitle">Concepts learned in theory — record a working measurement to graduate each one to Learned</div>
        </div>
        <span class="badge badge-success">${m.aiDone}/${m.aiTotal} AI learned (${m.aiPercent}%)</span>
      </div>
      ${buildGapCards || `<div class="empty-state">${icon('checkCircle', 24)}<h3>Zero build gaps</h3><p>Every AI concept you learned has been built and measured.</p></div>`}
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">11-section AI engineering checklist</h2>
      </div>
      ${sectionsHtml}
    </section>
  `;
}

function renderRoadmapCloud(store) {
  const s = store.state;
  const m = store.getMetrics();
  const aws = s.awsTrack;

  const stageRows = aws.stages
    .map(
      (st) => `
        <tr>
          <td class="mono">Stage ${st.stage}</td>
          <td style="color:var(--text-primary);">${esc(st.focus)}</td>
          <td class="mono">${esc(st.coreWeeks)}</td>
          <td>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <button class="status-cycle-btn s-${st.status === 'in_progress' ? 'built_gap' : st.status}" data-action="cycle-aws-stage" data-stage="${st.stage}">
                ${st.status === 'done' ? `${icon('checkCircle', 13)} Done` : st.status === 'in_progress' ? `${icon('play', 12)} Active` : `${icon('circle', 13)} Planned`}
              </button>
              <button class="btn btn-xs" type="button" data-action="aws-lecture-quiz" data-topic="${esc(`AWS Stage ${st.stage}: ${st.focus}`)}" title="Generate a 3-question AWS SAA quiz for this stage">
                ${icon('helpCircle', 12)} Quiz stage
              </button>
            </div>
          </td>
        </tr>
      `
    )
    .join('');

  const beChecks = s.dynamicsPhase9.backendPrereqs
    .map(
      (p) => `
        <label style="display:flex;align-items:center;gap:8px;padding:5px 0;cursor:pointer;">
          <input type="checkbox" ${p.done ? 'checked' : ''} data-action="toggle-dyn-prereq" data-group="backendPrereqs" data-id="${p.id}" />
          <span class="${p.done ? 'text-success' : ''}">${esc(p.label)}</span>
        </label>
      `
    )
    .join('');

  const awsChecks = s.dynamicsPhase9.awsPrereqs
    .map(
      (p) => `
        <label style="display:flex;align-items:center;gap:8px;padding:5px 0;cursor:pointer;">
          <input type="checkbox" ${p.done ? 'checked' : ''} data-action="toggle-dyn-prereq" data-group="awsPrereqs" data-id="${p.id}" />
          <span class="${p.done ? 'text-success' : ''}">${esc(p.label)}</span>
        </label>
      `
    )
    .join('');

  return `
    <section class="grid-7-5">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('cloud', 16)} AWS SAA-C03 companion track</h2>
            <div class="card-subtitle">${esc(aws.courseTitle)}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${aws.resumeUrl ? `<a class="btn btn-primary btn-xs" href="${esc(aws.resumeUrl)}" target="_blank" rel="noopener">Continue on Udemy ${icon('externalLink', 12)}</a>` : ''}
            <button class="btn btn-xs" data-action="aws-plus-one">+1 lecture</button>
            <span class="badge badge-accent mono">${aws.percent}%</span>
          </div>
        </div>

        <div class="form-row-2" style="margin-bottom:14px;">
          <div class="form-group">
            <label for="awsLecInput">Completed lectures (out of ${aws.totalLectures})</label>
            <input id="awsLecInput" type="number" min="0" max="${aws.totalLectures}" class="input mono" value="${aws.currentLecture}" data-action="aws-lecture-change" />
          </div>
          <div class="form-group">
            <label for="awsNextInput">Next lecture</label>
            <input id="awsNextInput" type="text" class="input" value="${esc(aws.nextLecture)}" data-action="aws-next-change" />
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Stage</th><th>Course focus</th><th>Core weeks</th><th>Status</th></tr></thead>
            <tbody>${stageRows}</tbody>
          </table>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:16px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${m.dynDone === m.dynTotal ? icon('unlock', 16) : icon('lock', 16)} Phase 9 · Dynamics 365 unlock gate</h2>
              <div class="card-subtitle">${m.dynDone} of ${m.dynTotal} prerequisites complete (${m.dynPercent}%)</div>
            </div>
            <span class="badge ${m.dynDone === m.dynTotal ? 'badge-success' : 'badge-danger'}">
              ${m.dynDone === m.dynTotal ? 'Unlocked' : 'Locked'}
            </span>
          </div>
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${m.dynPercent}%;background:var(--accent);"></div>
          </div>
          <div class="grid-2">
            <div>
              <div class="text-muted" style="font-weight:600;font-size:11.5px;text-transform:uppercase;margin-bottom:6px;">Backend (${m.beDone}/${m.beTotal})</div>
              ${beChecks}
            </div>
            <div>
              <div class="text-muted" style="font-weight:600;font-size:11.5px;text-transform:uppercase;margin-bottom:6px;">AWS (${m.awsDone}/${m.awsTotal})</div>
              ${awsChecks}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">Secondary Saturday blocks</h2></div>
          <div class="inset-row">
            <div>
              <div style="font-weight:500;">Laravel</div>
              <div class="text-muted" style="font-size:12px;">${esc(s.secondaryTracks.laravel.nextStep)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${s.secondaryTracks.laravel.resumeUrl ? `<a class="btn btn-xs" href="${esc(s.secondaryTracks.laravel.resumeUrl)}" target="_blank" rel="noopener">Udemy ${icon('externalLink', 11)}</a>` : ''}
              <input type="number" min="0" max="100" aria-label="Laravel percent" class="input mono" style="width:72px;" value="${s.secondaryTracks.laravel.percent}" data-action="sec-percent" data-key="laravel" />
              <span class="mono text-muted">%</span>
            </div>
          </div>
          <div class="inset-row">
            <div>
              <div style="font-weight:500;">WordPress (postponed)</div>
              <div class="text-muted" style="font-size:12px;">${esc(s.secondaryTracks.wordpress.nextStep)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <input type="number" min="0" max="100" aria-label="WordPress percent" class="input mono" style="width:72px;" value="${s.secondaryTracks.wordpress.percent}" data-action="sec-percent" data-key="wordpress" />
              <span class="mono text-muted">%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

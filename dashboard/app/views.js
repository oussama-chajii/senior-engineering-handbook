import {
  renderDonutChart,
  renderWeeklyHoursChart,
  renderPhaseBars,
  renderActivityHeatmap,
  renderSkillRadarChart,
} from './charts.js';
import { icon } from './icons.js';
import { addDaysIso } from './store.js';

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function highlightCode(raw) {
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

function statusButtonContent(status) {
  if (status === 'done') return `${icon('checkCircle', 13)} Learned`;
  if (status === 'built_gap') return `${icon('wrench', 13)} Build gap`;
  return `${icon('circle', 13)} To learn`;
}

function confidenceBadge(c) {
  if (c >= 3) return `<span class="badge badge-success">${icon('checkCircle', 12)} Solid</span>`;
  if (c === 2) return `<span class="badge badge-warning">${icon('alertCircle', 12)} Explainable</span>`;
  return `<span class="badge badge-danger">${icon('alertCircle', 12)} Shaky</span>`;
}

/* ===========================
   VIEW 1: OVERVIEW
   =========================== */
export function renderOverview(store) {
  const s = store.state;
  const m = store.getMetrics();
  const currentCoreLabel = m.currentCoreTopic
    ? `Week ${m.currentCoreTopic.week.week}: ${m.currentCoreTopic.topic.title}`
    : 'Pick your active topic in Roadmap';

  const donut = renderDonutChart({
    segments: [
      { value: m.coreDone + m.aiDone, color: '#10b981' },
      { value: m.coreGap + m.aiGap, color: '#f59e0b' },
      { value: Math.max(1, m.coreTotal - m.coreDone - m.coreGap + (m.aiTotal - m.aiDone - m.aiGap)), color: 'rgba(148,163,184,0.2)' },
    ],
    centerValue: `${m.coreDone + m.aiDone}`,
    centerLabel: 'Topics learned',
  });

  const dueRows = m.dueWeakPoints
    .slice(0, 5)
    .map(
      (w) => `
        <tr>
          <td style="color:var(--text-primary);font-weight:500;">${esc(w.topic)}</td>
          <td><span class="badge">${esc(w.track)}</span></td>
          <td>${confidenceBadge(w.confidence)}</td>
          <td class="mono">${esc(w.nextReview || 'Today')}</td>
          <td style="max-width:320px;">${esc(w.rule)}</td>
          <td><button class="btn btn-xs" data-action="review-wp" data-id="${esc(w.id)}">Review</button></td>
        </tr>
      `
    )
    .join('');

  const driftBanner = m.dormantTracks.length
    ? `
      <section class="drift-notice" role="status">
        <div class="drift-notice-body">
          <span class="text-warning">${icon('alertCircle', 16)}</span>
          <div>
            <strong>Track drift alert:</strong>
            ${m.dormantTracks
              .map((d) => `${esc(d.track)} (${d.daysAgo === null ? 'no logged session yet' : `${d.daysAgo}d ago`})`)
              .join(' · ')}
          </div>
        </div>
        <button class="btn btn-xs" data-nav="roadmap">Open roadmap</button>
      </section>
    `
    : '';

  const rec = m.recommendedNext;
  const recCoreLink =
    rec.track === 'Core Roadmap' && m.currentCoreTopic
      ? `data-phase="${esc(m.currentCoreTopic.phase.id)}" data-week="${m.currentCoreTopic.week.week}" data-topic-id="${esc(m.currentCoreTopic.topic.id)}"`
      : '';
  const pendingAwsQuiz =
    s.awsTrack?.lastCompletedLecture && !s.awsTrack.lastCompletedLecture.quizDone
      ? s.awsTrack.lastCompletedLecture
      : null;
  const awsQuizBanner = pendingAwsQuiz
    ? `
      <section class="drift-notice" style="background:var(--accent-soft);border-color:var(--accent-border);" role="status">
        <div class="drift-notice-body">
          ${icon('helpCircle', 16)}
          <div>
            <strong>Finished on Udemy:</strong> ${esc(pendingAwsQuiz.title)} — ready for a quick 3-question check?
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-xs" type="button" data-action="aws-lecture-quiz" data-topic="${esc(pendingAwsQuiz.title)}">${icon('sparkles', 12)} Take 3-Q quiz</button>
          <button class="btn btn-xs" type="button" data-action="dismiss-aws-quiz">Skip</button>
        </div>
      </section>
    `
    : '';

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Overview</h1>
        <p class="page-subtitle">${esc(s.meta.profile)} · Flexible target ${s.meta.weeklyMinHours}–${s.meta.weeklyMaxHours}h/wk · Streak: ${m.weeklyStreak} wk</p>
      </div>
    </div>

    ${awsQuizBanner}
    ${driftBanner}

    <!-- Flexible Rotation Focus Card -->
    <section class="focus-card">
      <div>
        <div class="focus-kicker">${icon('target', 13)} Next in rotation · Core → AI → AWS</div>
        <div class="focus-title">${
          rec.resumeUrl
            ? `<a href="${esc(rec.resumeUrl)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:8px;">${esc(rec.track)} — ${esc(rec.activeLabel)} ${icon('externalLink', 15)}</a>`
            : `${esc(rec.track)} — ${esc(rec.activeLabel)}`
        }</div>
        <div class="focus-sub">${
          rec.track === 'AWS SAA'
            ? `${esc(rec.reason)} · Watch the lecture on Udemy, then take a quick 3-question Gemini quiz here.`
            : `${esc(rec.reason)} · Study right inside Learning OS with Gemini, or do a 15-min quiz.`
        }</div>
      </div>
      <div class="focus-actions">
        ${
          rec.track === 'AWS SAA'
            ? `${rec.resumeUrl ? `<a class="btn btn-primary btn-sm" href="${esc(rec.resumeUrl)}" target="_blank" rel="noopener">${icon('externalLink', 14)} Open on Udemy</a>` : ''}
               <button class="btn btn-sm" type="button" data-action="aws-lecture-quiz" data-topic="${esc(pendingAwsQuiz?.title || s.awsTrack.nextLecture)}">${icon('helpCircle', 14)} Quiz lecture (3 Qs)</button>`
            : `<button class="btn btn-primary btn-sm" type="button" data-action="open-study-room" data-topic="${esc(rec.activeLabel)}" data-track="${esc(rec.track)}" data-context="Flexible rotation study session" ${recCoreLink}>${icon('sparkles', 14)} Start AI lesson</button>`
        }
        <button class="btn btn-sm" data-action="open-light-quiz">${icon('helpCircle', 14)} 15-min light quiz</button>
        <button class="btn btn-sm" data-nav="study">${icon('play', 14)} Timer</button>
      </div>
    </section>

    <!-- 4 Clean KPI Cards (Monochrome Lucide Icons) -->
    <section class="grid-4">
      <div class="card kpi-card">
        <div>
          <div class="kpi-label">Core roadmap</div>
          <div class="kpi-value-row">
            <span class="kpi-value">${m.corePercent}%</span>
          </div>
          <div class="kpi-meta">${m.coreDone} of ${m.coreTotal} topics learned</div>
        </div>
        <div class="kpi-icon-tile">${icon('checkCircle', 17)}</div>
      </div>

      <div class="card kpi-card">
        <div>
          <div class="kpi-label">Weak points due</div>
          <div class="kpi-value-row">
            <span class="kpi-value ${m.dueWeakPoints.length ? 'text-danger' : 'text-success'}">${m.dueWeakPoints.length}</span>
          </div>
          <div class="kpi-meta">${m.shakyCount} shaky · ${m.explainableCount} explainable</div>
        </div>
        <div class="kpi-icon-tile">${icon('alertCircle', 17)}</div>
      </div>

      <div class="card kpi-card">
        <div>
          <div class="kpi-label">AI build gaps</div>
          <div class="kpi-value-row">
            <span class="kpi-value ${m.aiGap ? 'text-warning' : 'text-success'}">${m.aiGap}</span>
          </div>
          <div class="kpi-meta">${m.aiDone} of ${m.aiTotal} AI topics learned</div>
        </div>
        <div class="kpi-icon-tile">${icon('wrench', 17)}</div>
      </div>

      <div class="card kpi-card">
        <div>
          <div class="kpi-label">AWS &amp; Phase 9 gate</div>
          <div class="kpi-value-row">
            <span class="kpi-value">${m.awsPercent}%</span>
          </div>
          <div class="kpi-meta">Phase 9 unlock: ${m.dynDone} of ${m.dynTotal} prerequisites</div>
        </div>
        <div class="kpi-icon-tile">${icon('cloud', 17)}</div>
      </div>
    </section>

    <!-- Active Tracks + Mastery Distribution -->
    <section class="grid-7-5">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('layers', 16)} Active tracks</h2>
            <div class="card-subtitle">Click any track to jump straight into its checklist</div>
          </div>
        </div>

        <button class="track-row" type="button" data-nav="roadmap" data-sub="core">
          <span class="track-icon-box">${icon('code', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">Core roadmap · Phase 1 (Weeks 1–6)</span>
            <span class="track-sub" style="display:block;">${esc(currentCoreLabel)}</span>
          </span>
          <span class="track-right mono">${m.phaseStats[0].percent}% ${icon('chevronRight', 15)}</span>
        </button>

        <button class="track-row" type="button" data-nav="roadmap" data-sub="ai">
          <span class="track-icon-box">${icon('cpu', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">AI engineering · Section ${m.activeAiSection.number} (${esc(m.activeAiSection.title)})</span>
            <span class="track-sub" style="display:block;">${m.aiDone} learned · ${m.aiGap} concepts waiting for code &amp; metrics</span>
          </span>
          <span class="track-right mono">${m.aiPercent}% ${icon('chevronRight', 15)}</span>
        </button>

        <div class="track-row" style="cursor:pointer;" data-nav="roadmap" data-sub="cloud">
          <span class="track-icon-box">${icon('cloud', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">AWS SAA-C03 · Stage ${s.awsTrack.currentStage}</span>
            <span class="track-sub" style="display:block;">Next: ${esc(s.awsTrack.nextLecture)} (${s.awsTrack.currentLecture} of ${s.awsTrack.totalLectures} lectures)</span>
          </span>
          <span class="track-right mono" style="gap:8px;">
            ${
              s.awsTrack.resumeUrl
                ? `<a class="btn btn-xs" href="${esc(s.awsTrack.resumeUrl)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Udemy ${icon('externalLink', 12)}</a>`
                : ''
            }
            <span>${m.awsPercent}%</span> ${icon('chevronRight', 15)}
          </span>
        </div>

        <button class="track-row" type="button" data-nav="roadmap" data-sub="cloud">
          <span class="track-icon-box">${icon('lock', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">Phase 9 · Dynamics 365 &amp; Dataverse</span>
            <span class="track-sub" style="display:block;">Locked · Backend ${m.beDone}/${m.beTotal} · AWS ${m.awsDone}/${m.awsTotal}</span>
          </span>
          <span class="track-right mono">${m.dynPercent}% ${icon('chevronRight', 15)}</span>
        </button>

        <button class="track-row" type="button" data-nav="portfolio">
          <span class="track-icon-box">${icon('folderGit', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">Next portfolio repo · legacy-invoice-refactor</span>
            <span class="track-sub" style="display:block;">Unlocks after Phase 1 (${m.phaseStats[0].total - m.phaseStats[0].done} topics remaining)</span>
          </span>
          <span class="track-right">${icon('chevronRight', 15)}</span>
        </button>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Mastery breakdown</h2>
          <span class="card-subtitle">Core + AI combined</span>
        </div>
        ${donut}
        <div class="inset-row">
          <div>
            <div style="font-weight:500;">Study hours this week</div>
            <div class="text-muted" style="font-size:12px;">Target ${s.meta.weeklyMinHours}–${s.meta.weeklyMaxHours}h · ${m.totalHoursLogged}h total logged</div>
          </div>
          <span class="mono" style="font-weight:700;">${m.hoursThisWeek}h</span>
        </div>
        <div class="inset-row">
          <div>
            <div style="font-weight:500;">Theory vs. built gap</div>
            <div class="text-muted" style="font-size:12px;">Concepts needing a working lab or metric</div>
          </div>
          <span class="badge badge-warning">${icon('wrench', 12)} ${m.coreGap + m.aiGap} open</span>
        </div>
      </div>
    </section>

    <!-- 5-Axis Senior Skill Radar + Weekly Wins & Pace -->
    <section class="grid-7-5">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('target', 16)} 5-axis skill radar</h2>
            <div class="card-subtitle">Honest view across your 5 Senior pillars (theory-only gaps count half)</div>
          </div>
          <span class="badge badge-accent mono">Readiness: ${m.seniorReadiness}%</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:14px;align-items:center;">
          ${renderSkillRadarChart(m.skillRadar, 260)}
          <div style="display:flex;flex-direction:column;gap:8px;min-width:0;">
            ${m.skillRadar
              .map(
                (ax) => `
                <div class="inset-row" style="padding:8px 10px;">
                  <div style="min-width:0;">
                    <div style="font-weight:600;font-size:12.5px;">${esc(ax.label)}</div>
                    <div class="text-muted" style="font-size:11.5px;">${esc(ax.detail)}</div>
                  </div>
                  <span class="mono" style="font-weight:700;font-size:12.5px;color:${ax.value >= 50 ? 'var(--success)' : ax.value >= 25 ? 'var(--accent)' : 'var(--text-secondary)'};">${ax.value}%</span>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('flame', 16)} This week&rsquo;s wins &amp; pace</h2>
            <div class="card-subtitle">Week of ${esc(m.weeklyWins.weekOf)} vs. last week</div>
          </div>
          <button class="btn btn-xs" data-action="export-weekly-review" title="Save this week's automatic summary to Obsidian">${icon('bookOpen', 12)} Save to Obsidian</button>
        </div>

        <div class="inset-row">
          <div>
            <div style="font-weight:500;">Study hours vs. last week</div>
            <div class="text-muted" style="font-size:12px;">${m.weeklyWins.sessionsThisWeek} session(s) this week · ${m.weeklyWins.hoursLastWeek}h last week</div>
          </div>
          <span class="badge ${m.weeklyWins.hoursDelta >= 0 ? 'badge-success' : 'badge-warning'} mono">
            ${m.weeklyWins.hoursDelta >= 0 ? '+' : ''}${m.weeklyWins.hoursDelta}h
          </span>
        </div>

        <div class="inset-row">
          <div>
            <div style="font-weight:500;">Core topics finished this week</div>
            <div class="text-muted" style="font-size:12px;">AWS progress: ${m.weeklyWins.awsLecturesTotal}/${s.awsTrack.totalLectures} lectures (Stage ${s.awsTrack.currentStage})</div>
          </div>
          <span class="mono" style="font-weight:700;">+${m.weeklyWins.topicsDoneThisWeek}</span>
        </div>

        <div class="inset-row">
          <div>
            <div style="font-weight:500;">Smart flashcards (Anki)</div>
            <div class="text-muted" style="font-size:12px;">${m.vocabMasteredCount} of ${m.weeklyWins.vocabTotal} mastered (14d+ interval)</div>
          </div>
          <button class="btn btn-xs" data-action="open-vocab-flashcards">${m.vocabDueCount} due &rarr;</button>
        </div>

        <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
          <div style="font-weight:600;font-size:12.5px;">Estimated finish-line pace</div>
          <div class="text-secondary" style="font-size:12px;">
            &bull; Phase 1 Core: ${m.weeklyWins.phase1Remaining > 0 ? `<strong>${m.weeklyWins.phase1Remaining} topics left</strong> (~${m.weeklyWins.phase1EtaWeeks} wks at flexible pace)` : '<span class="text-success">Completed!</span>'}
          </div>
          <div class="text-secondary" style="font-size:12px;">
            &bull; AWS Stage 3: ${m.weeklyWins.awsStage3Remaining > 0 ? `<strong>${m.weeklyWins.awsStage3Remaining} lectures left</strong> (~${m.weeklyWins.awsStage3EtaWeeks} wks at ~12/wk)` : '<span class="text-success">Stage 3 reached!</span>'}
          </div>
        </div>
      </div>
    </section>

    <!-- Due Weak Points Table -->
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('alertCircle', 16)} Due for spaced review</h2>
          <div class="card-subtitle">Explain each rule aloud without notes before checking the answer</div>
        </div>
        <div class="filter-bar">
          <button class="btn btn-sm" data-action="open-add-wp">${icon('plus', 14)} Add weak point</button>
          <button class="btn btn-primary btn-sm" data-nav="weakpoints">Open flashcard deck</button>
        </div>
      </div>
      ${
        dueRows
          ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Topic</th><th>Track</th><th>Confidence</th><th>Due date</th><th>Rule to recall</th><th></th></tr></thead><tbody>${dueRows}</tbody></table></div>`
          : `<div class="empty-state">${icon('checkCircle', 28)}<h3>All caught up</h3><p>No weak points are due today. Keep advancing your active track.</p></div>`
      }
    </section>

    <!-- 16-Week Study Consistency Heatmap + Weekly Hours -->
    <section class="grid-7-5">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('flame', 16)} 16-week consistency heatmap</h2>
            <div class="card-subtitle">${m.sessionCount} sessions · ${m.totalHoursLogged}h total logged · Streak: ${m.weeklyStreak} week(s)</div>
          </div>
          ${m.quizAccuracy !== null ? `<span class="badge badge-success">Quiz accuracy: ${m.quizAccuracy}%</span>` : `<span class="badge">${m.quizCount} quiz Qs ready</span>`}
        </div>
        ${renderActivityHeatmap(s.studySessions, 16)}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Weekly study hours</h2>
          <span class="card-subtitle">Goal ${s.meta.weeklyMinHours}–${s.meta.weeklyMaxHours}h / week</span>
        </div>
        ${renderWeeklyHoursChart(s.studySessions, s.meta.weeklyMinHours, s.meta.weeklyMaxHours)}
      </div>
    </section>

    <!-- Phase Progress -->
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Phase progress (Phases 1–8)</h2>
        <span class="card-subtitle">Green = learned · Amber = build gap</span>
      </div>
      ${renderPhaseBars(m.phaseStats)}
    </section>
  `;
}

/* ===========================
   VIEW 2: UNIFIED ROADMAP (Core | AI | AWS & Phase 9)
   =========================== */
export function renderRoadmap(store, ui) {
  const m = store.getMetrics();
  const sub = ui.roadmapSub || 'core';

  const header = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Roadmap</h1>
        <p class="page-subtitle">All curriculum tracks in one place — click any status pill to cycle To learn, Build gap, or Learned</p>
      </div>
      <div class="segmented-tabs" role="tablist" aria-label="Roadmap tracks">
        <button class="seg-tab ${sub === 'core' ? 'active' : ''}" role="tab" aria-selected="${sub === 'core'}" data-roadmap-sub="core">
          ${icon('code', 14)} Core (40w)
        </button>
        <button class="seg-tab ${sub === 'ai' ? 'active' : ''}" role="tab" aria-selected="${sub === 'ai'}" data-roadmap-sub="ai">
          ${icon('cpu', 14)} AI &amp; build gaps (${m.aiGap})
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
                  <button class="status-cycle-btn s-${t.status}" data-action="cycle-core-status" data-phase="${p.id}" data-week="${w.week}" data-topic="${t.id}" title="Click to change status">
                    ${statusButtonContent(t.status)}
                  </button>
                  <div class="topic-title">
                    ${t.isCurrent ? `<span class="badge badge-accent" style="margin-right:6px;">Active</span>` : ''}
                    ${t.isNew ? `<span class="badge" style="margin-right:6px;">New</span>` : ''}
                    ${esc(t.title)}
                    ${t.completedDate ? `<span class="mono text-muted" style="font-size:11.5px;margin-left:6px;">${esc(t.completedDate)}</span>` : ''}
                  </div>
                  <div class="topic-actions">
                    <button class="btn btn-xs" type="button" data-action="ai-cheatsheet" data-topic="${esc(t.title)}" data-track="Core Roadmap" data-context="${esc(`Phase ${p.number} Week ${w.week}: ${w.title}`)}" title="Instant 30-second cheat sheet via Gemini CLI">
                      ${icon('bookOpen', 12)} 30s sheet
                    </button>
                    <button class="btn btn-xs btn-primary" type="button" data-action="open-study-room" data-topic="${esc(t.title)}" data-track="Core Roadmap" data-context="${esc(`Phase ${p.number} Week ${w.week}: ${w.title}`)}" data-phase="${esc(p.id)}" data-week="${w.week}" data-topic-id="${esc(t.id)}" title="Start full interactive AI lesson right inside Learning OS">
                      ${icon('sparkles', 12)} Study now
                    </button>
                    <button class="btn btn-xs" data-action="edit-topic-note" data-phase="${p.id}" data-week="${w.week}" data-topic="${t.id}">
                      ${icon('fileText', 12)} ${hasNotes ? 'Note' : 'Add note'}
                    </button>
                    ${
                      t.isCurrent
                        ? ''
                        : `<button class="btn btn-ghost btn-xs" data-action="set-current-core" data-phase="${p.id}" data-week="${w.week}" data-topic="${t.id}">Set active</button>`
                    }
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
  const q = ui.search.trim().toLowerCase();

  const buildGapCards = m.aiBuildGaps
    .map(
      ({ section, item }) => `
        <div class="inset-row" style="flex-wrap:wrap;">
          <div style="flex:1;min-width:240px;">
            <div style="font-weight:600;color:var(--text-primary);">${esc(item.title)}</div>
            <div class="text-muted" style="font-size:12px;">Section ${section.number} · ${esc(section.title)}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input class="input" style="width:220px;" placeholder="Measured proof (e.g. hit@3 62% -> 81%)" value="${esc(item.metricProof || '')}" data-action="ai-metric-input" data-section="${section.number}" data-item="${item.id}" />
            <button class="btn btn-xs btn-primary" type="button" data-action="open-study-room" data-mode="lab" data-topic="${esc(item.title)}" data-track="AI Engineering" data-context="${esc(`Section ${section.number} (${section.title}) — close build gap with runnable code & measured proof`)}" data-section="${section.number}" data-item="${esc(item.id)}" title="Open interactive AI lab guide inside Learning OS">${icon('sparkles', 12)} Study &amp; build</button>
            <button class="btn btn-success btn-sm" data-action="graduate-ai-gap" data-section="${section.number}" data-item="${item.id}">${icon('check', 13)} Mark mastered</button>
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
            ${sec.number === s.aiTrack.currentSection ? '<span class="badge badge-accent">Active section</span>' : ''}
          </div>
          ${items
            .map(
              (it) => `
              <div class="topic-row">
                <button class="status-cycle-btn s-${it.status}" data-action="cycle-ai-status" data-section="${sec.number}" data-item="${it.id}">
                  ${statusButtonContent(it.status)}
                </button>
                <div class="topic-title">
                  ${esc(it.title)}
                  ${it.metricProof ? `<span class="badge badge-success" style="margin-left:8px;">Proof: ${esc(it.metricProof)}</span>` : ''}
                </div>
                <div class="topic-actions">
                  <button class="btn btn-xs" type="button" data-action="ai-cheatsheet" data-topic="${esc(it.title)}" data-track="AI Engineering" data-context="${esc(`Section ${sec.number}: ${sec.title}`)}" title="Instant 30-second cheat sheet via Gemini CLI">
                    ${icon('bookOpen', 12)} 30s sheet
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

/* ===========================
   VIEW 3: WEAK POINTS & PRACTICE QUIZ
   =========================== */
export function renderWeakPoints(store, ui) {
  const s = store.state;
  const m = store.getMetrics();
  const sub = ui.wpSub || 'recall';

  const header = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Weak points &amp; practice quiz</h1>
        <p class="page-subtitle">Drill spaced-recall flashcards or run real code/architecture quizzes (wrong answers auto-log to Weak points)</p>
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <div class="segmented-tabs" role="tablist" aria-label="Weak points mode">
          <button class="seg-tab ${sub === 'recall' ? 'active' : ''}" role="tab" aria-selected="${sub === 'recall'}" data-wp-sub="recall">
            ${icon('target', 14)} Spaced recall (${m.dueWeakPoints.length})
          </button>
          <button class="seg-tab ${sub === 'quiz' ? 'active' : ''}" role="tab" aria-selected="${sub === 'quiz'}" data-wp-sub="quiz">
            ${icon('helpCircle', 14)} Practice quiz (${m.quizCount})
          </button>
        </div>
        <button class="btn btn-primary btn-sm" data-action="open-add-wp">${icon('plus', 14)} Add weak point</button>
      </div>
    </div>
  `;

  if (sub === 'quiz') {
    return header + renderPracticeQuiz(store, ui);
  }

  const q = ui.search.trim().toLowerCase();
  const filter = ui.wpFilter || 'all';

  const filtered = s.weakPoints.filter((w) => {
    if (filter === 'due' && !(w.confidence < 3 && (!w.nextReview || w.nextReview <= m.today))) return false;
    if (filter === 'shaky' && w.confidence !== 1) return false;
    if (filter === 'explainable' && w.confidence !== 2) return false;
    if (filter === 'solid' && w.confidence < 3) return false;
    if (q && !`${w.topic} ${w.track} ${w.gap} ${w.rule}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const activeCard = ui.reviewWpId
    ? s.weakPoints.find((w) => w.id === ui.reviewWpId)
    : m.dueWeakPoints[0] || s.weakPoints[0];

  const flashcardHtml = activeCard
    ? `
      <div class="flashcard-stage">
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          <span class="badge">${esc(activeCard.track)}</span>
          ${confidenceBadge(activeCard.confidence)}
          <span class="badge">Reviewed ${activeCard.reviewCount || 0}×</span>
        </div>
        <div class="flashcard-q">${esc(activeCard.topic)}</div>
        <div class="text-secondary" style="font-size:13px;max-width:640px;margin:0 auto;">
          ${esc(activeCard.gap)}
        </div>
        ${
          ui.flashcardRevealed
            ? `
              ${
                ui.wpAnswer && ui.wpAnswer.trim()
                  ? `<div style="text-align:left;max-width:680px;margin:14px auto 0;padding:12px 14px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid var(--accent-border);">
                       <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Your answer</div>
                       <div style="color:var(--text-primary);font-size:13.5px;margin-top:3px;">${esc(ui.wpAnswer.trim())}</div>
                     </div>`
                  : ''
              }
              ${
                ui.wpAiLoading
                  ? `<div style="text-align:left;max-width:680px;margin:12px auto 0;padding:12px 14px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid var(--border-default);color:var(--text-secondary);font-size:13px;">
                       ${icon('sparkles', 13)} Asking Gemini CLI&hellip;
                     </div>`
                  : ui.wpAiGrade
                  ? `<div style="text-align:left;max-width:680px;margin:12px auto 0;padding:14px 16px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid ${ui.wpAiGrade.verdict === 'Correct' ? 'var(--success-border)' : ui.wpAiGrade.verdict === 'Almost' ? 'var(--warning-border)' : 'var(--danger-border)'};">
                       <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                         <span style="font-size:12px;font-weight:600;color:var(--text-primary);display:inline-flex;align-items:center;gap:6px;">${icon('sparkles', 13)} Gemini feedback</span>
                         <span class="badge ${ui.wpAiGrade.verdict === 'Correct' ? 'badge-success' : ui.wpAiGrade.verdict === 'Almost' ? 'badge-warning' : 'badge-danger'}">${esc(ui.wpAiGrade.verdict)}</span>
                       </div>
                       <div style="font-size:13px;color:var(--text-primary);margin-bottom:4px;"><strong>Right:</strong> ${esc(ui.wpAiGrade.right)}</div>
                       <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>To improve:</strong> ${esc(ui.wpAiGrade.missing)}</div>
                       ${ui.wpAiGrade.interviewSentence ? `<div style="font-size:12.5px;color:var(--accent);font-style:italic;">Meeting sentence: "${esc(ui.wpAiGrade.interviewSentence)}"</div>` : ''}
                     </div>`
                  : ''
              }
              ${
                ui.wpAiSimpler
                  ? `<div style="text-align:left;max-width:680px;margin:12px auto 0;padding:14px 16px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid var(--accent-border);">
                       <div style="font-size:11.5px;text-transform:uppercase;color:var(--accent);font-weight:600;margin-bottom:8px;">Simpler explanation (easy English)</div>
                       <div style="font-size:13px;color:var(--text-primary);margin-bottom:6px;"><strong>What:</strong> ${esc(ui.wpAiSimpler.what)}</div>
                       <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>Real-life analogy:</strong> ${esc(ui.wpAiSimpler.analogy)}</div>
                       <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>Avoid trap:</strong> ${esc(ui.wpAiSimpler.whenNot)}</div>
                       ${ui.wpAiSimpler.meetingPhrase ? `<div style="font-size:12.5px;color:var(--accent);font-style:italic;">"${esc(ui.wpAiSimpler.meetingPhrase)}"</div>` : ''}
                     </div>`
                  : ''
              }
              <div class="flashcard-answer">
                <div style="font-size:11.5px;text-transform:uppercase;color:var(--success);font-weight:600;margin-bottom:4px;">Rule to remember</div>
                <div style="font-size:14px;color:var(--text-primary);">${esc(activeCard.rule)}</div>
              </div>
              <div style="display:flex;justify-content:center;gap:8px;margin-top:16px;flex-wrap:wrap;">
                <button class="btn btn-danger btn-sm" data-action="rate-wp" data-id="${activeCard.id}" data-grade="missed">Again (1d)</button>
                <button class="btn btn-warning btn-sm" data-action="rate-wp" data-id="${activeCard.id}" data-grade="hard">Hard (3d)</button>
                <button class="btn btn-sm" data-action="rate-wp" data-id="${activeCard.id}" data-grade="good">Good (10d)</button>
                <button class="btn btn-success btn-sm" data-action="rate-wp" data-id="${activeCard.id}" data-grade="mastered">Mastered (30d)</button>
                <button class="btn btn-sm" type="button" data-action="wp-ai-explain" data-id="${activeCard.id}" ${ui.wpAiLoading ? 'disabled' : ''}>${icon('sparkles', 13)} Explain simpler</button>
              </div>
            `
            : `
              <div style="max-width:640px;margin:16px auto 12px;text-align:left;">
                <textarea class="textarea" id="wpAnswerInput" rows="2" style="min-height:68px;" placeholder="Type your recall answer in simple English or German (optional)...">${esc(ui.wpAnswer || '')}</textarea>
              </div>
              <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" type="button" data-action="wp-ai-grade" data-id="${activeCard.id}" ${ui.wpAiLoading ? 'disabled' : ''}>${icon('sparkles', 13)} ${ui.wpAiLoading ? 'Checking…' : 'Check with Gemini'}</button>
                <button class="btn btn-sm" type="button" data-action="reveal-flashcard">Reveal rule</button>
                <button class="btn btn-sm" type="button" data-action="wp-ai-explain" data-id="${activeCard.id}" ${ui.wpAiLoading ? 'disabled' : ''}>${icon('bookOpen', 13)} Explain simpler</button>
              </div>
            `
        }
      </div>
    `
    : `<div class="empty-state">${icon('checkCircle', 26)}<h3>No weak points logged</h3><p>Take a practice quiz or add a weak point manually.</p></div>`;

  const rows = filtered
    .map(
      (w) => `
        <tr>
          <td style="color:var(--text-primary);font-weight:500;">${esc(w.topic)}</td>
          <td><span class="badge">${esc(w.track)}</span></td>
          <td>${confidenceBadge(w.confidence)}</td>
          <td class="mono">${esc(w.nextReview || 'Today')}</td>
          <td style="max-width:300px;">${esc(w.rule)}</td>
          <td style="white-space:nowrap;">
            <button class="btn btn-xs" data-action="review-wp" data-id="${w.id}">Practice</button>
            <button class="icon-btn" data-action="delete-wp" data-id="${w.id}" aria-label="Delete weak point" title="Delete (with Undo)">${icon('trash', 15)}</button>
          </td>
        </tr>
      `
    )
    .join('');

  const hotSeatHtml = (s.hotSeatQa || [])
    .map(
      (qa, idx) => `
        <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <span style="font-weight:500;color:var(--text-primary);">${esc(qa.q)}</span>
            <button class="btn btn-xs" data-action="toggle-qa" data-idx="${idx}">
              ${ui.openQa.has(idx) ? 'Hide' : 'Show answer'}
            </button>
          </div>
          ${ui.openQa.has(idx) ? `<div style="color:var(--text-secondary);font-size:13px;border-top:1px solid var(--border-default);padding-top:8px;">${esc(qa.a)}</div>` : ''}
        </div>
      `
    )
    .join('');

  return `
    ${header}

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('target', 16)} Flashcard drill</h2>
        <span class="card-subtitle">${m.dueWeakPoints.length} due today</span>
      </div>
      ${flashcardHtml}
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Review queue (${filtered.length})</h2>
        <div class="filter-bar">
          ${[
            ['all', `All (${s.weakPoints.length})`],
            ['due', `Due (${m.dueWeakPoints.length})`],
            ['shaky', `Shaky (${m.shakyCount})`],
            ['explainable', `Explainable (${m.explainableCount})`],
            ['solid', `Solid (${m.solidCount})`],
          ]
            .map(([k, l]) => `<button class="pill-tab ${filter === k ? 'active' : ''}" data-wp-filter="${k}">${l}</button>`)
            .join('')}
        </div>
      </div>
      ${
        rows
          ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Topic</th><th>Track</th><th>Confidence</th><th>Next review</th><th>Rule to remember</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
          : `<div class="empty-state"><p>No items match this filter.</p></div>`
      }
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('bookOpen', 16)} Hot-seat interview Q&amp;A</h2>
          <div class="card-subtitle">Answer out loud before revealing</div>
        </div>
      </div>
      ${hotSeatHtml}
    </section>
  `;
}

function renderPracticeQuiz(store, ui) {
  const s = store.state;
  const m = store.getMetrics();
  const trackFilter = ui.quizTrack || 'all';
  const basePool = (s.quizzes || []).filter((q) => {
    if (trackFilter !== 'all' && q.track !== trackFilter) return false;
    if (ui.quizOnlyUnseen && q.lastResult === 'correct') return false;
    return true;
  });

  // Apply custom shuffle order when enabled
  const pool = ui.quizOrder?.length
    ? [
        ...ui.quizOrder.map((id) => basePool.find((q) => q.id === id)).filter(Boolean),
        ...basePool.filter((q) => !ui.quizOrder.includes(q.id)),
      ]
    : basePool;

  const idx = pool.length ? ui.quizIndex % pool.length : 0;
  const current = pool[idx];

  const trackPills = ['all', 'Core Roadmap', 'AI Engineering', 'AWS SAA']
    .map((t) => `<button class="pill-tab ${trackFilter === t ? 'active' : ''}" data-quiz-track="${esc(t)}">${t === 'all' ? 'All tracks' : esc(t)}</button>`)
    .join('');

  if (!current) {
    return `
      <section class="card">
        <div class="card-header">
          <div class="filter-bar">${trackPills}</div>
          <div class="filter-bar">
            <button class="pill-tab ${ui.quizOnlyUnseen ? 'active' : ''}" data-action="quiz-toggle-unseen">Only missed / unseen</button>
            <button class="btn btn-primary btn-xs" type="button" data-action="ai-generate-quiz" ${ui.quizGenerating ? 'disabled' : ''}>${icon('sparkles', 12)} ${ui.quizGenerating ? 'Generating 5 Qs…' : 'Generate 5 AI Qs'}</button>
          </div>
        </div>
        <div class="empty-state">
          ${icon('checkCircle', 28)}
          <h3>All questions mastered in this filter</h3>
          <p>Turn off "Only missed / unseen" or reset results to drill everything again.</p>
          <button class="btn btn-sm" data-action="quiz-reset-filter">Show all questions</button>
        </div>
      </section>
    `;
  }

  const answered = ui.quizSelected !== null;
  const isCorrect = answered && ui.quizSelected === current.correctIndex;
  const letters = ['A', 'B', 'C', 'D'];

  const optsHtml = current.options
    .map((opt, i) => {
      let cls = '';
      if (answered) {
        if (i === current.correctIndex) cls = 'is-correct';
        else if (i === ui.quizSelected) cls = 'is-wrong';
      }
      return `
        <button class="quiz-opt ${cls}" type="button" data-action="quiz-answer" data-qid="${esc(current.id)}" data-opt="${i}" ${answered ? 'disabled' : ''}>
          <span class="quiz-opt-key">${letters[i]}</span>
          <span>${esc(opt)}</span>
        </button>
      `;
    })
    .join('');

  const feedbackHtml = answered
    ? `
      <div class="quiz-feedback ${isCorrect ? 'correct' : 'wrong'}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong class="${isCorrect ? 'text-success' : 'text-danger'}">
            ${isCorrect ? 'Correct' : 'Missed — automatically logged to Weak points (due tomorrow)'}
          </strong>
          <button class="btn btn-primary btn-sm" data-action="quiz-next">Next question ${icon('arrowRight', 13)}</button>
        </div>
        <p style="margin:0 0 6px;font-size:13px;color:var(--text-primary);">${esc(current.explanation)}</p>
        <div class="text-muted" style="font-size:12px;"><strong>Rule:</strong> ${esc(current.rule)}</div>
      </div>
    `
    : '';

  return `
    <section class="card">
      <div class="card-header">
        <div class="filter-bar">
          ${trackPills}
          <button class="pill-tab ${ui.quizOnlyUnseen ? 'active' : ''}" data-action="quiz-toggle-unseen">Only missed / unseen</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="badge mono">Q ${idx + 1} / ${pool.length}</span>
          ${m.quizAccuracy !== null ? `<span class="badge badge-success mono">${m.quizAccuracy}% accuracy</span>` : ''}
          <button class="btn btn-xs" data-action="quiz-shuffle" title="Shuffle question order">${icon('shuffle', 12)} Shuffle</button>
          <button class="btn btn-primary btn-xs" type="button" data-action="ai-generate-quiz" ${ui.quizGenerating ? 'disabled' : ''} title="Generate 5 brand-new questions from your weak points and recent topics using Gemini CLI">${icon('sparkles', 12)} ${ui.quizGenerating ? 'Generating 5 Qs…' : 'Generate 5 AI Qs'}</button>
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
        <span class="badge badge-accent">${esc(current.track)}</span>
        <span class="badge">${esc(current.difficulty)}</span>
        <span class="badge">${esc(current.topic)}</span>
        ${current.lastResult === 'wrong' ? '<span class="badge badge-danger">Previously missed</span>' : current.lastResult === 'correct' ? '<span class="badge badge-success">Answered right before</span>' : ''}
      </div>

      <h2 style="margin:8px 0 6px;font-size:16px;font-weight:600;line-height:1.4;">${esc(current.question)}</h2>
      ${current.codeSnippet ? `<pre class="quiz-code">${esc(current.codeSnippet)}</pre>` : ''}

      <div class="quiz-options">${optsHtml}</div>
      ${feedbackHtml}
    </section>
  `;
}

/* ===========================
   VIEW 4: GITHUB PORTFOLIO
   =========================== */
export function renderPortfolioView(store, ui) {
  const s = store.state;
  const m = store.getMetrics();
  const phaseMap = Object.fromEntries(m.phaseStats.map((p) => [p.id, p]));
  const ciMap = ui.githubCi?.repos || {};

  const pinCards = s.portfolio.pins
    .map((pin) => {
      const doneChecks = pin.checklist.filter((c) => c.done).length;
      const pct = pin.checklist.length ? Math.round((doneChecks / pin.checklist.length) * 100) : 0;
      let unlockHint = '';
      if (pin.unlockPhase && phaseMap[pin.unlockPhase]) {
        const ps = phaseMap[pin.unlockPhase];
        unlockHint = `Phase ${ps.number}: ${ps.done}/${ps.total} done`;
      }
      const badgeCls =
        pin.status === 'public' ? 'badge-success' : pin.status === 'temp_pin' ? 'badge-warning' : '';
      const badgeTxt =
        pin.status === 'public' ? 'Public' : pin.status === 'temp_pin' ? 'Temp pin' : 'Locked';

      const ci = ciMap[pin.name];
      let ciBadge = '';
      if (ci) {
        if (ci.conclusion === 'success') {
          ciBadge = `<a class="badge badge-success" href="${esc(ci.runUrl)}" target="_blank" rel="noopener">${icon('checkCircle', 12)} CI passing${ci.pushedAt ? ` · ${esc(ci.pushedAt)}` : ''}</a>`;
        } else if (ci.conclusion === 'failure' || ci.conclusion === 'cancelled') {
          ciBadge = `<a class="badge badge-danger" href="${esc(ci.runUrl)}" target="_blank" rel="noopener">${icon('alertCircle', 12)} CI failing${ci.pushedAt ? ` · ${esc(ci.pushedAt)}` : ''}</a>`;
        } else if (ci.error) {
          ciBadge = `<span class="badge badge-warning">CI: ${esc(ci.error)}</span>`;
        } else {
          ciBadge = `<span class="badge">CI: ${esc(ci.conclusion)}${ci.pushedAt ? ` · ${esc(ci.pushedAt)}` : ''}</span>`;
        }
      }

      return `
        <div class="card">
          <div class="card-header" style="margin-bottom:8px;">
            <div>
              <div class="mono text-muted" style="font-size:11px;">Pin #${pin.pin}</div>
              <h2 class="card-title" style="margin-top:2px;">
                ${pin.url ? `<a href="${esc(pin.url)}" target="_blank" rel="noopener">${esc(pin.name)} ${icon('externalLink', 13)}</a>` : esc(pin.name)}
              </h2>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              ${ciBadge}
              <span class="badge ${badgeCls}">${badgeTxt}</span>
            </div>
          </div>
          <p class="text-secondary" style="font-size:13px;margin:0 0 8px;">${esc(pin.proves)}</p>
          <div class="text-muted" style="font-size:12px;margin-bottom:10px;">
            ${esc(pin.source)}${unlockHint ? ` · <strong>${esc(unlockHint)}</strong>` : ''}
          </div>
          <div class="progress-track" style="margin-bottom:10px;">
            <div class="progress-fill" style="width:${pct}%;background:var(--success);"></div>
          </div>
          ${pin.checklist
            .map(
              (c, i) => `
              <label style="display:flex;align-items:flex-start;gap:8px;padding:5px 0;font-size:12.5px;cursor:pointer;">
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

  const capDodHtml = s.portfolio.capstoneDod
    .map(
      (c) => `
        <label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-default);cursor:pointer;">
          <input type="checkbox" ${c.done ? 'checked' : ''} data-action="toggle-cap-dod" data-id="${c.id}" />
          <span class="${c.done ? 'text-success' : ''}">${esc(c.text)}</span>
        </label>
      `
    )
    .join('');

  const cvRows = (s.cvEvidence || [])
    .map(
      (c) => `
        <tr>
          <td>
            <div style="font-weight:500;color:var(--text-primary);">${esc(c.claim)}</div>
            <div class="text-muted" style="font-size:11.5px;">${esc(c.builtIn)} · ${esc(c.proofArtifact)}</div>
          </td>
          <td style="min-width:250px;">
            <input class="input" placeholder="${esc(c.metricLabel)}" value="${esc(c.metricValue || '')}" data-action="cv-metric-input" data-id="${esc(c.id)}" />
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
        <h1 class="page-title">GitHub portfolio &amp; CV evidence</h1>
        <p class="page-subtitle">Finish a phase, build one public showcase repo, and replace every CV placeholder with measured proof</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" data-action="check-github-ci" ${ui.githubCiLoading ? 'disabled' : ''}>
          ${icon('refreshCw', 13)} ${ui.githubCiLoading ? 'Checking CI…' : 'Check live CI'}
        </button>
        <a class="btn btn-sm" href="https://github.com/oussama-chajii" target="_blank" rel="noopener">
          github.com/oussama-chajii ${icon('externalLink', 13)}
        </a>
      </div>
    </div>

    <section class="grid-2">${pinCards}</section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('award', 16)} Live EN / DE CV evidence builder (${m.cvMeasured}/${m.cvTotal} measured)</h2>
          <div class="card-subtitle">Enter real measurements once — copy ready-to-paste English or German CV bullets with zero invented numbers</div>
        </div>
        <div class="filter-bar">
          <button class="btn btn-sm" data-action="copy-cv" data-lang="en">${icon('copy', 13)} Copy EN bullets</button>
          <button class="btn btn-sm" data-action="copy-cv" data-lang="de">${icon('copy', 13)} Copy DE bullets</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>CV claim &amp; proof artifact</th><th>Measured number</th><th>Status</th></tr></thead>
          <tbody>${cvRows}</tbody>
        </table>
      </div>
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-header"><h2 class="card-title">Capstone definition of done</h2></div>
        ${capDodHtml}
      </div>

      <div class="card">
        <div class="card-header"><h2 class="card-title">Supporting repositories</h2></div>
        ${s.portfolio.supportingRepos
          .map(
            (r) => `
            <div class="inset-row">
              <div>
                <div style="font-weight:500;color:var(--text-primary);">${esc(r.name)}</div>
                <div class="text-muted" style="font-size:12px;">${esc(r.stack)} · Unlocks: ${esc(r.unlock)}</div>
              </div>
              <span class="badge">${esc(r.status)}</span>
            </div>
          `
          )
          .join('')}
      </div>
    </section>
  `;
}

/* ===========================
   VIEW 5: STUDY TIMER, LOG & VOCAB
   =========================== */
export const TIMER_STAGES = [
  { label: '1. Recall', minutes: 10, hint: 'Recall previous concepts and due weak points without notes' },
  { label: '2. Study', minutes: 35, hint: 'Focused docs, lesson or course video' },
  { label: '3. Code / lab', minutes: 55, hint: 'Implement, test or benchmark directly in code' },
  { label: '4. Capstone', minutes: 15, hint: 'Connect the idea to AI Application Assistant or TYPO3' },
  { label: '5. 4-pt note', minutes: 5, hint: 'Write what, why, when not, real example and commit' },
];

export function renderStudyView(store, ui) {
  const s = store.state;
  const q = ui.search.trim().toLowerCase();
  const stage = TIMER_STAGES[ui.timerStage];
  const mins = String(Math.floor(ui.timerSeconds / 60)).padStart(2, '0');
  const secs = String(ui.timerSeconds % 60).padStart(2, '0');

  const stageChips = TIMER_STAGES.map(
    (st, idx) => `
      <button type="button" class="timer-stage-chip ${idx === ui.timerStage ? 'active' : ''}" data-action="timer-select-stage" data-idx="${idx}">
        <div style="font-weight:600;">${esc(st.label)}</div>
        <div class="mono text-muted" style="font-size:11px;">${st.minutes}m</div>
      </button>
    `
  ).join('');

  const sessionRows = [...s.studySessions]
    .reverse()
    .map(
      (ss) => `
        <tr>
          <td class="mono">${esc(ss.date)}</td>
          <td><span class="badge">${esc(ss.track)}</span></td>
          <td class="mono">${ss.hours}h</td>
          <td style="color:var(--text-primary);font-weight:500;">${esc(ss.topic)}</td>
          <td>${esc(ss.notes || '—')}</td>
        </tr>
      `
    )
    .join('');

  const todayIso = store.getMetrics().today;
  const vocabAll = [...(s.vocabulary || [])].map((v, idx) => ({ ...v, _idx: idx }));
  const vocabCategories = ['all', ...Array.from(new Set(vocabAll.map((v) => v.category).filter(Boolean)))];
  const vocabFiltered = vocabAll
    .filter((v) => !q || `${v.category} ${v.term} ${v.meaning} ${v.analogy} ${v.phrase} ${v.learnedDate || ''}`.toLowerCase().includes(q))
    .filter((v) => ui.vocabCategory === 'all' || v.category === ui.vocabCategory)
    .sort((a, b) => {
      const da = a.learnedDate || '0000-00-00';
      const db = b.learnedDate || '0000-00-00';
      if (db !== da) return db.localeCompare(da);
      return b._idx - a._idx;
    });

  const vocabDuePool = vocabFiltered.filter((v) => !v.nextReview || v.nextReview <= todayIso);
  const vocabCardPool = ui.vocabPracticeAll ? vocabFiltered : vocabDuePool;
  const activeCardIdx = vocabCardPool.length ? ui.vocabCardPos % vocabCardPool.length : 0;
  const activeVocabCard = vocabCardPool[activeCardIdx] || null;
  const vocabMastered = vocabAll.filter((v) => Number(v.intervalDays || 0) >= 14).length;

  const vocabRows = vocabFiltered
    .map(
      (v) => {
        const isDue = !v.nextReview || v.nextReview <= todayIso;
        const intervalBadge = Number(v.intervalDays || 0) >= 14
          ? `<span class="badge badge-success" style="font-size:10.5px;">Mastered</span>`
          : isDue
          ? `<span class="badge badge-warning" style="font-size:10.5px;">Due</span>`
          : `<span class="badge" style="font-size:10.5px;">Next ${esc(v.nextReview)}</span>`;
        return `
          <tr>
            <td class="mono text-muted" style="font-size:12px;white-space:nowrap;">${esc(v.learnedDate || '—')}</td>
            <td><span class="badge">${esc(v.category)}</span></td>
            <td style="color:var(--text-primary);font-weight:500;">${esc(v.term)}<div style="margin-top:4px;">${intervalBadge}</div></td>
            <td>${esc(v.meaning)}</td>
            <td>${esc(v.analogy)}</td>
            <td style="font-style:italic;color:var(--text-primary);">"${esc(v.phrase)}"</td>
          </tr>
        `;
      }
    )
    .join('');

  const flashcardDeckHtml = activeVocabCard
    ? `
      <div style="padding:20px 22px;border:1px solid var(--border-default);border-radius:var(--radius);background:var(--bg-inset);text-align:left;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:18px;padding-bottom:12px;border-bottom:1px solid var(--border-default);">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-accent">${esc(activeVocabCard.category)}</span>
            <span class="mono text-muted" style="font-size:12px;">Card ${activeCardIdx + 1} of ${vocabCardPool.length} ${ui.vocabPracticeAll ? 'total' : 'due'}</span>
            ${activeVocabCard.learnedDate ? `<span class="mono text-muted" style="font-size:11.5px;">&middot; Learned ${esc(activeVocabCard.learnedDate)}</span>` : ''}
          </div>
          <button class="btn btn-xs" type="button" data-action="vocab-skip">Skip ${icon('chevronRight', 12)}</button>
        </div>

        <div style="padding:10px 0 14px;">
          <div style="font-size:21px;font-weight:700;letter-spacing:-0.015em;color:var(--text-primary);margin-bottom:6px;">${esc(activeVocabCard.term)}</div>
          <div class="text-muted" style="font-size:13px;">Write a short answer below (or say it out loud in English/German), then click <strong>Show answer</strong> to compare.</div>
        </div>

        ${
          ui.vocabCardRevealed
            ? `
              ${
                ui.vocabCardAnswer && ui.vocabCardAnswer.trim()
                  ? `<div style="margin-bottom:12px;padding:12px 14px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid var(--accent-border);">
                       <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Your answer</div>
                       <div style="color:var(--text-primary);font-size:13.5px;margin-top:3px;line-height:1.5;">${esc(ui.vocabCardAnswer.trim())}</div>
                     </div>`
                  : ''
              }
              ${
                ui.vocabAiLoading
                  ? `<div style="margin-bottom:12px;padding:12px 14px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid var(--border-default);color:var(--text-secondary);font-size:13px;">
                       ${icon('sparkles', 14)} Checking your answer with Gemini CLI&hellip;
                     </div>`
                  : ui.vocabAiResult
                  ? `<div style="margin-bottom:12px;padding:14px 16px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid ${ui.vocabAiResult.verdict === 'Correct' ? 'var(--success-border)' : ui.vocabAiResult.verdict === 'Almost' ? 'var(--warning-border)' : 'var(--danger-border)'};">
                       <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                         <span style="font-size:12px;font-weight:600;color:var(--text-primary);display:inline-flex;align-items:center;gap:6px;">${icon('sparkles', 13)} Gemini feedback</span>
                         <span class="badge ${ui.vocabAiResult.verdict === 'Correct' ? 'badge-success' : ui.vocabAiResult.verdict === 'Almost' ? 'badge-warning' : 'badge-danger'}">${esc(ui.vocabAiResult.verdict)}</span>
                       </div>
                       <div style="font-size:13px;color:var(--text-primary);margin-bottom:4px;"><strong>Right:</strong> ${esc(ui.vocabAiResult.right)}</div>
                       <div style="font-size:13px;color:var(--text-secondary);margin-bottom:6px;"><strong>To improve:</strong> ${esc(ui.vocabAiResult.missing)}</div>
                       ${ui.vocabAiResult.interviewSentence ? `<div style="font-size:12.5px;color:var(--accent);font-style:italic;">Meeting sentence: "${esc(ui.vocabAiResult.interviewSentence)}"</div>` : ''}
                     </div>`
                  : ''
              }
              <div style="display:grid;gap:10px;margin-bottom:18px;padding:16px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid var(--border-default);">
                <div>
                  <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Plain meaning</div>
                  <div style="color:var(--text-primary);font-size:13.5px;margin-top:3px;line-height:1.5;">${esc(activeVocabCard.meaning)}</div>
                </div>
                <div style="padding-top:10px;border-top:1px solid var(--border-default);">
                  <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Real-life analogy</div>
                  <div style="color:var(--text-secondary);font-size:13px;margin-top:3px;line-height:1.5;">${esc(activeVocabCard.analogy)}</div>
                </div>
                <div style="padding-top:10px;border-top:1px solid var(--border-default);">
                  <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Interview / meeting phrase</div>
                  <div style="color:var(--accent);font-style:italic;font-size:13px;margin-top:3px;line-height:1.5;">"${esc(activeVocabCard.phrase)}"</div>
                </div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                  <span class="text-muted" style="font-size:12px;margin-right:4px;">How well did you recall it?</span>
                  <button class="btn btn-sm btn-danger" type="button" data-action="vocab-grade" data-idx="${activeVocabCard._idx}" data-grade="hard">Hard (1d)${ui.vocabAiResult?.suggestedGrade === 'hard' ? ' &bull;' : ''}</button>
                  <button class="btn btn-sm" type="button" data-action="vocab-grade" data-idx="${activeVocabCard._idx}" data-grade="good">Good (4d)${ui.vocabAiResult?.suggestedGrade === 'good' ? ' &bull;' : ''}</button>
                  <button class="btn btn-sm btn-success" type="button" data-action="vocab-grade" data-idx="${activeVocabCard._idx}" data-grade="easy">Easy (14d)${ui.vocabAiResult?.suggestedGrade === 'easy' ? ' &bull;' : ''}</button>
                </div>
                ${
                  ui.vocabCardAnswer && ui.vocabCardAnswer.trim() && !ui.vocabAiResult && !ui.vocabAiLoading
                    ? `<button class="btn btn-xs" type="button" data-action="vocab-ai-grade" data-idx="${activeVocabCard._idx}">${icon('sparkles', 12)} Check with Gemini</button>`
                    : ''
                }
              </div>
            `
            : `
              <div style="margin-bottom:12px;">
                <textarea class="textarea" id="vocabAnswerInput" rows="2" style="min-height:68px;" placeholder="Type your 1-sentence answer here (optional — or say it out loud)..." data-action="vocab-answer-input">${esc(ui.vocabCardAnswer || '')}</textarea>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button class="btn btn-primary btn-sm" type="button" data-action="vocab-ai-grade" data-idx="${activeVocabCard._idx}" ${ui.vocabAiLoading ? 'disabled' : ''}>${icon('sparkles', 14)} ${ui.vocabAiLoading ? 'Checking with Gemini…' : 'Check with Gemini'}</button>
                <button class="btn btn-sm" type="button" data-action="vocab-reveal">${icon('bookOpen', 14)} Show answer</button>
              </div>
            `
        }
      </div>
    `
    : `
      <div class="empty-state">
        ${icon('checkCircle', 28)}
        <h3>All vocabulary cards caught up!</h3>
        <p>${vocabMastered} of ${vocabAll.length} terms mastered (14d+ interval). Come back tomorrow or practice all cards now.</p>
        <button class="btn btn-sm" type="button" style="margin-top:8px;" data-action="vocab-practice-all">Practice all ${vocabFiltered.length} cards anyway</button>
      </div>
    `;

  const reviewsHtml = [...(s.weeklyReviews || [])]
    .reverse()
    .slice(0, 4)
    .map(
      (r) => `
        <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
          <div style="display:flex;justify-content:space-between;">
            <strong>Week of ${esc(r.weekOf)}</strong>
            <span class="mono text-success">${r.hoursLogged}h</span>
          </div>
          <div style="font-size:12.5px;"><strong>Wins:</strong> ${esc(r.wins)}</div>
          <div style="font-size:12.5px;"><strong>Weak points:</strong> ${esc(r.topWeakPoints)}</div>
          <div style="font-size:12.5px;color:var(--accent);"><strong>Monday action:</strong> ${esc(r.mondayNextAction)}</div>
        </div>
      `
    )
    .join('');

  const labsHtml = (s.microLabs || [])
    .map((lab) => {
      const statusLabel = lab.status === 'done' ? 'Verified' : lab.status === 'in_progress' ? 'In progress' : 'To do';
      const statusCls = lab.status === 'done' ? 's-done' : lab.status === 'in_progress' ? 's-built_gap' : 's-todo';
      const fileInfo = ui.labFiles?.[lab.id];
      const fileBadge = fileInfo
        ? fileInfo.exists
          ? `<span class="badge badge-success">${icon('checkCircle', 11)} File ready</span>`
          : `<span class="badge">Not created yet</span>`
        : '';
      const prompt = `Use engineering-programme-tutor: Guide me step by step to build the 45-minute micro-lab "${lab.title}" at ${lab.filePath}. Goal: ${lab.goal}. Acceptance criteria: ${lab.criteria.map((c) => c.text).join('; ')}. Let me write or review each part and verify all checks.`;
      return `
        <div class="week-block">
          <div class="week-header">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button class="status-cycle-btn ${statusCls}" data-action="cycle-lab-status" data-id="${esc(lab.id)}">${statusLabel}</button>
              <strong>${esc(lab.title)}</strong>
              <span class="badge">${esc(lab.track)}</span>
              ${fileBadge}
              <span class="mono text-muted" style="font-size:11.5px;">${esc(lab.duration)}</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-xs ${fileInfo?.exists ? 'btn-primary' : ''}" type="button" data-action="ai-review-lab" data-id="${esc(lab.id)}" title="Run read-only Senior code review on this file via Gemini CLI">${icon('terminal', 12)} Review my code</button>
              <button class="btn btn-xs" type="button" data-action="open-study-room" data-mode="lab" data-topic="${esc(lab.title)}" data-track="${esc(lab.track)}" data-context="${esc(`Micro-lab at ${lab.filePath}. Goal: ${lab.goal}. Criteria: ${lab.criteria.map((c) => c.text).join('; ')}`)}" data-lab-id="${esc(lab.id)}">${icon('sparkles', 12)} Study lab</button>
            </div>
          </div>
          <div class="text-secondary" style="font-size:12.5px;margin-bottom:6px;">${esc(lab.goal)} · <code>${esc(lab.filePath)}</code></div>
          ${lab.criteria
            .map(
              (c, i) => `
              <label style="display:flex;align-items:center;gap:8px;padding:3px 0;font-size:12.5px;cursor:pointer;">
                <input type="checkbox" ${c.done ? 'checked' : ''} data-action="toggle-lab-check" data-id="${esc(lab.id)}" data-idx="${i}" />
                <span class="${c.done ? 'text-muted' : ''}" style="${c.done ? 'text-decoration:line-through;' : ''}">${esc(c.text)}</span>
              </label>
            `
            )
            .join('')}
        </div>
      `;
    })
    .join('');

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Study timer, micro-labs &amp; vocabulary</h1>
        <p class="page-subtitle">Run your 2-hour loop, complete 45-minute hands-on micro-labs, log sessions, and review vocabulary</p>
      </div>
    </div>

    <section class="grid-7-5">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('clock', 16)} 2-hour study loop timer</h2>
            <div class="card-subtitle">${esc(stage.hint)}</div>
          </div>
          <span class="badge badge-accent">${esc(stage.label)}</span>
        </div>
        <div class="timer-stages">${stageChips}</div>
        <div class="timer-display" id="timerDisplay">${mins}:${secs}</div>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" data-action="timer-toggle">
            ${ui.timerRunning ? `${icon('pause', 14)} Pause` : `${icon('play', 14)} Start stage`}
          </button>
          <button class="btn" data-action="timer-reset">${icon('rotateCcw', 14)} Reset</button>
          <button class="btn" data-action="open-log-session">${icon('plus', 14)} Log session</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Friday 10-min review</h2>
          <button class="btn btn-xs" data-action="open-weekly-review">${icon('plus', 12)} Add review</button>
        </div>
        ${reviewsHtml || '<div class="empty-state"><p>No weekly reviews logged yet.</p></div>'}
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('terminal', 16)} 45-minute micro-labs (${(s.microLabs || []).filter((l) => l.status === 'done').length}/${(s.microLabs || []).length} verified)</h2>
          <div class="card-subtitle">Short hands-on drills to turn passive reading into runnable code under exercises/</div>
        </div>
      </div>
      ${labsHtml}
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Study sessions (${s.studySessions.length})</h2>
        <button class="btn btn-sm" data-action="open-log-session">${icon('plus', 14)} Log session</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Date</th><th>Track</th><th>Hours</th><th>Topic</th><th>Notes</th></tr></thead>
          <tbody>${sessionRows}</tbody>
        </table>
      </div>
    </section>

    <section class="card" id="vocabSection">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('bookOpen', 16)} Technical vocabulary &amp; smart flashcards (${vocabFiltered.length})</h2>
          <div class="card-subtitle">${vocabDuePool.length} due today &middot; ${vocabMastered} mastered (14d+) &middot; Plain-language meanings, analogies &amp; meeting phrases</div>
        </div>
        <div class="filter-bar">
          <div class="segmented-tabs">
            <button type="button" class="seg-tab ${ui.vocabView === 'cards' ? 'active' : ''}" data-action="vocab-mode" data-mode="cards">Flashcards (${vocabDuePool.length} due)</button>
            <button type="button" class="seg-tab ${ui.vocabView === 'table' ? 'active' : ''}" data-action="vocab-mode" data-mode="table">Table (${vocabFiltered.length})</button>
          </div>
          <select class="select" style="width:auto;min-width:150px;padding:6px 10px;font-size:12.5px;" data-action="vocab-cat-select" aria-label="Filter vocabulary category">
            ${vocabCategories
              .map((cat) => `<option value="${esc(cat)}" ${ui.vocabCategory === cat ? 'selected' : ''}>${cat === 'all' ? 'All categories' : esc(cat)}</option>`)
              .join('')}
          </select>
          <button class="btn btn-sm" type="button" data-action="open-add-vocab">${icon('plus', 14)} Add term</button>
        </div>
      </div>
      ${
        ui.vocabView === 'cards'
          ? flashcardDeckHtml
          : `<div class="table-wrap">
               <table class="data-table">
                 <thead><tr><th>Learned</th><th>Category</th><th>Term</th><th>Meaning</th><th>Analogy</th><th>Meeting phrase</th></tr></thead>
                 <tbody>${vocabRows}</tbody>
               </table>
             </div>`
      }
    </section>
  `;
}

/* ===========================
   VIEW 6: IN-DASHBOARD AI STUDY ROOM
   =========================== */
export function renderStudyRoom(store, ui) {
  const room = ui.studyRoom;
  if (!room) return '';

  const letters = ['A', 'B', 'C', 'D'];
  const lesson = room.lesson;

  if (room.loading) {
    const elapsed = Number(room.elapsedSec || 0);
    const stages = [
      { label: 'Loading your progress & weak points context', at: 0 },
      { label: 'Writing easy-English explanation & real-life analogy', at: 2 },
      { label: 'Generating modern Before vs. After Senior code', at: 5 },
      { label: 'Building 4-question mastery quiz & vocabulary cards', at: 9 },
    ];
    const stageRows = stages
      .map((st, idx) => {
        const nextAt = stages[idx + 1]?.at ?? 999;
        const cls = elapsed >= nextAt ? 'is-done' : elapsed >= st.at ? 'is-active' : '';
        return `
          <div class="ai-stage-row ${cls}">
            <span class="ai-stage-dot"></span>
            <span>${esc(st.label)}</span>
          </div>
        `;
      })
      .join('');

    return `
      <div class="page-header">
        <div>
          <button class="btn btn-xs" type="button" data-action="close-study-room" style="margin-bottom:8px;">&larr; Back to dashboard</button>
          <h1 class="page-title">${esc(room.topic)}</h1>
          <p class="page-subtitle">${esc(room.track)} &middot; Running local Gemini CLI (${esc(room.model || 'flash')})&hellip;</p>
        </div>
      </div>
      <section class="card">
        <div class="empty-state" style="padding:36px 20px;">
          <span class="ai-spinner" aria-hidden="true"></span>
          <h3 style="margin-top:12px;">Generating your interactive lesson&hellip; <span class="mono text-muted" id="aiElapsedLabel">${elapsed}s</span></h3>
          <p>First time takes ~10–15 seconds, then it is saved locally so reloading costs 0 tokens.</p>
          <div class="ai-progress-track" role="progressbar" aria-label="Generating lesson">
            <div class="ai-progress-bar"></div>
          </div>
          <div class="ai-stage-list" id="aiStageList">${stageRows}</div>
        </div>
      </section>
    `;
  }

  if (room.error || !lesson) {
    return `
      <div class="page-header">
        <div>
          <button class="btn btn-xs" type="button" data-action="close-study-room" style="margin-bottom:8px;">&larr; Back to dashboard</button>
          <h1 class="page-title">${esc(room.topic)}</h1>
        </div>
      </div>
      <section class="card">
        <div class="empty-state">
          ${icon('alertCircle', 28)}
          <h3>Could not load lesson</h3>
          <p>${esc(room.error || 'Gemini CLI did not respond.')}</p>
          <button class="btn btn-primary btn-sm" type="button" style="margin-top:10px;" data-action="study-regenerate">Try again</button>
        </div>
      </section>
    `;
  }

  const quizAnsweredCount = Object.keys(room.quizAnswers || {}).length;
  const quizCorrectCount = (lesson.quiz || []).filter((q, i) => room.quizAnswers?.[i] === q.correctIndex).length;

  const quizHtml = (lesson.quiz || [])
    .map((q, qIdx) => {
      const chosen = room.quizAnswers?.[qIdx];
      const isAnswered = chosen !== undefined;
      const isRight = isAnswered && chosen === q.correctIndex;
      return `
        <div style="padding:14px 16px;border:1px solid var(--border-default);border-radius:var(--radius-sm);background:var(--bg-inset);margin-bottom:12px;">
          <div style="font-weight:600;color:var(--text-primary);margin-bottom:10px;font-size:14px;">
            <span class="mono text-muted" style="margin-right:6px;">Q${qIdx + 1}.</span>${esc(q.question)}
          </div>
          <div class="quiz-options" style="margin-top:8px;">
            ${q.options
              .map((opt, optIdx) => {
                let cls = '';
                if (isAnswered) {
                  if (optIdx === q.correctIndex) cls = 'is-correct';
                  else if (optIdx === chosen) cls = 'is-wrong';
                }
                return `
                  <button class="quiz-opt ${cls}" type="button" data-action="study-quiz-answer" data-qidx="${qIdx}" data-opt="${optIdx}" ${isAnswered ? 'disabled' : ''}>
                    <span class="quiz-opt-key">${letters[optIdx]}</span>
                    <span>${esc(opt)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          ${
            isAnswered
              ? `<div class="quiz-feedback" style="margin-top:10px;">
                   <strong class="${isRight ? 'text-success' : 'text-danger'}">${isRight ? 'Correct!' : 'Missed — saved to Weak points so you review it tomorrow'}</strong>
                   <div style="margin-top:4px;font-size:13px;color:var(--text-primary);">${esc(q.explanation)}</div>
                   <div class="text-muted" style="margin-top:4px;font-size:12px;"><strong>Rule:</strong> ${esc(q.rule)}</div>
                 </div>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  const chatHtml = (room.chat || [])
    .map(
      (msg) => `
        <div style="padding:10px 14px;border-radius:var(--radius-sm);margin-bottom:8px;background:${msg.role === 'user' ? 'var(--accent-soft)' : 'var(--bg-inset)'};border:1px solid ${msg.role === 'user' ? 'var(--accent-border)' : 'var(--border-default)'};">
          <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;margin-bottom:3px;">${msg.role === 'user' ? 'You' : 'Gemini Tutor'}</div>
          <div style="font-size:13.5px;color:var(--text-primary);line-height:1.5;white-space:pre-wrap;">${esc(msg.text)}</div>
          ${msg.example ? `<pre class="quiz-code" style="margin:8px 0 0;">${esc(msg.example)}</pre>` : ''}
        </div>
      `
    )
    .join('');

  const termsHtml = (lesson.keyTerms || [])
    .map(
      (t) => `
        <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="color:var(--text-primary);">${esc(t.term)}</strong>
            <span class="badge">${esc(t.category)}</span>
          </div>
          <div style="font-size:13px;color:var(--text-secondary);">${esc(t.meaning)}</div>
          <div style="font-size:12.5px;color:var(--text-muted);">Analogy: ${esc(t.analogy)}</div>
          ${t.phrase ? `<div style="font-size:12.5px;color:var(--accent);font-style:italic;">"${esc(t.phrase)}"</div>` : ''}
        </div>
      `
    )
    .join('');

  return `
    <div class="page-header" style="align-items:flex-start;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <button class="btn btn-xs" type="button" data-action="close-study-room">&larr; Back</button>
          <span class="badge badge-accent">${esc(room.track || 'Study Room')}</span>
          <span class="badge">${room.mode === 'lab' ? 'Hands-on Lab' : 'Easy-English Lesson'}</span>
          ${room.cached ? '<span class="badge badge-success">Saved locally &middot; 0 tokens</span>' : '<span class="badge">Auto-saved</span>'}
        </div>
        <h1 class="page-title">${esc(lesson.title)}</h1>
        <p class="page-subtitle">${esc(room.context || 'Learn, ask questions, pass the quiz, and save everything in 1 click.')}</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <select class="select" id="studyRoomModel" data-action="study-model-select" style="width:auto;padding:6px 10px;font-size:12.5px;" aria-label="Gemini model">
          <option value="auto" ${(room.model || 'auto') === 'auto' ? 'selected' : ''}>Deep (Pro · Best guide)</option>
          <option value="flash" ${room.model === 'flash' ? 'selected' : ''}>Fast (Flash)</option>
        </select>
        <select class="select" id="studyRoomHours" style="width:auto;padding:6px 10px;font-size:12.5px;" aria-label="Study hours">
          <option value="0.5" ${room.hours === 0.5 ? 'selected' : ''}>0.5h</option>
          <option value="1" ${room.hours === 1 ? 'selected' : ''}>1.0h</option>
          <option value="1.5" ${room.hours === 1.5 ? 'selected' : ''}>1.5h</option>
          <option value="2" ${room.hours === 2 ? 'selected' : ''}>2.0h</option>
        </select>
        <button class="btn btn-xs" type="button" data-action="study-regenerate" title="Generate a fresh explanation">${icon('refreshCw', 12)} Regenerate</button>
        <button class="btn btn-primary btn-sm" type="button" data-action="study-finish-save">${icon('check', 14)} I'm finished — Save progress</button>
      </div>
    </div>

    <!-- 1. Concepts in Plain English (Deep Structured Guide) -->
    ${
      lesson.concepts?.length
        ? `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('bookOpen', 16)} Step-by-step guide in plain English</h2>
            <div class="card-subtitle">Each concept explained simply with a real-life analogy and how it fits your apps${lesson.meta?.model ? ` &middot; ${esc(lesson.meta.model)}` : ''}</div>
          </div>
        </div>
        <div style="display:grid;gap:12px;">
          ${lesson.concepts
            .map(
              (c, i) => `
              <div style="padding:16px 18px;border:1px solid var(--border-default);border-radius:var(--radius-sm);background:var(--bg-inset);">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;">
                  <span class="step-num">${i + 1}</span>
                  <strong style="font-size:15px;color:var(--text-primary);">${esc(c.name)}</strong>
                  ${c.tagline ? `<span class="badge badge-accent">${esc(c.tagline)}</span>` : ''}
                </div>
                <div style="display:grid;gap:8px;padding-left:34px;font-size:13.5px;line-height:1.58;">
                  <div style="color:var(--text-primary);"><strong>Simple meaning:</strong> ${esc(c.simpleMeaning)}</div>
                  <div style="color:var(--text-secondary);"><strong>Real life:</strong> ${esc(c.realLife)}</div>
                  <div style="color:var(--accent);"><strong>In your app:</strong> ${esc(c.inYourApp)}</div>
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        ${
          lesson.keyDifference || lesson.whenNot
            ? `
          <div class="grid-2" style="margin-top:14px;">
            ${
              lesson.keyDifference
                ? `<div style="padding:14px 16px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid var(--accent-border);">
                     <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--accent);margin-bottom:8px;">${esc(lesson.keyDifference.title)}</div>
                     <div style="font-size:13px;color:var(--text-primary);margin-bottom:6px;line-height:1.5;">&bull; ${esc(lesson.keyDifference.left)}</div>
                     <div style="font-size:13px;color:var(--text-primary);line-height:1.5;">&bull; ${esc(lesson.keyDifference.right)}</div>
                   </div>`
                : ''
            }
            ${
              lesson.whenNot
                ? `<div style="padding:14px 16px;border-radius:var(--radius-sm);background:var(--warning-soft);border:1px solid var(--warning-border);">
                     <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--warning);margin-bottom:8px;">When NOT to use / Common mistake</div>
                     <div style="font-size:13px;color:var(--text-primary);line-height:1.55;">${esc(lesson.whenNot)}</div>
                   </div>`
                : ''
            }
          </div>
        `
            : ''
        }
      </section>
    `
        : `
      <section class="grid-7-5">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${icon('bookOpen', 16)} Simple explanation</h2>
            <span class="card-subtitle">Easy B1 English${lesson.meta?.model ? ` &middot; ${esc(lesson.meta.model)}` : ''}</span>
          </div>
          <div style="display:grid;gap:10px;">
            ${(lesson.explanation || [])
              .map(
                (line, i) => `
                <div class="step-item">
                  <span class="step-num">${i + 1}</span>
                  <div style="font-size:13.5px;color:var(--text-primary);line-height:1.55;">${esc(line)}</div>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <div class="card-header" style="margin-bottom:10px;">
              <h2 class="card-title">${icon('sparkles', 16)} Real-life analogy</h2>
            </div>
            <div style="padding:14px 16px;border-radius:var(--radius-sm);background:var(--bg-inset);border:1px solid var(--border-default);font-size:13.5px;color:var(--text-primary);line-height:1.6;">
              ${esc(lesson.analogy)}
            </div>
          </div>
          ${
            lesson.whenNot
              ? `<div style="padding:12px 14px;border-radius:var(--radius-sm);background:var(--warning-soft);border:1px solid var(--warning-border);">
                   <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--warning);margin-bottom:4px;">When NOT to use / Common trap</div>
                   <div style="font-size:13px;color:var(--text-primary);line-height:1.5;">${esc(lesson.whenNot)}</div>
                 </div>`
              : ''
          }
        </div>
      </section>
    `
    }

    <!-- 2. Complete Before vs After Code + Usage -->
    ${
      lesson.beforeCode || lesson.afterCode
        ? `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('code', 16)} Complete code example (Before vs. After)</h2>
            <div class="card-subtitle">${esc(lesson.codeExplanation)}</div>
          </div>
        </div>
        <div style="display:grid;gap:14px;">
          <div class="code-panel">
            <div class="code-panel-head">
              <span class="badge badge-danger">Before &middot; Messy (hard to change &amp; test)</span>
              <button class="btn btn-xs" type="button" data-action="copy-code" data-which="before">${icon('copy', 12)} Copy</button>
            </div>
            <pre class="quiz-code">${highlightCode(lesson.beforeCode)}</pre>
          </div>
          <div class="code-panel">
            <div class="code-panel-head">
              <span class="badge badge-success">After &middot; Clean Senior Pattern</span>
              <button class="btn btn-xs" type="button" data-action="copy-code" data-which="after">${icon('copy', 12)} Copy</button>
            </div>
            <pre class="quiz-code">${highlightCode(lesson.afterCode)}</pre>
          </div>
          ${
            lesson.usageCode
              ? `<div class="code-panel">
                   <div class="code-panel-head">
                     <span class="badge badge-accent">How you call it (Controller / Service)</span>
                     <button class="btn btn-xs" type="button" data-action="copy-code" data-which="usage">${icon('copy', 12)} Copy</button>
                   </div>
                   <pre class="quiz-code">${highlightCode(lesson.usageCode)}</pre>
                 </div>`
              : ''
          }
        </div>
        ${
          lesson.codeHighlights?.length
            ? `<div style="display:grid;gap:8px;margin-top:14px;">
                 ${lesson.codeHighlights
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
        ${
          lesson.meetingSentence
            ? `<div style="margin-top:14px;padding:14px 16px;border-radius:var(--radius-sm);background:var(--bg-inset);border-left:3px solid var(--accent);border-top:1px solid var(--border-default);border-right:1px solid var(--border-default);border-bottom:1px solid var(--border-default);">
                 <div class="text-muted" style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Simple sentence you can say in a meeting</div>
                 <div style="font-size:14px;color:var(--text-primary);font-style:italic;">"${esc(lesson.meetingSentence)}"</div>
               </div>`
            : ''
        }
      </section>
    `
        : ''
    }

    <!-- 3. Live Follow-up Q&A with Gemini Tutor -->
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('sparkles', 16)} Ask Gemini Tutor</h2>
          <div class="card-subtitle">Confused about any line or word? Ask in English or German right here.</div>
        </div>
      </div>
      ${chatHtml || '<div class="text-muted" style="font-size:13px;margin-bottom:10px;">No questions yet — ask anything about this lesson below.</div>'}
      <div style="display:flex;gap:8px;align-items:flex-end;margin-top:8px;">
        <textarea class="textarea" id="studyChatInput" rows="2" style="min-height:52px;flex:1;" placeholder="Example: I didn't understand why we need an interface here..."></textarea>
        <button class="btn btn-primary btn-sm" type="button" data-action="study-ask" ${room.chatLoading ? 'disabled' : ''}>
          ${room.chatLoading ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Thinking…' : `${icon('sparkles', 13)} Ask`}
        </button>
      </div>
    </section>

    <!-- 4. 4-Question Mastery Quiz -->
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('helpCircle', 16)} Mastery quiz (${quizCorrectCount}/${(lesson.quiz || []).length} right)</h2>
          <div class="card-subtitle">${quizAnsweredCount === (lesson.quiz || []).length && lesson.quiz.length ? 'Quiz complete! Click "I\'m finished — Save progress" above when ready.' : 'Answer all 4 questions to prove you understood this topic.'}</div>
        </div>
      </div>
      ${quizHtml}
    </section>

    <!-- 5. New Vocabulary Auto-Added on Finish -->
    ${
      termsHtml
        ? `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('bookOpen', 16)} New vocabulary (${lesson.keyTerms.length} terms)</h2>
            <div class="card-subtitle">Automatically added to your Vocabulary &amp; Smart Flashcards when you click "I'm finished — Save progress"</div>
          </div>
        </div>
        ${termsHtml}
      </section>
    `
        : ''
    }
  `;
}

export { addDaysIso };

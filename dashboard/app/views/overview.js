import { renderSkillRadarChart, renderActivityHeatmap } from '../core/charts.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/utils.js';

export function renderOverview(store) {
  const s = store.state;
  const m = store.getMetrics();
  const currentCoreLabel = m.currentCoreTopic
    ? `Week ${m.currentCoreTopic.week.week}: ${m.currentCoreTopic.topic.title}`
    : 'Phase 1 complete';

  const driftBanner = m.dormantTracks.length
    ? `
      <section class="drift-notice" role="status">
        <div class="drift-notice-body">
          <span class="text-warning">${icon('alertCircle', 16)}</span>
          <div>
            <strong>Needs attention:</strong>
            ${m.dormantTracks
              .map((d) => `${esc(d.track)} (${d.daysAgo === null ? 'not logged yet' : `${d.daysAgo}d ago`})`)
              .join(' · ')}
          </div>
        </div>
        <button class="btn btn-xs" data-nav="roadmap">Roadmap</button>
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
          <div><strong>Finished on Udemy:</strong> ${esc(pendingAwsQuiz.title)}</div>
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
        <p class="page-subtitle">Goal ${s.meta.weeklyMinHours}–${s.meta.weeklyMaxHours}h/wk · Streak ${m.weeklyStreak} wk</p>
      </div>
    </div>

    ${awsQuizBanner}
    ${driftBanner}

    <!-- Next in Rotation -->
    <section class="focus-card">
      <div>
        <div class="focus-kicker">${icon('target', 13)} Next up · Core → AI → AWS</div>
        <div class="focus-title">${
          rec.resumeUrl
            ? `<a href="${esc(rec.resumeUrl)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:8px;">${esc(rec.track)} — ${esc(rec.activeLabel)} ${icon('externalLink', 15)}</a>`
            : `${esc(rec.track)} — ${esc(rec.activeLabel)}`
        }</div>
        <div class="focus-sub">${esc(rec.reason)}</div>
      </div>
      <div class="focus-actions">
        ${
          rec.track === 'AWS SAA'
            ? `${rec.resumeUrl ? `<a class="btn btn-primary btn-sm" href="${esc(rec.resumeUrl)}" target="_blank" rel="noopener">${icon('externalLink', 14)} Open on Udemy</a>` : ''}
               <button class="btn btn-sm" type="button" data-action="aws-lecture-quiz" data-topic="${esc(pendingAwsQuiz?.title || s.awsTrack.nextLecture)}">${icon('helpCircle', 14)} Quiz (3 Qs)</button>`
            : `<button class="btn btn-primary btn-sm" type="button" data-action="open-study-room" data-topic="${esc(rec.activeLabel)}" data-track="${esc(rec.track)}" data-context="Flexible rotation study session" ${recCoreLink}>${icon('sparkles', 14)} Start lesson</button>
               <button class="btn btn-sm" data-action="open-light-quiz">${icon('helpCircle', 14)} Quick quiz</button>`
        }
      </div>
    </section>

    <!-- 4 Clickable KPI Cards -->
    <section class="grid-4">
      <div class="card kpi-card" style="cursor:pointer;" data-nav="roadmap" data-sub="core">
        <div>
          <div class="kpi-label">Core roadmap</div>
          <div class="kpi-value-row"><span class="kpi-value">${m.corePercent}%</span></div>
          <div class="kpi-meta">${m.coreDone}/${m.coreTotal} topics</div>
        </div>
        <div class="kpi-icon-tile">${icon('checkCircle', 17)}</div>
      </div>

      <div class="card kpi-card" style="cursor:pointer;" data-nav="weakpoints">
        <div>
          <div class="kpi-label">Weak points due</div>
          <div class="kpi-value-row"><span class="kpi-value ${m.dueWeakPoints.length ? 'text-danger' : 'text-success'}">${m.dueWeakPoints.length}</span></div>
          <div class="kpi-meta">${m.shakyCount} shaky · ${m.explainableCount} explainable</div>
        </div>
        <div class="kpi-icon-tile">${icon('alertCircle', 17)}</div>
      </div>

      <div class="card kpi-card" style="cursor:pointer;" data-nav="roadmap" data-sub="ai">
        <div>
          <div class="kpi-label">AI build gaps</div>
          <div class="kpi-value-row"><span class="kpi-value ${m.aiGap ? 'text-warning' : 'text-success'}">${m.aiGap}</span></div>
          <div class="kpi-meta">${m.aiDone}/${m.aiTotal} AI topics</div>
        </div>
        <div class="kpi-icon-tile">${icon('wrench', 17)}</div>
      </div>

      <div class="card kpi-card" style="cursor:pointer;" data-nav="roadmap" data-sub="cloud">
        <div>
          <div class="kpi-label">AWS SAA</div>
          <div class="kpi-value-row"><span class="kpi-value">${m.awsPercent}%</span></div>
          <div class="kpi-meta">${s.awsTrack.currentLecture}/${s.awsTrack.totalLectures} lectures</div>
        </div>
        <div class="kpi-icon-tile">${icon('cloud', 17)}</div>
      </div>
    </section>

    <!-- Active Tracks + 5-Axis Skill Radar -->
    <section class="grid-7-5">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('layers', 16)} Active tracks</h2>
        </div>

        <button class="track-row" type="button" data-nav="roadmap" data-sub="core">
          <span class="track-icon-box">${icon('code', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">Core · Phase 1</span>
            <span class="track-sub" style="display:block;">${esc(currentCoreLabel)}</span>
          </span>
          <span class="track-right mono">${m.phaseStats[0].percent}% ${icon('chevronRight', 15)}</span>
        </button>

        <button class="track-row" type="button" data-nav="roadmap" data-sub="ai">
          <span class="track-icon-box">${icon('cpu', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">AI · Section ${m.activeAiSection.number} (${esc(m.activeAiSection.title)})</span>
            <span class="track-sub" style="display:block;">${m.aiDone} learned · ${m.aiGap} build gaps</span>
          </span>
          <span class="track-right mono">${m.aiPercent}% ${icon('chevronRight', 15)}</span>
        </button>

        <div class="track-row" style="cursor:pointer;" data-nav="roadmap" data-sub="cloud">
          <span class="track-icon-box">${icon('cloud', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">AWS SAA · Stage ${s.awsTrack.currentStage}</span>
            <span class="track-sub" style="display:block;">${esc(s.awsTrack.nextLecture)}</span>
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
            <span class="track-title" style="display:block;">Phase 9 · Dynamics 365</span>
            <span class="track-sub" style="display:block;">Prereqs ${m.dynDone}/${m.dynTotal}</span>
          </span>
          <span class="track-right mono">${m.dynPercent}% ${icon('chevronRight', 15)}</span>
        </button>

        <div class="track-row" style="cursor:pointer;" data-nav="portfolio">
          <span class="track-icon-box">${icon('folderGit', 16)}</span>
          <span class="track-body">
            <span class="track-title" style="display:block;">Learning OS · senior-engineering-handbook</span>
            <span class="track-sub" style="display:block;">${(s.portfolio?.pins || []).length} active repos · Multi-CLI AI dashboard</span>
          </span>
          <span class="track-right mono" style="gap:8px;">
            <a class="btn btn-xs" href="https://github.com/oussama-chajii/senior-engineering-handbook" target="_blank" rel="noopener" onclick="event.stopPropagation()">GitHub ${icon('externalLink', 12)}</a>
            ${icon('chevronRight', 15)}
          </span>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${icon('target', 16)} Skill radar</h2>
          <span class="badge badge-accent mono">${m.seniorReadiness}%</span>
        </div>
        ${renderSkillRadarChart(m.skillRadar, 240)}
      </div>
    </section>

    <!-- Consistency Heatmap + This Week & Pace -->
    <section class="grid-7-5">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('flame', 16)} Consistency</h2>
            <div class="card-subtitle">${m.sessionCount} sessions · ${m.totalHoursLogged}h total</div>
          </div>
          ${m.quizAccuracy !== null ? `<span class="badge badge-success mono">Quiz ${m.quizAccuracy}%</span>` : ''}
        </div>
        ${renderActivityHeatmap(s.studySessions, 26)}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">This week &amp; pace</h2>
          <button class="btn btn-xs" data-action="export-weekly-review" title="Save weekly summary to Obsidian">${icon('bookOpen', 12)} Save to Obsidian</button>
        </div>

        <div class="inset-row">
          <div>
            <div style="font-weight:500;">Study hours</div>
            <div class="text-muted" style="font-size:12px;">${m.weeklyWins.hoursThisWeek}h this week · ${m.weeklyWins.hoursLastWeek}h last week</div>
          </div>
          <span class="badge ${m.weeklyWins.hoursDelta >= 0 ? 'badge-success' : 'badge-warning'} mono">
            ${m.weeklyWins.hoursDelta >= 0 ? '+' : ''}${m.weeklyWins.hoursDelta}h
          </span>
        </div>

        <div class="inset-row">
          <div>
            <div style="font-weight:500;">Flashcards</div>
            <div class="text-muted" style="font-size:12px;">${m.vocabMasteredCount}/${m.weeklyWins.vocabTotal} mastered</div>
          </div>
          <button class="btn btn-xs" data-action="open-vocab-flashcards">${m.vocabDueCount} due &rarr;</button>
        </div>

        <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
          <div style="font-weight:500;font-size:12.5px;">Estimated pace</div>
          <div class="text-secondary" style="font-size:12px;">Phase 1: ${m.weeklyWins.phase1Remaining > 0 ? `${m.weeklyWins.phase1Remaining} topics (~${m.weeklyWins.phase1EtaWeeks} wks)` : 'Done'}</div>
          <div class="text-secondary" style="font-size:12px;">AWS Stage 3: ${m.weeklyWins.awsStage3Remaining > 0 ? `${m.weeklyWins.awsStage3Remaining} lectures (~${m.weeklyWins.awsStage3EtaWeeks} wks)` : 'Reached'}</div>
        </div>
      </div>
    </section>
  `;
}

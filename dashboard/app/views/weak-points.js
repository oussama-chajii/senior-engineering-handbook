import { icon } from '../core/icons.js';
import { esc, addDaysIso, confidenceBadge, getAiBranding } from '../core/utils.js';

export function renderWeakPoints(store, ui) {
  const s = store.state;
  const m = store.getMetrics();
  const ai = getAiBranding(ui);
  const sub = ui.wpSub || 'recall';

  const header = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Weak points &amp; quiz</h1>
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
                  ? `<div style="text-align:left;max-width:680px;margin:12px auto 0;padding:12px 14px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid var(--border-default);color:var(--text-secondary);font-size:13px;display:flex;align-items:center;gap:8px;">
                       <span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Asking ${esc(ai.cliName)}&hellip;
                     </div>`
                  : ui.wpAiGrade
                  ? `<div style="text-align:left;max-width:680px;margin:12px auto 0;padding:14px 16px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid ${ui.wpAiGrade.verdict === 'Correct' ? 'var(--success-border)' : ui.wpAiGrade.verdict === 'Almost' ? 'var(--warning-border)' : 'var(--danger-border)'};">
                       <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                         <span style="font-size:12px;font-weight:600;color:var(--text-primary);display:inline-flex;align-items:center;gap:6px;">${icon('sparkles', 13)} ${esc(ai.name)} feedback</span>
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
                <button class="btn btn-sm" type="button" data-action="wp-ai-explain" data-id="${activeCard.id}" ${ui.wpAiLoading ? 'disabled' : ''} title="Explain in simpler English (${esc(ai.name)})">${icon('sparkles', 13)} Simpler</button>
              </div>
            `
            : `
              <div style="max-width:640px;margin:16px auto 12px;text-align:left;">
                <textarea class="textarea" id="wpAnswerInput" rows="2" style="min-height:68px;" placeholder="Type your recall answer in simple English or German (optional)...">${esc(ui.wpAnswer || '')}</textarea>
              </div>
              <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" type="button" data-action="wp-ai-grade" data-id="${activeCard.id}" ${ui.wpAiLoading ? 'disabled' : ''}>${ui.wpAiLoading ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Checking…' : `${icon('sparkles', 13)} Check (${esc(ai.name)})`}</button>
                <button class="btn btn-sm" type="button" data-action="reveal-flashcard">Reveal</button>
                <button class="icon-btn" type="button" data-action="wp-ai-explain" data-id="${activeCard.id}" ${ui.wpAiLoading ? 'disabled' : ''} title="Explain simpler (${esc(ai.name)})" aria-label="Explain simpler">${icon('bookOpen', 15)}</button>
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
          <td class="mono" style="white-space:nowrap;">${esc(w.nextReview || 'Today')}</td>
          <td style="min-width:180px;">${esc(w.rule)}</td>
          <td style="white-space:nowrap;">
            <button class="icon-btn" data-action="review-wp" data-id="${w.id}" title="Practice this weak point" aria-label="Practice">${icon('play', 14)}</button>
            <button class="icon-btn" data-action="delete-wp" data-id="${w.id}" aria-label="Delete weak point" title="Delete (with Undo)">${icon('trash', 15)}</button>
          </td>
        </tr>
      `
    )
    .join('');

  return `
    ${header}

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('target', 16)} Spaced recall</h2>
        <span class="card-subtitle">${m.dueWeakPoints.length} due</span>
      </div>
      ${flashcardHtml}
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Weak points (${filtered.length})</h2>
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
          ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Topic</th><th>Track</th><th>Status</th><th>Due</th><th>Rule</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
          : `<div class="empty-state"><p>No items match this filter.</p></div>`
      }
    </section>
  `;
}

function renderPracticeQuiz(store, ui) {
  const s = store.state;
  const m = store.getMetrics();
  const ai = getAiBranding(ui);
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
            <button class="btn btn-primary btn-xs" type="button" data-action="ai-generate-quiz" ${ui.quizGenerating ? 'disabled' : ''}>${ui.quizGenerating ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Generating…' : `${icon('sparkles', 12)} Generate 5 AI Qs`}</button>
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
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <span class="mono text-muted" style="font-size:12px;">${idx + 1}/${pool.length}${m.quizAccuracy !== null ? ` · ${m.quizAccuracy}%` : ''}</span>
          <button class="icon-btn" data-action="quiz-shuffle" title="Shuffle question order" aria-label="Shuffle">${icon('shuffle', 14)}</button>
          <button class="btn btn-primary btn-xs" type="button" data-action="ai-generate-quiz" ${ui.quizGenerating ? 'disabled' : ''} title="Generate 5 new questions via ${esc(ai.cliName)}">${ui.quizGenerating ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Generating…' : `${icon('sparkles', 12)} +5 ${esc(ai.name)} Qs`}</button>
        </div>
      </div>

      <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;font-size:12px;color:var(--text-muted);">
        <span style="color:var(--accent);font-weight:500;">${esc(current.track)}</span>
        <span>&middot;</span>
        <span>${esc(current.difficulty)}</span>
        <span>&middot;</span>
        <span>${esc(current.topic)}</span>
        ${current.lastResult === 'wrong' ? '<span class="badge badge-danger">Missed before</span>' : current.lastResult === 'correct' ? '<span class="badge badge-success">Correct before</span>' : ''}
      </div>

      <h2 style="margin:8px 0 6px;font-size:16px;font-weight:600;line-height:1.4;">${esc(current.question)}</h2>
      ${current.codeSnippet ? `<pre class="quiz-code">${esc(current.codeSnippet)}</pre>` : ''}

      <div class="quiz-options">${optsHtml}</div>
      ${feedbackHtml}
    </section>
  `;
}

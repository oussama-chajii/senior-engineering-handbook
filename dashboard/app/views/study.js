import { icon } from '../core/icons.js';
import { esc, addDaysIso } from '../core/utils.js';

export function renderStudyView(store, ui) {
  const s = store.state;
  const q = ui.search.trim().toLowerCase();

  const sessionRows = [...s.studySessions]
    .reverse()
    .map(
      (ss) => `
        <tr>
          <td class="mono" style="white-space:nowrap;">${esc(ss.date)}</td>
          <td><span class="badge">${esc(ss.track)}</span></td>
          <td class="mono" style="white-space:nowrap;">${ss.hours}h</td>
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
            <td style="white-space:nowrap;"><span class="badge">${esc(v.category)}</span></td>
            <td style="color:var(--text-primary);font-weight:500;min-width:140px;">${esc(v.term)}<div style="margin-top:4px;">${intervalBadge}</div></td>
            <td style="min-width:190px;">${esc(v.meaning)}</td>
            <td style="min-width:170px;">${esc(v.analogy)}</td>
            <td style="font-style:italic;color:var(--text-primary);min-width:190px;">"${esc(v.phrase)}"</td>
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
                  ? `<div style="margin-bottom:12px;padding:12px 14px;border-radius:var(--radius-sm);background:var(--bg-card);border:1px solid var(--border-default);color:var(--text-secondary);font-size:13px;display:flex;align-items:center;gap:8px;">
                       <span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Checking your answer with Gemini CLI&hellip;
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
                <button class="btn btn-primary btn-sm" type="button" data-action="vocab-ai-grade" data-idx="${activeVocabCard._idx}" ${ui.vocabAiLoading ? 'disabled' : ''}>${ui.vocabAiLoading ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Checking…' : `${icon('sparkles', 14)} Check with Gemini`}</button>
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
        <h1 class="page-title">Flashcards &amp; labs</h1>
      </div>
    </div>

    <section class="card" id="vocabSection">
      <div class="card-header">
        <div>
          <h2 class="card-title">${icon('bookOpen', 16)} Smart flashcards (${vocabDuePool.length} due)</h2>
          <div class="card-subtitle">${vocabMastered}/${vocabAll.length} mastered</div>
        </div>
        <div class="filter-bar">
          <div class="segmented-tabs">
            <button type="button" class="seg-tab ${ui.vocabView === 'cards' ? 'active' : ''}" data-action="vocab-mode" data-mode="cards">Flashcards (${vocabDuePool.length})</button>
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

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">${icon('terminal', 16)} Micro-labs (${(s.microLabs || []).filter((l) => l.status === 'done').length}/${(s.microLabs || []).length})</h2>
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
  `;
}

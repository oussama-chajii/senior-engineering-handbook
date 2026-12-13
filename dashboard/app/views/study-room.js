import { icon } from '../core/icons.js';
import { esc, highlightCode, getAiBranding } from '../core/utils.js';

export function renderStudyRoom(store, ui) {
  const room = ui.studyRoom;
  if (!room) return '';

  const ai = getAiBranding(ui);
  const letters = ['A', 'B', 'C', 'D'];
  const lesson = room.lesson;
  const activeModeLabel = (room.model || 'auto') === 'flash' ? ai.fastLabel : ai.deepLabel;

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
          <button class="btn btn-xs" type="button" data-action="close-study-room" style="margin-bottom:8px;">&larr; Back</button>
          <h1 class="page-title">${esc(room.topic)}</h1>
          <p class="page-subtitle">${esc(room.track)} &middot; ${esc(ai.cliName)} (${esc(activeModeLabel)})&hellip;</p>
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
          <p>${esc(room.error || `${ai.cliName} did not respond.`)}</p>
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
          <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;margin-bottom:3px;">${msg.role === 'user' ? 'You' : `${ai.name} Tutor`}</div>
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
          ${room.cached ? '<span class="badge badge-success">Cached · 0 tokens</span>' : ''}
        </div>
        <h1 class="page-title">${esc(lesson.title)}</h1>
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
        <select class="select" id="studyRoomModel" data-action="study-model-select" style="width:auto;padding:6px 10px;font-size:12.5px;" aria-label="${esc(ai.name)} model">
          <option value="auto" ${(room.model || 'auto') === 'auto' ? 'selected' : ''}>${esc(ai.deepLabel)}</option>
          <option value="flash" ${room.model === 'flash' ? 'selected' : ''}>${esc(ai.fastLabel)}</option>
        </select>
        <select class="select" id="studyRoomHours" style="width:auto;padding:6px 10px;font-size:12.5px;" aria-label="Study hours">
          <option value="0.5" ${room.hours === 0.5 ? 'selected' : ''}>0.5h</option>
          <option value="1" ${room.hours === 1 ? 'selected' : ''}>1.0h</option>
          <option value="1.5" ${room.hours === 1.5 ? 'selected' : ''}>1.5h</option>
          <option value="2" ${room.hours === 2 ? 'selected' : ''}>2.0h</option>
        </select>
        <button class="icon-btn" type="button" data-action="study-regenerate" title="Regenerate lesson (${esc(ai.name)})" aria-label="Regenerate lesson">${icon('refreshCw', 15)}</button>
        <button class="btn btn-primary btn-sm" type="button" data-action="study-finish-save">${icon('check', 14)} Finish &amp; save</button>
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
          <h2 class="card-title">${icon('sparkles', 16)} Ask ${esc(ai.name)} Tutor</h2>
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

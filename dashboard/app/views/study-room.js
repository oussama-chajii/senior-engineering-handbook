import { icon } from '../core/icons.js';
import { esc, highlightCode, getAiBranding } from '../core/utils.js';
import {
  renderA2uiSurface,
  getA2uiTopLevelSlides,
  renderFormattedExample,
} from '../core/a2ui-renderer.js';

function _buildLegacyLessonSlides(lesson) {
  const slides = [];

  if (lesson.concepts?.length) {
    slides.push({
      id: 'legacy-concepts',
      label: 'Concepts',
      title: 'Step-by-step guide in plain English',
      html: `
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
                <div class="a2ui-concept-item">
                  <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
                    <span class="step-num">${i + 1}</span>
                    <strong style="font-size:15px;color:var(--text-primary);">${esc(c.name)}</strong>
                    ${c.tagline ? `<span class="badge badge-accent">${esc(c.tagline)}</span>` : ''}
                  </div>
                  <div style="display:grid;gap:6px;padding-left:34px;font-size:13.5px;line-height:1.58;">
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
                  ? `<div class="a2ui-callout a2ui-callout-difference">
                       <div class="a2ui-callout-title">${esc(lesson.keyDifference.title)}</div>
                       <div class="a2ui-callout-line">&bull; ${esc(lesson.keyDifference.left)}</div>
                       <div class="a2ui-callout-line">&bull; ${esc(lesson.keyDifference.right)}</div>
                     </div>`
                  : ''
              }
              ${
                lesson.whenNot
                  ? `<div class="a2ui-callout a2ui-callout-warning">
                       <div class="a2ui-callout-title">When NOT to use / Common mistake</div>
                       <div class="a2ui-callout-body">${esc(lesson.whenNot)}</div>
                     </div>`
                  : ''
              }
            </div>
          `
              : ''
          }
        </section>
      `,
    });
  } else if (lesson.explanation?.length || lesson.analogy) {
    slides.push({
      id: 'legacy-explanation',
      label: 'Explanation',
      title: 'Simple explanation',
      html: `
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
                ? `<div class="a2ui-callout a2ui-callout-warning">
                     <div class="a2ui-callout-title">When NOT to use / Common trap</div>
                     <div class="a2ui-callout-body">${esc(lesson.whenNot)}</div>
                   </div>`
                : ''
            }
          </div>
        </section>
      `,
    });
  }

  if (lesson.beforeCode || lesson.afterCode) {
    slides.push({
      id: 'legacy-code',
      label: 'Code example',
      title: 'Complete code example (Before vs. After)',
      html: `
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${icon('code', 16)} Complete code example (Before vs. After)</h2>
              <div class="card-subtitle">${esc(lesson.codeExplanation)}</div>
            </div>
          </div>
          <div style="display:grid;gap:14px;">
            ${
              lesson.beforeCode
                ? `<div class="code-panel">
                     <div class="code-panel-head">
                       <span class="badge badge-danger">Before &middot; Messy (hard to change &amp; test)</span>
                       <button class="btn btn-xs" type="button" data-action="copy-code" data-which="before">${icon('copy', 12)} Copy</button>
                     </div>
                     <pre class="quiz-code">${highlightCode(lesson.beforeCode)}</pre>
                   </div>`
                : ''
            }
            ${
              lesson.afterCode
                ? `<div class="code-panel">
                     <div class="code-panel-head">
                       <span class="badge badge-success">After &middot; Clean Senior Pattern</span>
                       <button class="btn btn-xs" type="button" data-action="copy-code" data-which="after">${icon('copy', 12)} Copy</button>
                     </div>
                     <pre class="quiz-code">${highlightCode(lesson.afterCode)}</pre>
                   </div>`
                : ''
            }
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
              ? `<div class="a2ui-callout a2ui-callout-quote" style="margin-top:14px;">
                   <div class="a2ui-callout-title">Simple sentence you can say in a meeting</div>
                   <div class="a2ui-callout-body">"${esc(lesson.meetingSentence)}"</div>
                 </div>`
              : ''
          }
        </section>
      `,
    });
  }

  return slides;
}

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
      { label: 'Composing A2UI diagrams, flows & plain-English blocks', at: 2 },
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

  const collapsed = room.collapsedIds || {};
  const activeTab = ['lesson', 'tutor', 'quiz', 'vocab'].includes(room.activeTab) ? room.activeTab : 'lesson';

  // Build lesson slides (A2UI slides or Legacy slides)
  const lessonSlides = lesson.a2ui
    ? getA2uiTopLevelSlides(lesson.a2ui, ui.a2uiState)
    : _buildLegacyLessonSlides(lesson);

  const safeLessonIdx = Math.max(0, Math.min(Math.max(0, lessonSlides.length - 1), Number(room.lessonSlide || 0)));
  const showAllSlides = Boolean(room.lessonShowAll);

  // Quiz metrics
  const quizList = lesson.quiz || [];
  const quizAnsweredCount = Object.keys(room.quizAnswers || {}).length;
  const quizCorrectCount = quizList.filter((q, i) => room.quizAnswers?.[i] === q.correctIndex).length;
  const safeQuizIdx = Math.max(0, Math.min(Math.max(0, quizList.length - 1), Number(room.quizSlide || 0)));

  // Tutor chat metrics
  const chatList = room.chat || [];
  const tutorReplyCount = chatList.filter((m) => m.role !== 'user').length;
  const vocabList = lesson.keyTerms || [];

  // Render Lesson tab content (Carousel by default, or collapsible stack when Show all is on)
  function renderLessonTab() {
    if (lessonSlides.length === 0) {
      return '<section class="card"><div class="empty-state"><p>No lesson slides available.</p></div></section>';
    }

    const slideNav = lessonSlides.length > 1
      ? `
        <div class="study-carousel-bar">
          <div class="study-carousel-pills" role="tablist">
            ${lessonSlides
              .map(
                (sl, idx) => `
              <button class="study-slide-pill ${!showAllSlides && idx === safeLessonIdx ? 'is-active' : ''}" type="button" data-action="study-lesson-slide" data-slide="${idx}">
                <span class="mono">${idx + 1}.</span> ${esc(sl.label)}
              </button>
            `
              )
              .join('')}
          </div>
          <div class="study-carousel-controls">
            <button class="study-mode-btn ${showAllSlides ? 'is-active' : ''}" type="button" data-action="study-lesson-mode" title="${showAllSlides ? 'Switch to 1-slide carousel' : 'Show all slides'}">
              ${showAllSlides ? 'Slides' : 'All'}
            </button>
            ${
              !showAllSlides
                ? `
              <div class="study-stepper" role="group" aria-label="Slide navigation">
                <button class="study-nav-btn" type="button" data-action="study-lesson-slide" data-slide="${safeLessonIdx - 1}" ${safeLessonIdx <= 0 ? 'disabled' : ''} aria-label="Previous slide">
                  <svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <span class="study-stepper-count mono">${safeLessonIdx + 1} / ${lessonSlides.length}</span>
                <button class="study-nav-btn" type="button" data-action="study-lesson-slide" data-slide="${safeLessonIdx + 1}" ${safeLessonIdx >= lessonSlides.length - 1 ? 'disabled' : ''} aria-label="Next slide">
                  ${icon('chevronRight', 14)}
                </button>
              </div>
            `
                : ''
            }
          </div>
        </div>
      `
      : '';

    if (showAllSlides) {
      const allHtml = lessonSlides
        .map((sl, idx) => {
          const cid = `slide-${sl.id}`;
          const isClosed = Boolean(collapsed[cid]);
          if (isClosed) {
            return `
              <div class="study-collapsed-bar">
                <button class="study-collapsed-btn" type="button" data-action="study-toggle-collapse" data-cid="${esc(cid)}">
                  ${icon('chevronRight', 14)}
                  <span class="mono text-muted">${idx + 1}.</span>
                  <strong>${esc(sl.title)}</strong>
                  <span class="text-muted" style="margin-left:auto;font-size:12px;">Click to open</span>
                </button>
              </div>
            `;
          }
          return `
            <div class="study-slide-wrap">
              <div class="study-slide-close-row">
                <button class="btn btn-xs" type="button" data-action="study-toggle-collapse" data-cid="${esc(cid)}" title="Collapse section">${icon('chevronDown', 12)} Hide</button>
              </div>
              ${sl.html}
            </div>
          `;
        })
        .join('');
      return `${slideNav}<div style="display:grid;gap:14px;">${allHtml}</div>`;
    }

    const activeSlide = lessonSlides[safeLessonIdx];
    const footerNav = `
      <div class="study-carousel-footer">
        <button class="btn btn-sm" type="button" data-action="study-lesson-slide" data-slide="${safeLessonIdx - 1}" ${safeLessonIdx <= 0 ? 'disabled' : ''}>&larr; Previous</button>
        <span class="text-muted" style="font-size:12.5px;">Slide ${safeLessonIdx + 1} of ${lessonSlides.length} &middot; ${esc(activeSlide.label)}</span>
        ${
          safeLessonIdx < lessonSlides.length - 1
            ? `<button class="btn btn-primary btn-sm" type="button" data-action="study-lesson-slide" data-slide="${safeLessonIdx + 1}">Next: ${esc(lessonSlides[safeLessonIdx + 1].label)} &rarr;</button>`
            : `<button class="btn btn-primary btn-sm" type="button" data-action="study-tab" data-tab="quiz">Start Mastery Quiz &rarr;</button>`
        }
      </div>
    `;

    return `${slideNav}<div class="study-slide-stage">${activeSlide.html}</div>${footerNav}`;
  }

  // Render Tutor Chat tab (collapsible bubbles so long diagrams/tables fold in 1 click)
  function renderTutorTab() {
    const chatHtml = chatList
      .map((msg, msgIdx) => {
        const cid = `chat-${msgIdx}`;
        const isClosed = Boolean(collapsed[cid]);
        const isUser = msg.role === 'user';
        const preview = String(msg.text || '').replace(/\s+/g, ' ').slice(0, 72);

        if (isClosed) {
          return `
            <div class="study-collapsed-bar" style="margin-bottom:8px;">
              <button class="study-collapsed-btn" type="button" data-action="study-toggle-collapse" data-cid="${esc(cid)}">
                ${icon('chevronRight', 14)}
                <span class="badge ${isUser ? 'badge-accent' : ''}">${isUser ? 'You' : esc(ai.name)}</span>
                <span class="text-muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(preview)}${preview.length >= 72 ? '…' : ''}</span>
                <span class="text-muted" style="margin-left:auto;font-size:11.5px;flex-shrink:0;">Open</span>
              </button>
            </div>
          `;
        }

        return `
          <div class="study-chat-bubble ${isUser ? 'is-user' : 'is-tutor'}">
            <div class="study-chat-head">
              <span class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">${isUser ? 'You' : `${esc(ai.name)} Tutor`}</span>
              <button class="btn btn-xs" type="button" data-action="study-toggle-collapse" data-cid="${esc(cid)}" title="Collapse message">${icon('chevronDown', 12)} Close</button>
            </div>
            <div style="font-size:13.5px;color:var(--text-primary);line-height:1.55;white-space:pre-wrap;">${esc(msg.text)}</div>
            ${msg.a2ui ? `<div style="margin-top:10px;">${renderA2uiSurface(msg.a2ui, ui.a2uiState, { compact: true })}</div>` : ''}
            ${msg.example ? `<div style="margin-top:10px;">${renderFormattedExample(msg.example, `chat-ex-${msgIdx}`, ui.a2uiState)}</div>` : ''}
          </div>
        `;
      })
      .join('');

    return `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('sparkles', 16)} Ask ${esc(ai.name)} Tutor</h2>
            <div class="card-subtitle">Ask in English or German — click Close on any reply to fold it out of the way.</div>
          </div>
          ${
            chatList.length > 1
              ? `<button class="btn btn-xs" type="button" data-action="study-collapse-chat-all">Collapse all</button>`
              : ''
          }
        </div>
        ${chatHtml || '<div class="text-muted" style="font-size:13px;margin-bottom:10px;">No questions yet — pick a quick visual chip or type a question below.</div>'}
        <div class="a2ui-chip-row">
          <button class="btn btn-xs" type="button" data-action="study-ask-chip" data-prompt="Draw a clear Mermaid diagram showing how the pieces in this topic connect." ${room.chatLoading ? 'disabled' : ''}>${icon('layers', 12)} Draw diagram</button>
          <button class="btn btn-xs" type="button" data-action="study-ask-chip" data-prompt="Build a side-by-side comparison table of the key options or trade-offs in this topic." ${room.chatLoading ? 'disabled' : ''}>${icon('dashboard', 12)} Compare</button>
          <button class="btn btn-xs" type="button" data-action="study-ask-chip" data-prompt="Walk me through a step-by-step interactive flow of what happens at runtime." ${room.chatLoading ? 'disabled' : ''}>${icon('activity', 12)} Step-by-step</button>
        </div>
        <div style="display:flex;gap:8px;align-items:flex-end;margin-top:8px;">
          <textarea class="textarea" id="studyChatInput" rows="2" style="min-height:52px;flex:1;" placeholder="Example: I didn't understand why we need an interface here..."></textarea>
          <button class="btn btn-primary btn-sm" type="button" data-action="study-ask" ${room.chatLoading ? 'disabled' : ''}>
            ${room.chatLoading ? '<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> Thinking…' : `${icon('sparkles', 13)} Ask`}
          </button>
        </div>
      </section>
    `;
  }

  // Render Quiz tab (1 question per slide carousel)
  function renderQuizTab() {
    if (quizList.length === 0) {
      return '<section class="card"><div class="empty-state"><p>No quiz questions in this lesson.</p></div></section>';
    }

    const q = quizList[safeQuizIdx];
    const chosen = room.quizAnswers?.[safeQuizIdx];
    const isAnswered = chosen !== undefined;
    const isRight = isAnswered && chosen === q.correctIndex;

    const pills = quizList
      .map((item, idx) => {
        const ans = room.quizAnswers?.[idx];
        const doneCls = ans === undefined ? '' : ans === item.correctIndex ? 'is-right' : 'is-wrong';
        return `
          <button class="study-slide-pill ${idx === safeQuizIdx ? 'is-active' : ''} ${doneCls}" type="button" data-action="study-quiz-slide" data-qslide="${idx}">
            Q${idx + 1}
          </button>
        `;
      })
      .join('');

    return `
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('helpCircle', 16)} Mastery quiz (${quizCorrectCount}/${quizList.length} right)</h2>
            <div class="card-subtitle">${quizAnsweredCount === quizList.length ? 'Quiz complete! Click "Finish & save" above when ready.' : 'Step through each question to prove you understood this topic.'}</div>
          </div>
          <div class="study-carousel-pills">${pills}</div>
        </div>

        <div style="padding:14px 16px;border:1px solid var(--border-default);border-radius:var(--radius-sm);background:var(--bg-inset);">
          <div style="font-weight:600;color:var(--text-primary);margin-bottom:10px;font-size:14.5px;">
            <span class="mono text-muted" style="margin-right:6px;">Q${safeQuizIdx + 1}.</span>${esc(q.question)}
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
                  <button class="quiz-opt ${cls}" type="button" data-action="study-quiz-answer" data-qidx="${safeQuizIdx}" data-opt="${optIdx}" ${isAnswered ? 'disabled' : ''}>
                    <span class="quiz-opt-key">${letters[optIdx]}</span>
                    <span>${esc(opt)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          ${
            isAnswered
              ? `<div class="quiz-feedback ${isRight ? 'correct' : 'wrong'}" style="margin-top:12px;">
                   <strong class="${isRight ? 'text-success' : 'text-danger'}">${isRight ? 'Correct!' : 'Missed — saved to Weak points so you review it tomorrow'}</strong>
                   <div style="margin-top:4px;font-size:13px;color:var(--text-primary);">${esc(q.explanation)}</div>
                   <div class="text-muted" style="margin-top:4px;font-size:12px;"><strong>Rule:</strong> ${esc(q.rule)}</div>
                 </div>`
              : ''
          }
        </div>

        <div class="study-carousel-footer" style="margin-top:14px;padding:0;border:none;background:none;">
          <button class="btn btn-sm" type="button" data-action="study-quiz-slide" data-qslide="${safeQuizIdx - 1}" ${safeQuizIdx <= 0 ? 'disabled' : ''}>&larr; Prev question</button>
          <span class="text-muted mono" style="font-size:12px;">${safeQuizIdx + 1} / ${quizList.length}</span>
          ${
            safeQuizIdx < quizList.length - 1
              ? `<button class="btn btn-primary btn-sm" type="button" data-action="study-quiz-slide" data-qslide="${safeQuizIdx + 1}">Next question &rarr;</button>`
              : vocabList.length
              ? `<button class="btn btn-primary btn-sm" type="button" data-action="study-tab" data-tab="vocab">Review vocabulary &rarr;</button>`
              : `<button class="btn btn-primary btn-sm" type="button" data-action="study-finish-save">${icon('check', 14)} Finish &amp; save</button>`
          }
        </div>
      </section>
    `;
  }

  // Render Vocabulary tab
  function renderVocabTab() {
    if (vocabList.length === 0) {
      return '<section class="card"><div class="empty-state"><p>No new vocabulary terms in this lesson.</p></div></section>';
    }
    const termsHtml = vocabList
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
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${icon('bookOpen', 16)} New vocabulary (${vocabList.length} terms)</h2>
            <div class="card-subtitle">Automatically added to your Vocabulary &amp; Smart Flashcards when you click "Finish &amp; save"</div>
          </div>
        </div>
        <div style="display:grid;gap:8px;">${termsHtml}</div>
      </section>
    `;
  }

  const activeTabHtml =
    activeTab === 'tutor'
      ? renderTutorTab()
      : activeTab === 'quiz'
      ? renderQuizTab()
      : activeTab === 'vocab'
      ? renderVocabTab()
      : renderLessonTab();

  return `
    <div class="page-header" style="align-items:flex-start;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <button class="btn btn-xs" type="button" data-action="close-study-room">&larr; Back</button>
          <span class="badge badge-accent">${esc(room.track || 'Study Room')}</span>
          ${lesson.a2ui ? '<span class="badge">A2UI interactive</span>' : ''}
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

    <!-- Compact Study Room Stage Bar -->
    <div class="study-stage-tabs" role="tablist" aria-label="Study Room sections">
      <button class="study-stage-tab ${activeTab === 'lesson' ? 'is-active' : ''}" type="button" data-action="study-tab" data-tab="lesson">
        ${icon('bookOpen', 14)} Lesson <span class="mono text-muted">(${lessonSlides.length})</span>
      </button>
      <button class="study-stage-tab ${activeTab === 'tutor' ? 'is-active' : ''}" type="button" data-action="study-tab" data-tab="tutor">
        ${icon('sparkles', 14)} Ask ${esc(ai.name)} ${tutorReplyCount ? `<span class="mono text-muted">(${tutorReplyCount})</span>` : ''}
      </button>
      <button class="study-stage-tab ${activeTab === 'quiz' ? 'is-active' : ''}" type="button" data-action="study-tab" data-tab="quiz">
        ${icon('helpCircle', 14)} Quiz <span class="mono text-muted">(${quizAnsweredCount}/${quizList.length})</span>
      </button>
      ${
        vocabList.length
          ? `<button class="study-stage-tab ${activeTab === 'vocab' ? 'is-active' : ''}" type="button" data-action="study-tab" data-tab="vocab">
               ${icon('layers', 14)} Vocab <span class="mono text-muted">(${vocabList.length})</span>
             </button>`
          : ''
      }
    </div>

    ${activeTabHtml}
  `;
}

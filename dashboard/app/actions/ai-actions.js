import { esc, addDaysIso, copyText, getAiBranding } from '../core/utils.js';

export function createAiActions({
  store,
  ui,
  el,
  render,
  toast,
  openModal,
  startStudyLoadingTicker,
  stopStudyLoadingTicker,
  setView,
  refreshAiUsage,
}) {
  function handleAiClick(action, act) {
    if (action === 'refresh-ai-usage') {
      refreshAiUsage({ forceQuota: true });
      return true;
    }

    if (action === 'set-ai-provider') {
      const provider = act.dataset.provider === 'claude' ? 'claude' : 'agy';
      store
        .setAiProvider(provider)
        .then((res) => {
          ui.aiProvider = res.settings?.provider || provider;
          ui.aiUsage = { ...(ui.aiUsage || {}), settings: res.settings, summary: res.summary };
          render();
          toast(
            provider === 'claude'
              ? 'Switched to Claude Code CLI (Haiku fast / Sonnet deep · --safe-mode)'
              : 'Switched to Antigravity CLI (Gemini 4 Hydrogen / Carbon)'
          );
        })
        .catch((err) => toast(err.message || 'Could not switch AI CLI', { isError: true }));
      return true;
    }

    if (action === 'clear-ai-usage') {
      store
        .clearAiUsage()
        .then((res) => {
          if (ui.aiUsage && res?.summary) {
            ui.aiUsage = { ...ui.aiUsage, summary: res.summary };
          }
          render();
          toast('Cleared local AI usage log');
        })
        .catch((err) => toast(err.message || 'Could not clear log', { isError: true }));
      return true;
    }

    if (action === 'open-usage-call') {
      const feature = act.dataset.feature || '';
      const topic = act.dataset.topic || '';
      const track = act.dataset.track || '';

      if (feature === 'Explain simpler' || feature === '30s cheat sheet') {
        const mode = feature === 'Explain simpler' ? 'simpler' : 'cheatsheet';
        const titlePrefix = mode === 'simpler' ? 'Simpler explanation' : '30-Second Cheat Sheet';
        openModal(
          `${titlePrefix} — ${topic}`,
          `<div style="padding:18px 0;text-align:center;">
             <span class="ai-spinner" aria-hidden="true"></span>
             <div style="margin-top:10px;color:var(--text-primary);font-weight:600;">Loading saved explanation&hellip;</div>
             <div class="ai-progress-track"><div class="ai-progress-bar"></div></div>
           </div>`,
          act
        );
        store
          .explainTopicWithAi({ mode, topic, track, context: '' })
          .then((res) => {
            el.modalBody.innerHTML = `
              <div style="display:grid;gap:12px;">
                <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                  <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">What it is</div>
                  <div style="font-size:13.5px;color:var(--text-primary);">${esc(res.what)}</div>
                </div>
                <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                  <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Why teams use it</div>
                  <div style="font-size:13.5px;color:var(--text-primary);">${esc(res.why)}</div>
                </div>
                <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                  <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Real-life analogy</div>
                  <div style="font-size:13.5px;color:var(--text-secondary);">${esc(res.analogy)}</div>
                </div>
                <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                  <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">When NOT to use / trap</div>
                  <div style="font-size:13.5px;color:var(--warning);">${esc(res.whenNot)}</div>
                </div>
                ${
                  res.meetingPhrase
                    ? `<div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                         <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Meeting / interview phrase</div>
                         <div style="font-size:13.5px;color:var(--accent);font-style:italic;">"${esc(res.meetingPhrase)}"</div>
                       </div>`
                    : ''
                }
              </div>
            `;
          })
          .catch((err) => {
            el.modalBody.innerHTML = `<div style="padding:10px 0;color:var(--danger);font-size:13.5px;">${esc(err.message || 'Could not load explanation.')}</div>`;
          });
        return true;
      }

      if (feature === 'Study Room lesson' || feature === 'Build guide' || feature === 'Tutor chat') {
        const mode = feature === 'Build guide' ? 'lab' : 'lesson';
        const fakeBtn = {
          dataset: {
            topic,
            track: track || '',
            context: '',
            mode,
          },
        };
        return handleAiClick('open-study-room', fakeBtn);
      }

      if (feature === 'Fresh quiz generator' || feature === 'AWS lecture quiz') {
        ui.wpSub = 'quiz';
        if (feature === 'AWS lecture quiz') ui.quizTrack = 'AWS SAA';
        setView('weakpoints');
        return true;
      }

      if (feature === 'Micro-lab review') {
        setView('study');
        return true;
      }

      if (feature === 'Check answer') {
        const wp = (store.state.weakPoints || []).find(
          (w) => String(w.topic || '').toLowerCase() === topic.toLowerCase()
        );
        if (wp) {
          ui.wpSub = 'recall';
          ui.reviewWpId = wp.id;
          ui.flashcardRevealed = false;
          setView('weakpoints');
        } else {
          ui.vocabView = 'cards';
          setView('study');
        }
        return true;
      }

      setView('overview');
      return true;
    }

    if (action === 'wp-ai-grade') {
      const wp = store.state.weakPoints.find((w) => w.id === act.dataset.id);
      const box = document.getElementById('wpAnswerInput');
      if (box) ui.wpAnswer = box.value;
      const answerText = (ui.wpAnswer || '').trim();
      if (!wp) return true;
      if (!answerText) {
        toast('Type a short answer first, or click Reveal rule.', { isError: true });
        document.getElementById('wpAnswerInput')?.focus();
        return true;
      }
      ui.flashcardRevealed = true;
      ui.wpAiLoading = true;
      ui.wpAiGrade = null;
      render();
      store
        .gradeFlashcardWithAi({
          term: wp.topic,
          userAnswer: answerText,
          meaning: wp.rule,
          analogy: wp.gap,
          phrase: '',
        })
        .then((res) => {
          ui.wpAiGrade = res;
        })
        .catch((err) => toast(err.message || `${getAiBranding(ui).name} grading failed`, { isError: true }))
        .finally(() => {
          ui.wpAiLoading = false;
          render();
        });
      return true;
    }

    if (action === 'wp-ai-explain') {
      const wp = store.state.weakPoints.find((w) => w.id === act.dataset.id);
      if (!wp) return true;
      ui.flashcardRevealed = true;
      ui.wpAiLoading = true;
      ui.wpAiSimpler = null;
      render();
      store
        .explainTopicWithAi({
          mode: 'simpler',
          topic: wp.topic,
          track: wp.track,
          context: `${wp.gap} Rule: ${wp.rule}`,
        })
        .then((res) => {
          ui.wpAiSimpler = res;
        })
        .catch((err) => toast(err.message || 'Could not simplify explanation', { isError: true }))
        .finally(() => {
          ui.wpAiLoading = false;
          render();
        });
      return true;
    }

    if (action === 'vocab-ai-grade') {
      const idx = Number(act.dataset.idx);
      const card = store.state.vocabulary?.[idx];
      const box = document.getElementById('vocabAnswerInput');
      if (box) ui.vocabCardAnswer = box.value;
      const answerText = (ui.vocabCardAnswer || '').trim();
      if (!card) return true;
      if (!answerText) {
        toast('Type a short answer first, or click Show answer.', { isError: true });
        document.getElementById('vocabAnswerInput')?.focus();
        return true;
      }
      ui.vocabCardRevealed = true;
      ui.vocabAiLoading = true;
      ui.vocabAiResult = null;
      render();
      store
        .gradeFlashcardWithAi({
          term: card.term,
          userAnswer: answerText,
          meaning: card.meaning,
          analogy: card.analogy,
          phrase: card.phrase,
        })
        .then((result) => {
          ui.vocabAiResult = result;
        })
        .catch((err) => {
          toast(err.message || `${getAiBranding(ui).cliName} grading failed`, { isError: true });
        })
        .finally(() => {
          ui.vocabAiLoading = false;
          render();
        });
      return true;
    }

    if (action === 'aws-lecture-quiz') {
      if (ui.quizGenerating) return true;
      const topic =
        act.dataset.topic ||
        store.state.awsTrack?.lastCompletedLecture?.title ||
        store.state.awsTrack?.nextLecture ||
        'AWS SAA-C03';
      ui.quizGenerating = true;
      ui.wpSub = 'quiz';
      ui.quizTrack = 'AWS SAA';
      ui.quizOnlyUnseen = false;
      setView('weakpoints');
      toast(`Creating 3 AWS quiz questions for "${topic}"…`);
      store
        .generateAiQuiz({ track: 'AWS SAA', topic, count: 3, markAwsQuizDone: true })
        .then((res) => {
          const addedIds = (res.questions || []).map((q) => q.id);
          ui.quizOrder = [...addedIds, ...(ui.quizOrder || []).filter((id) => !addedIds.includes(id))];
          ui.quizIndex = 0;
          ui.quizSelected = null;
          toast(`Ready! ${res.added} questions for "${topic}"`);
        })
        .catch((err) => toast(err.message || 'Could not generate AWS lecture quiz', { isError: true }))
        .finally(() => {
          ui.quizGenerating = false;
          render();
        });
      return true;
    }

    if (action === 'ai-generate-quiz') {
      if (ui.quizGenerating) return true;
      ui.quizGenerating = true;
      render();
      store
        .generateAiQuiz(ui.quizTrack || 'all')
        .then((res) => {
          const addedIds = (res.questions || []).map((q) => q.id);
          ui.quizOrder = [...addedIds, ...(ui.quizOrder || []).filter((id) => !addedIds.includes(id))];
          ui.quizIndex = 0;
          ui.quizSelected = null;
          toast(`Added ${res.added} fresh ${getAiBranding(ui).name} questions! (${res.totalQuizzes} total)`);
        })
        .catch((err) => toast(err.message || 'Could not generate quiz questions', { isError: true }))
        .finally(() => {
          ui.quizGenerating = false;
          render();
        });
      return true;
    }

    if (action === 'ai-review-lab') {
      const lab = (store.state.microLabs || []).find((l) => l.id === act.dataset.id);
      if (!lab) return true;
      openModal(
        `${getAiBranding(ui).name} Code Review — ${lab.title}`,
        `<div style="padding:18px 0;text-align:center;">
           <span class="ai-spinner" aria-hidden="true"></span>
           <div style="margin-top:10px;color:var(--text-primary);font-weight:600;">Reviewing <code>${esc(lab.filePath)}</code>&hellip;</div>
           <div class="ai-progress-track"><div class="ai-progress-bar"></div></div>
         </div>`,
        act
      );
      store
        .reviewLabWithAi(lab.id)
        .then(({ filePath, review }) => {
          const badgeCls =
            review.verdict === 'Pass'
              ? 'badge-success'
              : review.verdict === 'Has bugs'
              ? 'badge-danger'
              : 'badge-warning';
          el.modalBody.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
              <code style="font-size:12px;">${esc(filePath)}</code>
              <span class="badge ${badgeCls}">${esc(review.verdict)}</span>
            </div>
            <div style="display:grid;gap:12px;">
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">What is good</div>
                <div style="font-size:13.5px;color:var(--text-primary);">${esc(review.good)}</div>
              </div>
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Bug or edge case</div>
                <div style="font-size:13.5px;color:var(--text-primary);">${esc(review.issue)}</div>
              </div>
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">1 Senior refactor</div>
                <div style="font-size:13.5px;color:var(--accent);">${esc(review.refactor)}</div>
              </div>
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Criteria check</div>
                <div style="font-size:13px;color:var(--text-secondary);">${esc(review.criteriaSummary)}</div>
              </div>
            </div>
          `;
        })
        .catch((err) => {
          el.modalBody.innerHTML = `<div style="padding:10px 0;color:var(--danger);font-size:13.5px;">${esc(err.message || 'Code review failed.')}</div>`;
        });
      return true;
    }

    if (action === 'ai-cheatsheet') {
      const topic = act.dataset.topic || '';
      const track = act.dataset.track || '';
      const context = act.dataset.context || '';
      openModal(
        `30-Second Cheat Sheet — ${topic}`,
        `<div style="padding:18px 0;text-align:center;">
           <span class="ai-spinner" aria-hidden="true"></span>
           <div style="margin-top:10px;color:var(--text-primary);font-weight:600;">Generating 30-second cheat sheet&hellip;</div>
           <div class="ai-progress-track"><div class="ai-progress-bar"></div></div>
         </div>`,
        act
      );
      store
        .explainTopicWithAi({ mode: 'cheatsheet', topic, track, context })
        .then((res) => {
          el.modalBody.innerHTML = `
            <div style="display:grid;gap:12px;">
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">What it is</div>
                <div style="font-size:13.5px;color:var(--text-primary);">${esc(res.what)}</div>
              </div>
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Why teams use it</div>
                <div style="font-size:13.5px;color:var(--text-primary);">${esc(res.why)}</div>
              </div>
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Real-life analogy</div>
                <div style="font-size:13.5px;color:var(--text-secondary);">${esc(res.analogy)}</div>
              </div>
              <div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">When NOT to use / trap</div>
                <div style="font-size:13.5px;color:var(--warning);">${esc(res.whenNot)}</div>
              </div>
              ${
                res.meetingPhrase
                  ? `<div class="inset-row" style="flex-direction:column;align-items:stretch;gap:4px;">
                       <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;">Meeting / interview phrase</div>
                       <div style="font-size:13.5px;color:var(--accent);font-style:italic;">"${esc(res.meetingPhrase)}"</div>
                     </div>`
                  : ''
              }
            </div>
          `;
        })
        .catch((err) => {
          el.modalBody.innerHTML = `<div style="padding:10px 0;color:var(--danger);font-size:13.5px;">${esc(err.message || 'Could not generate cheat sheet.')}</div>`;
        });
      return true;
    }

    if (action === 'open-study-room') {
      const topic = act.dataset.topic || '';
      const track = act.dataset.track || 'Core Roadmap';
      const context = act.dataset.context || '';
      const mode = act.dataset.mode === 'lab' ? 'lab' : 'lesson';
      ui.studyRoom = {
        lessonKey: '',
        topic,
        track,
        context,
        mode,
        phaseId: act.dataset.phase || '',
        weekNum: act.dataset.week ? Number(act.dataset.week) : null,
        topicId: act.dataset.topicId || '',
        aiSection: act.dataset.section ? Number(act.dataset.section) : null,
        aiItemId: act.dataset.item || '',
        labId: act.dataset.labId || '',
        hours: 1,
        model: ui.aiModel || 'auto',
        cached: false,
        loading: true,
        elapsedSec: 0,
        error: '',
        lesson: null,
        quizAnswers: {},
        chat: [],
        chatLoading: false,
      };
      render();
      startStudyLoadingTicker();
      el.main.scrollTo({ top: 0, behavior: 'smooth' });
      store
        .generateAiLesson({
          topic,
          track,
          context,
          mode,
          model: ui.studyRoom.model,
          phaseId: ui.studyRoom.phaseId,
          weekNum: ui.studyRoom.weekNum,
          topicId: ui.studyRoom.topicId,
          aiSection: ui.studyRoom.aiSection,
          aiItemId: ui.studyRoom.aiItemId,
          labId: ui.studyRoom.labId,
        })
        .then((res) => {
          stopStudyLoadingTicker();
          if (!ui.studyRoom) return;
          ui.studyRoom.lessonKey = res.lessonKey || '';
          ui.studyRoom.lesson = res.lesson;
          ui.studyRoom.cached = Boolean(res.cached);
          ui.studyRoom.quizAnswers = res.quizAnswers || {};
          ui.studyRoom.chat = res.chat || [];
          ui.studyRoom.hours = res.hours || 1;
          ui.studyRoom.model = res.model || ui.studyRoom.model;
          ui.studyRoom.loading = false;
          render();
        })
        .catch((err) => {
          stopStudyLoadingTicker();
          if (!ui.studyRoom) return;
          ui.studyRoom.loading = false;
          ui.studyRoom.error = err.message || 'Could not generate lesson.';
          render();
        });
      return true;
    }

    if (action === 'close-study-room') {
      stopStudyLoadingTicker();
      ui.studyRoom = null;
      store.saveStudyRoomState({ activeRoomKey: null });
      render();
      return true;
    }

    if (action === 'copy-code') {
      const which = act.dataset.which;
      const code =
        which === 'before'
          ? ui.studyRoom?.lesson?.beforeCode
          : which === 'usage'
          ? ui.studyRoom?.lesson?.usageCode
          : ui.studyRoom?.lesson?.afterCode;
      if (code) {
        copyText(code).then((ok) => {
          if (ok) toast(`Copied ${which === 'before' ? 'Before' : which === 'usage' ? 'Usage' : 'After'} code`);
          else toast('Could not copy to clipboard', { isError: true });
        });
      }
      return true;
    }

    if (action === 'study-regenerate') {
      if (!ui.studyRoom) return true;
      const room = ui.studyRoom;
      const modelSel = document.getElementById('studyRoomModel');
      if (modelSel) {
        room.model = modelSel.value || 'flash';
        ui.aiModel = room.model;
      }
      room.loading = true;
      room.elapsedSec = 0;
      room.cached = false;
      room.error = '';
      room.lesson = null;
      room.quizAnswers = {};
      room.chat = [];
      render();
      startStudyLoadingTicker();
      store
        .generateAiLesson({
          topic: room.topic,
          track: room.track,
          context: room.context,
          mode: room.mode,
          model: room.model || 'flash',
          forceRefresh: true,
          phaseId: room.phaseId,
          weekNum: room.weekNum,
          topicId: room.topicId,
          aiSection: room.aiSection,
          aiItemId: room.aiItemId,
          labId: room.labId,
        })
        .then((res) => {
          stopStudyLoadingTicker();
          if (!ui.studyRoom) return;
          ui.studyRoom.lessonKey = res.lessonKey || '';
          ui.studyRoom.lesson = res.lesson;
          ui.studyRoom.cached = false;
          ui.studyRoom.loading = false;
          render();
        })
        .catch((err) => {
          stopStudyLoadingTicker();
          if (!ui.studyRoom) return;
          ui.studyRoom.loading = false;
          ui.studyRoom.error = err.message || 'Could not regenerate lesson.';
          render();
        });
      return true;
    }

    if (action === 'study-quiz-answer') {
      const room = ui.studyRoom;
      if (!room?.lesson) return true;
      const qIdx = Number(act.dataset.qidx);
      const optIdx = Number(act.dataset.opt);
      const q = room.lesson.quiz?.[qIdx];
      if (!q || room.quizAnswers[qIdx] !== undefined) return true;
      room.quizAnswers[qIdx] = optIdx;
      if (room.lessonKey) {
        store.saveStudyRoomState({ lessonKey: room.lessonKey, quizAnswers: room.quizAnswers });
      }
      const isRight = optIdx === q.correctIndex;
      if (!isRight) {
        const tomorrow = addDaysIso(1);
        store.mutate((s) => {
          const exists = s.weakPoints.some(
            (w) => w.topic.toLowerCase() === `${room.topic}: ${q.rule}`.toLowerCase().slice(0, 80)
          );
          if (!exists) {
            s.weakPoints.push({
              id: `wp-lesson-${Date.now()}`,
              topic: `${room.lesson.title} — ${q.question.slice(0, 60)}`,
              track: room.track || 'Core Roadmap',
              confidence: 1,
              status: 'weak-point',
              nextReview: tomorrow,
              gap: `Missed in Study Room quiz: ${q.question}`,
              rule: q.rule || q.explanation,
              reviewCount: 0,
              history: [],
            });
          }
        });
      } else {
        render();
      }
      return true;
    }

    if (action === 'study-ask') {
      const room = ui.studyRoom;
      if (!room || room.chatLoading) return true;
      const input = document.getElementById('studyChatInput');
      const message = (input?.value || '').trim();
      if (!message) {
        toast('Type a question first.', { isError: true });
        input?.focus();
        return true;
      }
      room.chat.push({ role: 'user', text: message });
      room.chatLoading = true;
      render();
      const summary = room.lesson
        ? `${room.lesson.title}. Concepts: ${(room.lesson.concepts || []).map((c) => `${c.name}: ${c.simpleMeaning}`).join(' | ') || room.lesson.analogy}`
        : '';
      store
        .askAiTutor({
          topic: room.lesson?.title || room.topic,
          track: room.track,
          lessonSummary: summary,
          history: room.chat.slice(0, -1),
          message,
          lessonKey: room.lessonKey || '',
          model: room.model || 'flash',
        })
        .then((ans) => {
          if (!ui.studyRoom) return;
          ui.studyRoom.chat.push({ role: 'tutor', text: ans.reply, example: ans.example || '' });
        })
        .catch((err) => {
          toast(err.message || 'Tutor could not answer right now.', { isError: true });
        })
        .finally(() => {
          if (!ui.studyRoom) return;
          ui.studyRoom.chatLoading = false;
          render();
        });
      return true;
    }

    if (action === 'study-finish-save') {
      const room = ui.studyRoom;
      if (!room?.lesson) return true;
      const hoursEl = document.getElementById('studyRoomHours');
      const hours = Number(hoursEl?.value || room.hours || 1);
      const today = store.getMetrics().today;
      let addedVocab = 0;

      store.mutate((s) => {
        if (room.phaseId && room.weekNum && room.topicId) {
          const phase = s.phases.find((p) => p.id === room.phaseId);
          const week = phase?.weeks.find((w) => w.week === room.weekNum);
          const topicObj = week?.topics.find((t) => t.id === room.topicId);
          if (topicObj) {
            topicObj.status = 'done';
            topicObj.completedDate = today;
            topicObj.isCurrent = false;
            let promoted = false;
            for (const p of s.phases) {
              for (const w of p.weeks) {
                for (const t of w.topics) {
                  if (!promoted && t.status !== 'done') {
                    t.isCurrent = true;
                    promoted = true;
                  } else if (t.id !== topicObj.id && promoted) {
                    t.isCurrent = false;
                  }
                }
              }
            }
          }
        }

        if (room.aiSection && room.aiItemId) {
          const sec = s.aiTrack.sections.find((x) => x.number === room.aiSection);
          const item = sec?.items.find((x) => x.id === room.aiItemId);
          if (item && item.status === 'todo') {
            item.status = 'built_gap';
          }
        }

        s.vocabulary = s.vocabulary || [];
        const existingTerms = new Set(s.vocabulary.map((v) => String(v.term || '').toLowerCase()));
        for (const termObj of room.lesson.keyTerms || []) {
          if (!termObj.term || existingTerms.has(termObj.term.toLowerCase())) continue;
          existingTerms.add(termObj.term.toLowerCase());
          s.vocabulary.push({
            category: termObj.category || room.track || 'Core Engineering',
            term: termObj.term,
            meaning: termObj.meaning || '',
            analogy: termObj.analogy || '',
            phrase: termObj.phrase || '',
            learnedDate: today,
          });
          addedVocab++;
        }

        s.studySessions = s.studySessions || [];
        s.studySessions.push({
          id: `ss-room-${Date.now()}`,
          date: today,
          track: room.track || 'Core Roadmap',
          hours: Number.isFinite(hours) && hours > 0 ? hours : 1,
          topic: room.lesson.title || room.topic,
          notes: `Completed interactive ${getAiBranding(ui).name} Study Room session inside Learning OS.`,
        });
      });

      ui.studyRoom = null;
      store.saveStudyRoomState({ activeRoomKey: null });
      toast(`Saved session (${hours}h)${addedVocab ? ` + ${addedVocab} new vocab cards` : ''}!`);
      store.syncObsidian().catch(() => {});
      return true;
    }

    return false;
  }

  return { handleAiClick };
}

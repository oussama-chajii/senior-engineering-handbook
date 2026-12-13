import { esc, addDaysIso, toLocalIso, copyText, NEXT_STATUS } from '../core/utils.js';

export function createTrackerActions({
  store,
  ui,
  render,
  toast,
  openModal,
  closeModal,
  withBtnSpinner,
  setView,
  modals,
}) {
  function handleTrackerClick(action, act) {
    if (action === 'open-light-quiz') {
      ui.wpSub = 'quiz';
      setView('weakpoints');
      return true;
    }

    if (action === 'quiz-answer') {
      const qid = act.dataset.qid;
      const chosen = Number(act.dataset.opt);
      const quiz = (store.state.quizzes || []).find((q) => q.id === qid);
      if (!quiz) return true;
      ui.quizSelected = chosen;
      const correct = chosen === quiz.correctIndex;
      const today = toLocalIso(new Date());
      store.mutate((s) => {
        const targetQuiz = (s.quizzes || []).find((q) => q.id === qid);
        if (targetQuiz) {
          targetQuiz.lastResult = correct ? 'correct' : 'wrong';
          targetQuiz.lastAnswered = today;
        }
        s.quizHistory = s.quizHistory || [];
        s.quizHistory.push({
          date: today,
          track: quiz.track,
          score: correct ? 1 : 0,
          total: 1,
          missedIds: correct ? [] : [quiz.id],
        });
        if (!correct) {
          const exists = s.weakPoints.find((w) => w.topic.toLowerCase() === quiz.topic.toLowerCase());
          if (exists) {
            exists.confidence = 1;
            exists.nextReview = addDaysIso(1);
            exists.gap = `Missed quiz: ${quiz.question}`;
          } else {
            s.weakPoints.unshift({
              id: `wp-quiz-${Date.now()}`,
              topic: quiz.topic,
              track: quiz.track,
              status: 'weak-point',
              gap: `Missed quiz: ${quiz.question}`,
              rule: quiz.rule,
              confidence: 1,
              nextReview: addDaysIso(1),
              reviewCount: 0,
              history: [],
            });
          }
        }
      });
      render();
      return true;
    }

    if (action === 'quiz-next') {
      ui.quizIndex++;
      ui.quizSelected = null;
      render();
      return true;
    }

    if (action === 'quiz-toggle-unseen') {
      ui.quizOnlyUnseen = !ui.quizOnlyUnseen;
      ui.quizIndex = 0;
      ui.quizSelected = null;
      render();
      return true;
    }

    if (action === 'quiz-reset-filter') {
      ui.quizOnlyUnseen = false;
      ui.quizIndex = 0;
      ui.quizSelected = null;
      render();
      return true;
    }

    if (action === 'quiz-shuffle') {
      const ids = (store.state.quizzes || []).map((q) => q.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      ui.quizOrder = ids;
      ui.quizIndex = 0;
      ui.quizSelected = null;
      render();
      toast('Shuffled quiz questions');
      return true;
    }

    if (action === 'cycle-phase-project') {
      const nextMap = { planned: 'building', building: 'shipped', shipped: 'planned' };
      store.mutate((s) => {
        const proj = (s.portfolio.phaseProjects || []).find((p) => p.id === act.dataset.id);
        if (proj) proj.status = nextMap[proj.status] || 'planned';
      });
      return true;
    }

    if (action === 'check-github-ci') {
      ui.githubCiLoading = true;
      render();
      store
        .fetchGithubCi()
        .then((res) => {
          ui.githubCi = res;
          ui.githubCiLoading = false;
          render();
          toast('Updated live GitHub CI status');
        })
        .catch((err) => {
          ui.githubCiLoading = false;
          render();
          toast(err.message, { isError: true });
        });
      return true;
    }

    if (action === 'cycle-lab-status') {
      const nextLab = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
      store.mutate((s) => {
        const lab = (s.microLabs || []).find((l) => l.id === act.dataset.id);
        if (lab) lab.status = nextLab[lab.status] || 'todo';
      });
      return true;
    }

    if (action === 'copy-cv') {
      const lang = act.dataset.lang === 'de' ? 'deBullet' : 'enBullet';
      const bullets = (store.state.cvEvidence || []).map((c) => {
        const val = c.metricValue?.trim() || `[${c.metricLabel}]`;
        return `- ${c[lang].replace('{metric}', val)}`;
      });
      const text = bullets.join('\n');
      copyText(text).then((ok) => {
        if (ok) toast(`Copied ${lang === 'deBullet' ? 'German (DE)' : 'English (EN)'} CV bullets`);
        else openModal('CV bullets', `<textarea class="textarea" rows="8" readonly>${esc(text)}</textarea>`, act);
      });
      return true;
    }

    if (action === 'toggle-phase') {
      const pid = act.dataset.phase;
      if (ui.openPhases.has(pid)) ui.openPhases.delete(pid);
      else ui.openPhases.add(pid);
      render();
      return true;
    }

    if (action === 'cycle-core-status') {
      const today = toLocalIso(new Date());
      store.mutate((s) => {
        const p = s.phases.find((x) => x.id === act.dataset.phase);
        const w = p?.weeks.find((x) => x.week === Number(act.dataset.week));
        const t = w?.topics.find((x) => x.id === act.dataset.topic);
        if (!t) return;
        t.status = NEXT_STATUS[t.status] || 'todo';
        t.completedDate = t.status === 'done' ? today : '';
        if (t.status === 'done' && t.confidence < 2) t.confidence = 3;
      });
      return true;
    }

    if (action === 'set-current-core') {
      store.mutate((s) => {
        for (const p of s.phases) {
          for (const w of p.weeks) {
            for (const t of w.topics) {
              t.isCurrent =
                p.id === act.dataset.phase && w.week === Number(act.dataset.week) && t.id === act.dataset.topic;
            }
          }
        }
      });
      toast('Updated active core topic');
      return true;
    }

    if (action === 'edit-topic-note') {
      modals.showTopicNoteModal(act.dataset.phase, act.dataset.week, act.dataset.topic, act);
      return true;
    }

    if (action === 'open-add-wp') {
      modals.showAddWeakPointModal(act);
      return true;
    }

    if (action === 'review-wp') {
      ui.reviewWpId = act.dataset.id;
      ui.flashcardRevealed = false;
      ui.wpAnswer = '';
      ui.wpAiLoading = false;
      ui.wpAiGrade = null;
      ui.wpAiSimpler = null;
      setView('weakpoints');
      return true;
    }

    if (action === 'reveal-flashcard') {
      const box = document.getElementById('wpAnswerInput');
      if (box) ui.wpAnswer = box.value;
      ui.flashcardRevealed = true;
      render();
      return true;
    }

    if (action === 'dismiss-aws-quiz') {
      store.mutate((s) => {
        if (s.awsTrack?.lastCompletedLecture) {
          s.awsTrack.lastCompletedLecture.quizDone = true;
        }
      });
      return true;
    }

    if (action === 'rate-wp') {
      const grade = act.dataset.grade;
      const map = {
        missed: { conf: 1, days: 1, label: 'Scheduled for tomorrow (1d)' },
        hard: { conf: 2, days: 3, label: 'Scheduled in 3 days' },
        good: { conf: 3, days: 10, label: 'Marked solid (10d)' },
        mastered: { conf: 3, days: 30, label: 'Marked mastered (30d)' },
      };
      const cfg = map[grade];
      const today = toLocalIso(new Date());
      store.mutate((s) => {
        const wp = s.weakPoints.find((x) => x.id === act.dataset.id);
        if (!wp) return;
        wp.confidence = cfg.conf;
        wp.nextReview = addDaysIso(cfg.days);
        wp.reviewCount = (wp.reviewCount || 0) + 1;
        wp.history = [...(wp.history || []), { date: today, grade }];
      });
      ui.flashcardRevealed = false;
      ui.reviewWpId = null;
      ui.wpAnswer = '';
      ui.wpAiLoading = false;
      ui.wpAiGrade = null;
      ui.wpAiSimpler = null;
      toast(cfg.label);
      return true;
    }

    if (action === 'delete-wp') {
      const idx = store.state.weakPoints.findIndex((x) => x.id === act.dataset.id);
      if (idx === -1) return true;
      const removed = store.state.weakPoints[idx];
      store.mutate((s) => {
        s.weakPoints.splice(idx, 1);
      });
      toast(`Removed "${removed.topic}"`, {
        undoFn: () => {
          store.mutate((s) => {
            s.weakPoints.splice(Math.min(idx, s.weakPoints.length), 0, removed);
          });
          toast('Restored weak point');
        },
      });
      return true;
    }

    if (action === 'cycle-ai-status') {
      store.mutate((s) => {
        const sec = s.aiTrack.sections.find((x) => x.number === Number(act.dataset.section));
        const it = sec?.items.find((x) => x.id === act.dataset.item);
        if (it) it.status = NEXT_STATUS[it.status] || 'todo';
      });
      return true;
    }

    if (action === 'graduate-ai-gap') {
      store.mutate((s) => {
        const sec = s.aiTrack.sections.find((x) => x.number === Number(act.dataset.section));
        const it = sec?.items.find((x) => x.id === act.dataset.item);
        if (it) it.status = 'done';
      });
      toast('Marked AI concept as learned');
      return true;
    }

    if (action === 'cycle-aws-stage') {
      const nextAws = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
      store.mutate((s) => {
        const st = s.awsTrack.stages.find((x) => x.stage === Number(act.dataset.stage));
        if (st) st.status = nextAws[st.status] || 'todo';
      });
      return true;
    }

    if (action === 'aws-plus-one') {
      store.mutate((s) => {
        const next = Math.min(s.awsTrack.totalLectures, Number(s.awsTrack.currentLecture || 0) + 1);
        s.awsTrack.currentLecture = next;
        s.awsTrack.percent = Math.round((next / s.awsTrack.totalLectures) * 100);
      });
      toast(`AWS SAA updated to lecture ${store.state.awsTrack.currentLecture}`);
      return true;
    }

    if (action === 'open-vocab-flashcards') {
      ui.vocabView = 'cards';
      ui.vocabPracticeAll = false;
      ui.vocabCardRevealed = false;
      setView('study');
      setTimeout(() => {
        document.getElementById('vocabSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return true;
    }

    if (action === 'vocab-mode') {
      ui.vocabView = act.dataset.mode || 'cards';
      ui.vocabCardRevealed = false;
      render();
      return true;
    }

    if (action === 'vocab-reveal') {
      const box = document.getElementById('vocabAnswerInput');
      if (box) ui.vocabCardAnswer = box.value;
      ui.vocabCardRevealed = true;
      render();
      return true;
    }

    if (action === 'vocab-skip') {
      ui.vocabCardPos += 1;
      ui.vocabCardRevealed = false;
      ui.vocabCardAnswer = '';
      ui.vocabAiLoading = false;
      ui.vocabAiResult = null;
      render();
      return true;
    }

    if (action === 'vocab-practice-all') {
      ui.vocabPracticeAll = true;
      ui.vocabCardPos = 0;
      ui.vocabCardRevealed = false;
      ui.vocabCardAnswer = '';
      ui.vocabAiLoading = false;
      ui.vocabAiResult = null;
      render();
      return true;
    }

    if (action === 'vocab-grade') {
      const idx = Number(act.dataset.idx);
      const grade = act.dataset.grade;
      const daysMap = { hard: 1, good: 4, easy: 14 };
      const days = daysMap[grade] || 4;
      const nextDate = addDaysIso(days);
      const today = store.getMetrics().today;
      store.mutate((s) => {
        const card = s.vocabulary?.[idx];
        if (!card) return;
        card.intervalDays = days;
        card.nextReview = nextDate;
        card.lastReviewed = today;
        card.reps = Number(card.reps || 0) + 1;
      });
      ui.vocabCardRevealed = false;
      ui.vocabCardAnswer = '';
      ui.vocabAiLoading = false;
      ui.vocabAiResult = null;
      if (ui.vocabPracticeAll) ui.vocabCardPos += 1;
      toast(`Scheduled next review in ${days} day${days === 1 ? '' : 's'} (${nextDate})`);
      return true;
    }

    if (action === 'export-weekly-review') {
      const m = store.getMetrics();
      withBtnSpinner(act, 'Saving…', async () => {
        try {
          const res = await store.exportWeeklyReview({
            weekOf: m.weeklyWins.weekOf,
            hoursThisWeek: m.weeklyWins.hoursThisWeek,
            hoursLastWeek: m.weeklyWins.hoursLastWeek,
            topicsDoneThisWeek: m.weeklyWins.topicsDoneThisWeek,
            awsProgress: `${store.state.awsTrack.currentLecture}/${store.state.awsTrack.totalLectures} (${store.state.awsTrack.percent}%)`,
            seniorReadiness: m.seniorReadiness,
            skillRadar: m.skillRadar,
            vocabMastered: m.vocabMasteredCount,
            vocabTotal: m.weeklyWins.vocabTotal,
            nextAction: `${m.recommendedNext.track} — ${m.recommendedNext.activeLabel}`,
          });
          toast(res.message || 'Saved weekly review to Obsidian');
        } catch (err) {
          toast(err.message || 'Could not export weekly review', { isError: true });
        }
      });
      return true;
    }

    if (action === 'open-log-session') {
      modals.showLogSessionModal(act);
      return true;
    }

    if (action === 'open-add-vocab') {
      modals.showAddVocabModal(act);
      return true;
    }

    return false;
  }

  function handleFieldChange(action, t) {
    if (action === 'study-model-select') {
      if (ui.studyRoom) {
        ui.studyRoom.model = t.value || 'flash';
        ui.aiModel = ui.studyRoom.model;
        toast(`Model set to ${ui.aiModel === 'auto' ? 'Deep (Auto / Pro)' : 'Fast (Flash)'} — click Regenerate to apply`);
      }
      return;
    }

    if (action === 'vocab-cat-select') {
      ui.vocabCategory = t.value || 'all';
      ui.vocabCardPos = 0;
      ui.vocabCardRevealed = false;
      render();
      return;
    }

    if (action === 'toggle-capstone-week') {
      store.mutate((s) => {
        const p = s.phases.find((x) => x.id === t.dataset.phase);
        const w = p?.weeks.find((x) => x.week === Number(t.dataset.week));
        if (w) w.capstoneDone = t.checked;
      });
    } else if (action === 'ai-metric-input') {
      store.mutate((s) => {
        const sec = s.aiTrack.sections.find((x) => x.number === Number(t.dataset.section));
        const it = sec?.items.find((x) => x.id === t.dataset.item);
        if (it) it.metricProof = t.value.trim();
      });
    } else if (action === 'aws-lecture-change') {
      store.mutate((s) => {
        const lec = Math.max(0, Math.min(s.awsTrack.totalLectures, Number(t.value) || 0));
        s.awsTrack.currentLecture = lec;
        s.awsTrack.percent = Math.round((lec / s.awsTrack.totalLectures) * 100);
      });
    } else if (action === 'aws-next-change') {
      store.mutate((s) => {
        s.awsTrack.nextLecture = t.value.trim();
      });
    } else if (action === 'toggle-dyn-prereq') {
      store.mutate((s) => {
        const item = s.dynamicsPhase9[t.dataset.group]?.find((x) => x.id === t.dataset.id);
        if (item) item.done = t.checked;
      });
    } else if (action === 'sec-percent') {
      store.mutate((s) => {
        s.secondaryTracks[t.dataset.key].percent = Math.max(0, Math.min(100, Number(t.value) || 0));
      });
    } else if (action === 'toggle-pin-check') {
      store.mutate((s) => {
        const pin = s.portfolio.pins.find((x) => x.pin === Number(t.dataset.pin));
        if (pin?.checklist[Number(t.dataset.idx)]) {
          pin.checklist[Number(t.dataset.idx)].done = t.checked;
        }
      });
    } else if (action === 'toggle-lab-check') {
      store.mutate((s) => {
        const lab = (s.microLabs || []).find((l) => l.id === t.dataset.id);
        if (lab?.criteria[Number(t.dataset.idx)]) {
          lab.criteria[Number(t.dataset.idx)].done = t.checked;
        }
      });
    } else if (action === 'cv-metric-input') {
      store.mutate((s) => {
        const item = (s.cvEvidence || []).find((c) => c.id === t.dataset.id);
        if (item) item.metricValue = t.value.trim();
      });
    }
  }

  function handleFormSubmit(form) {
    const fd = new FormData(form);
    if (form.id === 'formLogSession') {
      store.mutate((s) => {
        s.studySessions.push({
          id: `ss-${Date.now()}`,
          date: fd.get('date'),
          track: fd.get('track'),
          hours: Number(fd.get('hours')),
          topic: String(fd.get('topic')).trim(),
          notes: String(fd.get('notes') || '').trim(),
        });
      });
      closeModal();
      toast('Study session saved');
    } else if (form.id === 'formAddWp') {
      const conf = Number(fd.get('confidence'));
      const nextDays = conf === 1 ? 1 : conf === 2 ? 3 : 10;
      store.mutate((s) => {
        s.weakPoints.unshift({
          id: `wp-${Date.now()}`,
          topic: String(fd.get('topic')).trim(),
          track: fd.get('track'),
          status: fd.get('status'),
          gap: String(fd.get('gap')).trim(),
          rule: String(fd.get('rule')).trim(),
          confidence: conf,
          nextReview: addDaysIso(nextDays),
          reviewCount: 0,
          history: [],
        });
      });
      closeModal();
      toast('Weak point added');
    } else if (form.id === 'formTopicNote') {
      store.mutate((s) => {
        const p = s.phases.find((x) => x.id === form.dataset.phase);
        const w = p?.weeks.find((x) => x.week === Number(form.dataset.week));
        const t = w?.topics.find((x) => x.id === form.dataset.topic);
        if (!t) return;
        t.confidence = Number(fd.get('confidence'));
        t.notes = {
          what: String(fd.get('what') || '').trim(),
          why: String(fd.get('why') || '').trim(),
          whenNot: String(fd.get('whenNot') || '').trim(),
          example: String(fd.get('example') || '').trim(),
        };
      });
      closeModal();
      toast('4-point note saved');
    } else if (form.id === 'formAddVocab') {
      const today = toLocalIso(new Date());
      store.mutate((s) => {
        s.vocabulary.unshift({
          id: `v-${Date.now()}`,
          learnedDate: today,
          category: String(fd.get('category')).trim(),
          term: String(fd.get('term')).trim(),
          meaning: String(fd.get('meaning')).trim(),
          analogy: String(fd.get('analogy')).trim(),
          phrase: String(fd.get('phrase')).trim(),
        });
      });
      closeModal();
      toast('Vocabulary term added');
    }
  }

  return { handleTrackerClick, handleFieldChange, handleFormSubmit };
}

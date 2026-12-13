import { LearningStore, addDaysIso } from './store.js';
import {
  esc,
  renderOverview,
  renderRoadmap,
  renderWeakPoints,
  renderPortfolioView,
  renderStudyView,
  renderStudyRoom,
  TIMER_STAGES,
  NEXT_STATUS,
} from './views.js';

const store = new LearningStore();

const VALID_VIEWS = ['overview', 'roadmap', 'weakpoints', 'portfolio', 'study'];

const ui = {
  view: 'overview',
  roadmapSub: 'core', // core | ai | cloud
  roadmapStatus: 'all',
  openPhases: new Set(['phase-1']),
  search: '',
  wpSub: 'recall', // recall | quiz
  wpFilter: 'all',
  reviewWpId: null,
  flashcardRevealed: false,
  wpAnswer: '',
  wpAiLoading: false,
  wpAiGrade: null,
  wpAiSimpler: null,
  quizTrack: 'all',
  quizOnlyUnseen: false,
  quizGenerating: false,
  quizOrder: [],
  quizIndex: 0,
  quizSelected: null,
  labFiles: {},
  githubCi: null,
  githubCiLoading: false,
  openQa: new Set(),
  timerStage: 0,
  timerSeconds: TIMER_STAGES[0].minutes * 60,
  timerRunning: false,
  timerHandle: null,
  vocabView: 'cards', // cards | table
  vocabCategory: 'all',
  vocabCardPos: 0,
  vocabCardRevealed: false,
  vocabCardAnswer: '',
  vocabAiLoading: false,
  vocabAiResult: null,
  vocabPracticeAll: false,
  studyRoom: null,
  lastModalTrigger: null,
};

const el = {
  shell: document.getElementById('appShell'),
  main: document.getElementById('mainContent'),
  search: document.getElementById('globalSearch'),
  saveStatus: document.getElementById('saveStatus'),
  saveStatusText: document.getElementById('saveStatusText'),
  offlineBanner: document.getElementById('offlineBanner'),
  navDueBadge: document.getElementById('navDueBadge'),
  navGapBadge: document.getElementById('navGapBadge'),
  modalOverlay: document.getElementById('modalOverlay'),
  modalTitle: document.getElementById('modalTitle'),
  modalBody: document.getElementById('modalBody'),
  toastContainer: document.getElementById('toastContainer'),
};

function toast(message, { isError = false, undoFn = null } = {}) {
  const node = document.createElement('div');
  node.className = `toast ${isError ? 'error' : ''}`;
  const span = document.createElement('span');
  span.textContent = message;
  node.appendChild(span);

  if (undoFn) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-xs';
    btn.textContent = 'Undo';
    btn.addEventListener('click', () => {
      undoFn();
      node.remove();
    });
    node.appendChild(btn);
  }

  el.toastContainer.appendChild(node);
  setTimeout(() => node.remove(), undoFn ? 5500 : 3200);
}

let studyLoadingTimer = null;

function startStudyLoadingTicker() {
  stopStudyLoadingTicker();
  studyLoadingTimer = setInterval(() => {
    if (!ui.studyRoom || !ui.studyRoom.loading) {
      stopStudyLoadingTicker();
      return;
    }
    ui.studyRoom.elapsedSec = (ui.studyRoom.elapsedSec || 0) + 1;
    render();
  }, 1000);
}

function stopStudyLoadingTicker() {
  if (studyLoadingTimer) {
    clearInterval(studyLoadingTimer);
    studyLoadingTimer = null;
  }
}

async function withBtnSpinner(btn, loadingText, fn) {
  if (!btn || btn.disabled) return;
  const origHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = loadingText
    ? `<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span> ${esc(loadingText)}`
    : `<span class="ai-spinner ai-spinner-sm" aria-hidden="true"></span>`;
  try {
    return await fn();
  } finally {
    btn.disabled = false;
    btn.innerHTML = origHtml;
  }
}

function openModal(title, html, triggerEl = null) {
  ui.lastModalTrigger = triggerEl || document.activeElement;
  el.modalTitle.textContent = title;
  el.modalBody.innerHTML = html;
  el.modalOverlay.classList.remove('hidden');
  if (window.innerWidth > 820) {
    const firstInput = el.modalBody.querySelector('input, select, textarea');
    firstInput?.focus();
  }
}

function closeModal() {
  el.modalOverlay.classList.add('hidden');
  el.modalBody.innerHTML = '';
  if (ui.lastModalTrigger && typeof ui.lastModalTrigger.focus === 'function') {
    ui.lastModalTrigger.focus();
    ui.lastModalTrigger = null;
  }
}

function syncUrl() {
  const params = new URLSearchParams();
  params.set('view', ui.view);
  if (ui.view === 'roadmap' && ui.roadmapSub !== 'core') {
    params.set('sub', ui.roadmapSub);
  }
  const nextUrl = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', nextUrl);
}

function setView(viewName, sub = null) {
  if (!VALID_VIEWS.includes(viewName)) viewName = 'overview';
  if (ui.studyRoom) {
    ui.studyRoom = null;
    store.saveStudyRoomState({ activeRoomKey: null });
  }
  ui.view = viewName;
  if (sub && ['core', 'ai', 'cloud'].includes(sub)) {
    ui.roadmapSub = sub;
  }
  syncUrl();
  el.shell.classList.remove('mobile-open');
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  render();
}

function render() {
  if (!store.state) return;
  const m = store.getMetrics();
  el.navDueBadge.textContent = String(m.dueWeakPoints.length);
  el.navDueBadge.classList.toggle('hidden', m.dueWeakPoints.length === 0);
  el.navGapBadge.textContent = String(m.aiGap);
  el.navGapBadge.classList.toggle('hidden', m.aiGap === 0);

  if (ui.studyRoom) {
    el.main.innerHTML = renderStudyRoom(store, ui);
    return;
  }

  switch (ui.view) {
    case 'roadmap':
      el.main.innerHTML = renderRoadmap(store, ui);
      break;
    case 'weakpoints':
      el.main.innerHTML = renderWeakPoints(store, ui);
      break;
    case 'portfolio':
      el.main.innerHTML = renderPortfolioView(store, ui);
      break;
    case 'study':
      el.main.innerHTML = renderStudyView(store, ui);
      break;
    default:
      el.main.innerHTML = renderOverview(store);
  }
}

/* ===========================
   MODALS
   =========================== */
function showLogSessionModal(trigger) {
  const today = new Date().toISOString().slice(0, 10);
  openModal(
    'Log study session',
    `
      <form id="formLogSession" class="form-grid">
        <div class="form-row-2">
          <div class="form-group">
            <label for="ssDate">Date</label>
            <input id="ssDate" name="date" type="date" class="input" value="${today}" required />
          </div>
          <div class="form-group">
            <label for="ssHours">Hours</label>
            <input id="ssHours" name="hours" type="number" step="0.5" min="0.5" max="12" class="input mono" value="2" required />
          </div>
        </div>
        <div class="form-group">
          <label for="ssTrack">Track</label>
          <select id="ssTrack" name="track" class="select">
            <option>Core Roadmap</option>
            <option>AI Engineering</option>
            <option>AWS SAA</option>
            <option>Laravel</option>
            <option>Portfolio</option>
            <option>Dynamics 365</option>
          </select>
        </div>
        <div class="form-group">
          <label for="ssTopic">Topic studied</label>
          <input id="ssTopic" name="topic" type="text" class="input" placeholder="e.g. Week 4 — Strategy and Adapter patterns" required />
        </div>
        <div class="form-group">
          <label for="ssNotes">Takeaway or proof built</label>
          <textarea id="ssNotes" name="notes" class="textarea" placeholder="Key takeaway, exercise, or quiz result"></textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Save session</button>
        </div>
      </form>
    `,
    trigger
  );
}

function showAddWeakPointModal(trigger) {
  openModal(
    'Add weak point',
    `
      <form id="formAddWp" class="form-grid">
        <div class="form-row-2">
          <div class="form-group">
            <label for="wpTopic">Topic</label>
            <input id="wpTopic" name="topic" type="text" class="input" placeholder="e.g. Symfony Voters vs access_control" required />
          </div>
          <div class="form-group">
            <label for="wpTrack">Track</label>
            <select id="wpTrack" name="track" class="select">
              <option>Core Roadmap</option>
              <option>AI Engineering</option>
              <option>AWS SAA</option>
              <option>TYPO3</option>
              <option>Nuxt / TS</option>
              <option>Dynamics 365</option>
            </select>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label for="wpConf">Confidence</label>
            <select id="wpConf" name="confidence" class="select">
              <option value="1">Shaky (review in 1 day)</option>
              <option value="2" selected>Explainable (review in 3 days)</option>
              <option value="3">Solid (review in 10 days)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="wpStatus">Type</label>
            <select id="wpStatus" name="status" class="select">
              <option value="weak-point">Quiz miss / weak spot</option>
              <option value="build-gap">Build gap (not built yet)</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="wpGap">Exact gap or mistake</label>
          <textarea id="wpGap" name="gap" class="textarea" placeholder="What caused hesitation or failed in the quiz?" required></textarea>
        </div>
        <div class="form-group">
          <label for="wpRule">One-line rule to remember</label>
          <textarea id="wpRule" name="rule" class="textarea" placeholder="Short rule or analogy you want to recall cold." required></textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Save weak point</button>
        </div>
      </form>
    `,
    trigger
  );
}

function showTopicNoteModal(phaseId, weekNum, topicId, trigger) {
  const phase = store.state.phases.find((p) => p.id === phaseId);
  const week = phase?.weeks.find((w) => w.week === Number(weekNum));
  const topic = week?.topics.find((t) => t.id === topicId);
  if (!topic) return;

  const n = topic.notes || { what: '', why: '', whenNot: '', example: '' };
  openModal(
    `4-point note · ${topic.title}`,
    `
      <form id="formTopicNote" class="form-grid" data-phase="${esc(phaseId)}" data-week="${weekNum}" data-topic="${esc(topicId)}">
        <div class="form-group">
          <label for="tnConf">Confidence</label>
          <select id="tnConf" name="confidence" class="select">
            <option value="1" ${topic.confidence === 1 ? 'selected' : ''}>Shaky</option>
            <option value="2" ${topic.confidence === 2 ? 'selected' : ''}>Explainable</option>
            <option value="3" ${topic.confidence >= 3 ? 'selected' : ''}>Solid</option>
          </select>
        </div>
        <div class="form-group">
          <label for="tnWhat">1. What it is</label>
          <textarea id="tnWhat" name="what" class="textarea">${esc(n.what)}</textarea>
        </div>
        <div class="form-group">
          <label for="tnWhy">2. Why it matters in production</label>
          <textarea id="tnWhy" name="why" class="textarea">${esc(n.why)}</textarea>
        </div>
        <div class="form-group">
          <label for="tnWhenNot">3. When not to use it</label>
          <textarea id="tnWhenNot" name="whenNot" class="textarea">${esc(n.whenNot)}</textarea>
        </div>
        <div class="form-group">
          <label for="tnExample">4. Real example</label>
          <input id="tnExample" name="example" type="text" class="input" value="${esc(n.example)}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Save note</button>
        </div>
      </form>
    `,
    trigger
  );
}

function showAddVocabModal(trigger) {
  openModal(
    'Add vocabulary term',
    `
      <form id="formAddVocab" class="form-grid">
        <div class="form-row-2">
          <div class="form-group">
            <label for="vCat">Category</label>
            <input id="vCat" name="category" type="text" class="input" value="Core PHP & Architecture" required />
          </div>
          <div class="form-group">
            <label for="vTerm">Term</label>
            <input id="vTerm" name="term" type="text" class="input" placeholder="e.g. Adapter pattern" required />
          </div>
        </div>
        <div class="form-group">
          <label for="vMeaning">Simple meaning</label>
          <input id="vMeaning" name="meaning" type="text" class="input" required />
        </div>
        <div class="form-group">
          <label for="vAnalogy">Everyday analogy</label>
          <input id="vAnalogy" name="analogy" type="text" class="input" required />
        </div>
        <div class="form-group">
          <label for="vPhrase">Meeting phrase</label>
          <textarea id="vPhrase" name="phrase" class="textarea" required></textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Add term</button>
        </div>
      </form>
    `,
    trigger
  );
}

function showWeeklyReviewModal(trigger) {
  const today = new Date().toISOString().slice(0, 10);
  const m = store.getMetrics();
  openModal(
    'Friday 10-minute review',
    `
      <form id="formWeeklyReview" class="form-grid">
        <div class="form-row-2">
          <div class="form-group">
            <label for="wrDate">Week of</label>
            <input id="wrDate" name="weekOf" type="date" class="input" value="${today}" required />
          </div>
          <div class="form-group">
            <label for="wrHours">Hours logged</label>
            <input id="wrHours" name="hoursLogged" type="number" step="0.5" class="input mono" value="${m.hoursThisWeek || 10}" required />
          </div>
        </div>
        <div class="form-group">
          <label for="wrWins">Wins &amp; completed topics</label>
          <textarea id="wrWins" name="wins" class="textarea" required></textarea>
        </div>
        <div class="form-group">
          <label for="wrWeak">Top weak points carried forward</label>
          <textarea id="wrWeak" name="topWeakPoints" class="textarea" required></textarea>
        </div>
        <div class="form-group">
          <label for="wrNext">Exact #1 action for Monday</label>
          <input id="wrNext" name="mondayNextAction" type="text" class="input" required />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Save review</button>
        </div>
      </form>
    `,
    trigger
  );
}

/* ===========================
   TIMER ENGINE
   =========================== */
function stopTimer() {
  ui.timerRunning = false;
  if (ui.timerHandle) {
    clearInterval(ui.timerHandle);
    ui.timerHandle = null;
  }
}

function toggleTimer() {
  if (ui.timerRunning) {
    stopTimer();
    render();
    return;
  }
  ui.timerRunning = true;
  ui.timerHandle = setInterval(() => {
    if (ui.timerSeconds > 0) {
      ui.timerSeconds--;
      const disp = document.getElementById('timerDisplay');
      if (disp) {
        const m = String(Math.floor(ui.timerSeconds / 60)).padStart(2, '0');
        const s = String(ui.timerSeconds % 60).padStart(2, '0');
        disp.textContent = `${m}:${s}`;
      }
    } else {
      stopTimer();
      toast(`Stage finished: ${TIMER_STAGES[ui.timerStage].label}`);
      if (ui.timerStage < TIMER_STAGES.length - 1) {
        ui.timerStage++;
        ui.timerSeconds = TIMER_STAGES[ui.timerStage].minutes * 60;
      }
      render();
    }
  }, 1000);
  render();
}

/* ===========================
   EVENTS
   =========================== */
document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-view], [data-nav]');
  if (navBtn) {
    e.preventDefault();
    setView(navBtn.dataset.view || navBtn.dataset.nav, navBtn.dataset.sub || null);
    return;
  }

  if (e.target.closest('[data-close-modal]') || e.target === el.modalOverlay) {
    closeModal();
    return;
  }

  const rSub = e.target.closest('[data-roadmap-sub]');
  if (rSub) {
    ui.roadmapSub = rSub.dataset.roadmapSub;
    syncUrl();
    render();
    return;
  }

  const rStatus = e.target.closest('[data-roadmap-status]');
  if (rStatus) {
    ui.roadmapStatus = rStatus.dataset.roadmapStatus;
    render();
    return;
  }

  const wpFilter = e.target.closest('[data-wp-filter]');
  if (wpFilter) {
    ui.wpFilter = wpFilter.dataset.wpFilter;
    render();
    return;
  }

  const wpSub = e.target.closest('[data-wp-sub]');
  if (wpSub) {
    ui.wpSub = wpSub.dataset.wpSub;
    render();
    return;
  }

  const qTrack = e.target.closest('[data-quiz-track]');
  if (qTrack) {
    ui.quizTrack = qTrack.dataset.quizTrack;
    ui.quizIndex = 0;
    ui.quizSelected = null;
    render();
    return;
  }

  const act = e.target.closest('[data-action]');
  if (!act) return;
  const action = act.dataset.action;

  if (action === 'copy-tutor-prompt') {
    const text = act.dataset.prompt || '';
    navigator.clipboard
      ?.writeText(text)
      .then(() => toast('Tutor prompt copied — paste (Cmd+V) in Antigravity chat'))
      .catch(() => {
        openModal('Copy tutor prompt', `<textarea class="textarea" rows="5" readonly>${esc(text)}</textarea>`, act);
      });
    return;
  }

  if (action === 'open-light-quiz') {
    ui.wpSub = 'quiz';
    setView('weakpoints');
    return;
  }

  if (action === 'quiz-answer') {
    const qid = act.dataset.qid;
    const chosen = Number(act.dataset.opt);
    const quiz = (store.state.quizzes || []).find((q) => q.id === qid);
    if (!quiz) return;
    ui.quizSelected = chosen;
    const correct = chosen === quiz.correctIndex;
    store.mutate((s) => {
      const targetQuiz = (s.quizzes || []).find((q) => q.id === qid);
      if (targetQuiz) {
        targetQuiz.lastResult = correct ? 'correct' : 'wrong';
        targetQuiz.lastAnswered = new Date().toISOString().slice(0, 10);
      }
      s.quizHistory = s.quizHistory || [];
      s.quizHistory.push({
        date: new Date().toISOString().slice(0, 10),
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
    return;
  }

  if (action === 'quiz-next') {
    ui.quizIndex++;
    ui.quizSelected = null;
    render();
    return;
  }

  if (action === 'quiz-toggle-unseen') {
    ui.quizOnlyUnseen = !ui.quizOnlyUnseen;
    ui.quizIndex = 0;
    ui.quizSelected = null;
    render();
    return;
  }

  if (action === 'quiz-reset-filter') {
    ui.quizOnlyUnseen = false;
    ui.quizIndex = 0;
    ui.quizSelected = null;
    render();
    return;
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
    return;
  }

  if (action === 'cycle-phase-project') {
    const nextMap = { planned: 'building', building: 'shipped', shipped: 'planned' };
    store.mutate((s) => {
      const proj = (s.portfolio.phaseProjects || []).find((p) => p.id === act.dataset.id);
      if (proj) proj.status = nextMap[proj.status] || 'planned';
    });
    return;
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
    return;
  }

  if (action === 'cycle-lab-status') {
    const nextLab = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
    store.mutate((s) => {
      const lab = (s.microLabs || []).find((l) => l.id === act.dataset.id);
      if (lab) lab.status = nextLab[lab.status] || 'todo';
    });
    return;
  }

  if (action === 'copy-cv') {
    const lang = act.dataset.lang === 'de' ? 'deBullet' : 'enBullet';
    const bullets = (store.state.cvEvidence || []).map((c) => {
      const val = c.metricValue?.trim() || `[${c.metricLabel}]`;
      return `- ${c[lang].replace('{metric}', val)}`;
    });
    const text = bullets.join('\n');
    navigator.clipboard
      ?.writeText(text)
      .then(() => toast(`Copied ${lang === 'deBullet' ? 'German (DE)' : 'English (EN)'} CV bullets`))
      .catch(() => openModal('CV bullets', `<textarea class="textarea" rows="8" readonly>${esc(text)}</textarea>`, act));
    return;
  }

  if (action === 'toggle-phase') {
    const pid = act.dataset.phase;
    if (ui.openPhases.has(pid)) ui.openPhases.delete(pid);
    else ui.openPhases.add(pid);
    render();
    return;
  }

  if (action === 'cycle-core-status') {
    store.mutate((s) => {
      const p = s.phases.find((x) => x.id === act.dataset.phase);
      const w = p?.weeks.find((x) => x.week === Number(act.dataset.week));
      const t = w?.topics.find((x) => x.id === act.dataset.topic);
      if (!t) return;
      t.status = NEXT_STATUS[t.status] || 'todo';
      t.completedDate = t.status === 'done' ? new Date().toISOString().slice(0, 10) : '';
      if (t.status === 'done' && t.confidence < 2) t.confidence = 3;
    });
    return;
  }

  if (action === 'set-current-core') {
    store.mutate((s) => {
      for (const p of s.phases) {
        for (const w of p.weeks) {
          for (const t of w.topics) {
            t.isCurrent = p.id === act.dataset.phase && w.week === Number(act.dataset.week) && t.id === act.dataset.topic;
          }
        }
      }
    });
    toast('Updated active core topic');
    return;
  }

  if (action === 'edit-topic-note') {
    showTopicNoteModal(act.dataset.phase, act.dataset.week, act.dataset.topic, act);
    return;
  }

  if (action === 'open-add-wp') {
    showAddWeakPointModal(act);
    return;
  }

  if (action === 'review-wp') {
    ui.reviewWpId = act.dataset.id;
    ui.flashcardRevealed = false;
    ui.wpAnswer = '';
    ui.wpAiLoading = false;
    ui.wpAiGrade = null;
    ui.wpAiSimpler = null;
    setView('weakpoints');
    return;
  }

  if (action === 'reveal-flashcard') {
    const box = document.getElementById('wpAnswerInput');
    if (box) ui.wpAnswer = box.value;
    ui.flashcardRevealed = true;
    render();
    return;
  }

  if (action === 'wp-ai-grade') {
    const wp = store.state.weakPoints.find((w) => w.id === act.dataset.id);
    const box = document.getElementById('wpAnswerInput');
    if (box) ui.wpAnswer = box.value;
    const answerText = (ui.wpAnswer || '').trim();
    if (!wp) return;
    if (!answerText) {
      toast('Type a short answer first, or click Reveal rule.', { isError: true });
      document.getElementById('wpAnswerInput')?.focus();
      return;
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
      .catch((err) => toast(err.message || 'Gemini grading failed', { isError: true }))
      .finally(() => {
        ui.wpAiLoading = false;
        render();
      });
    return;
  }

  if (action === 'wp-ai-explain') {
    const wp = store.state.weakPoints.find((w) => w.id === act.dataset.id);
    if (!wp) return;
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
    return;
  }

  if (action === 'aws-lecture-quiz') {
    if (ui.quizGenerating) return;
    const topic = act.dataset.topic || store.state.awsTrack?.lastCompletedLecture?.title || store.state.awsTrack?.nextLecture || 'AWS SAA-C03';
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
    return;
  }

  if (action === 'dismiss-aws-quiz') {
    store.mutate((s) => {
      if (s.awsTrack?.lastCompletedLecture) {
        s.awsTrack.lastCompletedLecture.quizDone = true;
      }
    });
    return;
  }

  if (action === 'ai-generate-quiz') {
    if (ui.quizGenerating) return;
    ui.quizGenerating = true;
    render();
    store
      .generateAiQuiz(ui.quizTrack || 'all')
      .then((res) => {
        const addedIds = (res.questions || []).map((q) => q.id);
        ui.quizOrder = [...addedIds, ...(ui.quizOrder || []).filter((id) => !addedIds.includes(id))];
        ui.quizIndex = 0;
        ui.quizSelected = null;
        toast(`Added ${res.added} fresh Gemini questions! (${res.totalQuizzes} total)`);
      })
      .catch((err) => toast(err.message || 'Could not generate quiz questions', { isError: true }))
      .finally(() => {
        ui.quizGenerating = false;
        render();
      });
    return;
  }

  if (action === 'ai-review-lab') {
    const lab = (store.state.microLabs || []).find((l) => l.id === act.dataset.id);
    if (!lab) return;
    openModal(
      `Gemini Code Review — ${lab.title}`,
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
    return;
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
    return;
  }

  if (action === 'close-study-room') {
    stopStudyLoadingTicker();
    ui.studyRoom = null;
    store.saveStudyRoomState({ activeRoomKey: null });
    render();
    return;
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
      copyToClipboard(code).then(() =>
        toast(`Copied ${which === 'before' ? 'Before' : which === 'usage' ? 'Usage' : 'After'} code`)
      );
    }
    return;
  }

  if (action === 'study-regenerate') {
    if (!ui.studyRoom) return;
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
    return;
  }

  if (action === 'study-quiz-answer') {
    const room = ui.studyRoom;
    if (!room?.lesson) return;
    const qIdx = Number(act.dataset.qidx);
    const optIdx = Number(act.dataset.opt);
    const q = room.lesson.quiz?.[qIdx];
    if (!q || room.quizAnswers[qIdx] !== undefined) return;
    room.quizAnswers[qIdx] = optIdx;
    if (room.lessonKey) {
      store.saveStudyRoomState({ lessonKey: room.lessonKey, quizAnswers: room.quizAnswers });
    }
    const isRight = optIdx === q.correctIndex;
    if (!isRight) {
      const tomorrow = addDaysIso(1);
      store.mutate((s) => {
        const exists = s.weakPoints.some((w) => w.topic.toLowerCase() === `${room.topic}: ${q.rule}`.toLowerCase().slice(0, 80));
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
    return;
  }

  if (action === 'study-ask') {
    const room = ui.studyRoom;
    if (!room || room.chatLoading) return;
    const input = document.getElementById('studyChatInput');
    const message = (input?.value || '').trim();
    if (!message) {
      toast('Type a question first.', { isError: true });
      input?.focus();
      return;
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
    return;
  }

  if (action === 'study-finish-save') {
    const room = ui.studyRoom;
    if (!room?.lesson) return;
    const hoursEl = document.getElementById('studyRoomHours');
    const hours = Number(hoursEl?.value || room.hours || 1);
    const today = store.getMetrics().today;
    let addedVocab = 0;

    store.mutate((s) => {
      // 1. Mark linked Core topic done and move isCurrent forward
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

      // 2. Mark linked AI item done if from AI Build Gap
      if (room.aiSection && room.aiItemId) {
        const sec = s.aiTrack.sections.find((x) => x.number === room.aiSection);
        const item = sec?.items.find((x) => x.id === room.aiItemId);
        if (item && item.status === 'todo') {
          item.status = 'built_gap';
        }
      }

      // 3. Add lesson's key technical vocabulary terms (deduplicated)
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

      // 4. Log study session
      s.studySessions = s.studySessions || [];
      s.studySessions.push({
        id: `ss-room-${Date.now()}`,
        date: today,
        track: room.track || 'Core Roadmap',
        hours: Number.isFinite(hours) && hours > 0 ? hours : 1,
        topic: room.lesson.title || room.topic,
        notes: 'Completed interactive Gemini Study Room session inside Learning OS.',
      });
    });

    ui.studyRoom = null;
    store.saveStudyRoomState({ activeRoomKey: null });
    toast(`Saved session (${hours}h)${addedVocab ? ` + ${addedVocab} new vocab cards` : ''}!`);
    store.syncObsidian().catch(() => {});
    return;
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
    return;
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
    store.mutate((s) => {
      const wp = s.weakPoints.find((x) => x.id === act.dataset.id);
      if (!wp) return;
      wp.confidence = cfg.conf;
      wp.nextReview = addDaysIso(cfg.days);
      wp.reviewCount = (wp.reviewCount || 0) + 1;
      wp.history = [...(wp.history || []), { date: new Date().toISOString().slice(0, 10), grade }];
    });
    ui.flashcardRevealed = false;
    ui.reviewWpId = null;
    ui.wpAnswer = '';
    ui.wpAiLoading = false;
    ui.wpAiGrade = null;
    ui.wpAiSimpler = null;
    toast(cfg.label);
    return;
  }

  if (action === 'delete-wp') {
    const idx = store.state.weakPoints.findIndex((x) => x.id === act.dataset.id);
    if (idx === -1) return;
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
    return;
  }

  if (action === 'cycle-ai-status') {
    store.mutate((s) => {
      const sec = s.aiTrack.sections.find((x) => x.number === Number(act.dataset.section));
      const it = sec?.items.find((x) => x.id === act.dataset.item);
      if (it) it.status = NEXT_STATUS[it.status] || 'todo';
    });
    return;
  }

  if (action === 'graduate-ai-gap') {
    store.mutate((s) => {
      const sec = s.aiTrack.sections.find((x) => x.number === Number(act.dataset.section));
      const it = sec?.items.find((x) => x.id === act.dataset.item);
      if (it) it.status = 'done';
    });
    toast('Marked AI concept as learned');
    return;
  }

  if (action === 'toggle-qa') {
    const idx = Number(act.dataset.idx);
    if (ui.openQa.has(idx)) ui.openQa.delete(idx);
    else ui.openQa.add(idx);
    render();
    return;
  }

  if (action === 'cycle-aws-stage') {
    const nextAws = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
    store.mutate((s) => {
      const st = s.awsTrack.stages.find((x) => x.stage === Number(act.dataset.stage));
      if (st) st.status = nextAws[st.status] || 'todo';
    });
    return;
  }

  if (action === 'aws-plus-one') {
    store.mutate((s) => {
      const next = Math.min(s.awsTrack.totalLectures, Number(s.awsTrack.currentLecture || 0) + 1);
      s.awsTrack.currentLecture = next;
      s.awsTrack.percent = Math.round((next / s.awsTrack.totalLectures) * 100);
    });
    toast(`AWS SAA updated to lecture ${store.state.awsTrack.currentLecture}`);
    return;
  }

  if (action === 'timer-select-stage') {
    stopTimer();
    ui.timerStage = Number(act.dataset.idx);
    ui.timerSeconds = TIMER_STAGES[ui.timerStage].minutes * 60;
    render();
    return;
  }

  if (action === 'timer-toggle') {
    toggleTimer();
    return;
  }

  if (action === 'timer-reset') {
    stopTimer();
    ui.timerSeconds = TIMER_STAGES[ui.timerStage].minutes * 60;
    render();
    return;
  }

  if (action === 'open-vocab-flashcards') {
    ui.vocabView = 'cards';
    ui.vocabPracticeAll = false;
    ui.vocabCardRevealed = false;
    setView('study');
    setTimeout(() => {
      document.getElementById('vocabSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return;
  }

  if (action === 'vocab-mode') {
    ui.vocabView = act.dataset.mode || 'cards';
    ui.vocabCardRevealed = false;
    render();
    return;
  }

  if (action === 'vocab-ai-grade') {
    const idx = Number(act.dataset.idx);
    const card = store.state.vocabulary?.[idx];
    const box = document.getElementById('vocabAnswerInput');
    if (box) ui.vocabCardAnswer = box.value;
    const answerText = (ui.vocabCardAnswer || '').trim();
    if (!card) return;
    if (!answerText) {
      toast('Type a short answer first, or click Show answer.', { isError: true });
      document.getElementById('vocabAnswerInput')?.focus();
      return;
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
        toast(err.message || 'Gemini CLI grading failed', { isError: true });
      })
      .finally(() => {
        ui.vocabAiLoading = false;
        render();
      });
    return;
  }

  if (action === 'vocab-reveal') {
    const box = document.getElementById('vocabAnswerInput');
    if (box) ui.vocabCardAnswer = box.value;
    ui.vocabCardRevealed = true;
    render();
    return;
  }

  if (action === 'vocab-skip') {
    ui.vocabCardPos += 1;
    ui.vocabCardRevealed = false;
    ui.vocabCardAnswer = '';
    ui.vocabAiLoading = false;
    ui.vocabAiResult = null;
    render();
    return;
  }

  if (action === 'vocab-practice-all') {
    ui.vocabPracticeAll = true;
    ui.vocabCardPos = 0;
    ui.vocabCardRevealed = false;
    ui.vocabCardAnswer = '';
    ui.vocabAiLoading = false;
    ui.vocabAiResult = null;
    render();
    return;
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
    return;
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
    return;
  }

  if (action === 'open-log-session') {
    showLogSessionModal(act);
    return;
  }

  if (action === 'open-add-vocab') {
    showAddVocabModal(act);
    return;
  }

  if (action === 'open-weekly-review') {
    showWeeklyReviewModal(act);
    return;
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  const action = t.dataset?.action;
  if (!action) return;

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
  } else if (action === 'toggle-cap-dod') {
    store.mutate((s) => {
      const item = s.portfolio.capstoneDod.find((x) => x.id === t.dataset.id);
      if (item) item.done = t.checked;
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
});

document.addEventListener('submit', (e) => {
  const form = e.target;
  if (!form.id) return;
  e.preventDefault();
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
    store.mutate((s) => {
      s.vocabulary.unshift({
        id: `v-${Date.now()}`,
        learnedDate: new Date().toISOString().slice(0, 10),
        category: String(fd.get('category')).trim(),
        term: String(fd.get('term')).trim(),
        meaning: String(fd.get('meaning')).trim(),
        analogy: String(fd.get('analogy')).trim(),
        phrase: String(fd.get('phrase')).trim(),
      });
    });
    closeModal();
    toast('Vocabulary term added');
  } else if (form.id === 'formWeeklyReview') {
    store.mutate((s) => {
      s.weeklyReviews.push({
        id: `wr-${Date.now()}`,
        weekOf: fd.get('weekOf'),
        hoursLogged: Number(fd.get('hoursLogged')),
        wins: String(fd.get('wins')).trim(),
        topWeakPoints: String(fd.get('topWeakPoints')).trim(),
        mondayNextAction: String(fd.get('mondayNextAction')).trim(),
      });
    });
    closeModal();
    toast('Weekly review saved');
  }
});

/* ===========================
   TOPBAR & KEYBOARD SHORTCUTS
   =========================== */
document.getElementById('sidebarToggle').addEventListener('click', () => {
  if (window.innerWidth <= 820) {
    el.shell.classList.toggle('mobile-open');
  } else {
    el.shell.classList.toggle('sidebar-collapsed');
  }
});

document.getElementById('sidebarBackdrop').addEventListener('click', () => {
  el.shell.classList.remove('mobile-open');
});

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('btnQuickLog').addEventListener('click', (e) => showLogSessionModal(e.currentTarget));

document.getElementById('btnPushGithub')?.addEventListener('click', (e) => {
  withBtnSpinner(e.currentTarget, '', async () => {
    try {
      const res = await store.pushGithub();
      toast(res.message || 'Synced with GitHub');
    } catch (err) {
      toast(err.message || 'GitHub push failed', { isError: true });
    }
  });
});

document.getElementById('btnSyncObsidian').addEventListener('click', (e) => {
  withBtnSpinner(e.currentTarget, '', async () => {
    try {
      const res = await store.syncObsidian();
      toast(`Synced ${res.syncedCount} weak points to Obsidian & ${res.exportedFile}`);
    } catch (err) {
      toast(err.message, { isError: true });
    }
  });
});

document.getElementById('btnBackupJson')?.addEventListener('click', () => {
  if (!store.state) return;
  const blob = new Blob([JSON.stringify(store.state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `learning-state-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Downloaded JSON backup');
});

document.getElementById('inputRestoreJson')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed.phases || !parsed.weakPoints) throw new Error('Invalid learning-state JSON');
    store.replaceState(parsed);
    toast('Restored state from backup');
  } catch (err) {
    toast(err.message || 'Invalid JSON file', { isError: true });
  }
  e.target.value = '';
});

document.getElementById('btnThemeToggle').addEventListener('click', () => {
  const isLight = document.body.classList.toggle('theme-light');
  try {
    localStorage.setItem('oussama_dashboard_theme', isLight ? 'light' : 'dark');
  } catch {
    // Sandboxed sidecar iframe
  }
});

el.search.addEventListener('input', (e) => {
  ui.search = e.target.value;
  render();
});

document.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    if (e.key === 'Escape') {
      document.activeElement.blur();
      closeModal();
    }
    return;
  }
  if (e.key === '/') {
    e.preventDefault();
    el.search.focus();
  } else if (e.key === 'Escape') {
    closeModal();
  } else if (e.key >= '1' && e.key <= '5') {
    setView(VALID_VIEWS[Number(e.key) - 1]);
  }
});

/* ===========================
   BOOTSTRAP
   =========================== */
try {
  if (localStorage.getItem('oussama_dashboard_theme') === 'light') {
    document.body.classList.add('theme-light');
  }
} catch {
  // Sandboxed sidecar iframe
}

store.onStatusChange((status, label) => {
  el.saveStatus.className = `save-pill ${status}`;
  el.saveStatusText.textContent = label;
  el.offlineBanner.classList.toggle('hidden', status !== 'offline');
});

store.subscribe(render);

const params = new URLSearchParams(window.location.search);
const urlView = params.get('view') || window.location.hash.replace('#', '');
const urlSub = params.get('sub');
if (VALID_VIEWS.includes(urlView)) ui.view = urlView;
if (urlSub && ['core', 'ai', 'cloud'].includes(urlSub)) ui.roadmapSub = urlSub;

async function refreshLabFiles() {
  ui.labFiles = await store.fetchLabFiles();
  if (ui.view === 'study') render();
}

store.init().then(async () => {
  const savedRoom = await store.fetchStudyRoom();
  if (savedRoom?.activeRoom?.lesson) {
    const r = savedRoom.activeRoom;
    ui.studyRoom = {
      lessonKey: r.lessonKey || '',
      topic: r.topic || '',
      track: r.track || 'Core Roadmap',
      context: r.context || '',
      mode: r.mode || 'lesson',
      phaseId: r.phaseId || '',
      weekNum: r.weekNum || null,
      topicId: r.topicId || '',
      aiSection: r.aiSection || null,
      aiItemId: r.aiItemId || '',
      labId: r.labId || '',
      hours: r.hours || 1,
      model: r.model || 'flash',
      cached: true,
      loading: false,
      error: '',
      lesson: r.lesson,
      quizAnswers: r.quizAnswers || {},
      chat: r.chat || [],
      chatLoading: false,
    };
    render();
  } else {
    setView(ui.view, ui.roadmapSub);
  }
  refreshLabFiles();
});

// Auto-refresh state & lab files when returning from Antigravity chat to this browser tab
window.addEventListener('focus', () => {
  store.reloadFromServer().then((updated) => {
    if (updated) toast('Refreshed latest updates from repo');
  });
  refreshLabFiles();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    store.reloadFromServer();
  }
});

// Lightweight background poll while visible (supports 2-monitor auto-sync from Firefox extension)
setInterval(() => {
  if (document.visibilityState !== 'visible') return;
  if (!el.modalOverlay.classList.contains('hidden')) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  store.reloadFromServer();
}, 12000);

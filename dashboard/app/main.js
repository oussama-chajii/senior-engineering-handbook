import { LearningStore } from './core/store.js';
import { safeStorageGet, safeStorageSet } from './core/utils.js';
import { createUiHelpers } from './core/ui-helpers.js';
import { renderOverview } from './views/overview.js';
import { renderRoadmap } from './views/roadmap.js';
import { renderWeakPoints } from './views/weak-points.js';
import { renderPortfolioView } from './views/portfolio.js';
import { renderStudyView } from './views/study.js';
import { renderStudyRoom } from './views/study-room.js';
import { renderUsageView } from './views/usage.js';
import { createModals } from './modals.js';
import { createAiActions } from './actions/ai-actions.js';
import { createTrackerActions } from './actions/tracker-actions.js';

const store = new LearningStore();
const VALID_VIEWS = ['overview', 'roadmap', 'weakpoints', 'portfolio', 'study', 'usage'];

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
  vocabView: 'cards', // cards | table
  vocabCategory: 'all',
  vocabCardPos: 0,
  vocabCardRevealed: false,
  vocabCardAnswer: '',
  vocabAiLoading: false,
  vocabAiResult: null,
  vocabPracticeAll: false,
  aiModel: 'auto',
  aiProvider: 'agy',
  aiUsage: null,
  aiUsageLoading: false,
  studyRoom: null,
  a2uiState: {},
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
    case 'usage':
      el.main.innerHTML = renderUsageView(store, ui);
      break;
    default:
      el.main.innerHTML = renderOverview(store);
  }
}

const helpers = createUiHelpers({ ui, el, render });
const { toast, openModal, closeModal, withBtnSpinner, startStudyLoadingTicker, stopStudyLoadingTicker } = helpers;

function syncUrl() {
  const params = new URLSearchParams();
  params.set('view', ui.view);
  if (ui.view === 'roadmap' && ui.roadmapSub !== 'core') {
    params.set('sub', ui.roadmapSub);
  }
  window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
}

function setView(viewName, sub = null) {
  if (!VALID_VIEWS.includes(viewName)) viewName = 'overview';
  if (ui.studyRoom) {
    stopStudyLoadingTicker();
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
  if (viewName === 'usage') {
    refreshAiUsage({ forceQuota: false });
  }
}

async function refreshAiUsage({ forceQuota = false } = {}) {
  if (ui.aiUsageLoading) return;
  ui.aiUsageLoading = true;
  if (ui.view === 'usage') render();
  try {
    ui.aiUsage = await store.fetchAiUsage({ forceQuota });
    if (ui.aiUsage?.settings?.provider) {
      ui.aiProvider = ui.aiUsage.settings.provider;
    }
    if (forceQuota) toast('Updated Antigravity subscription quota');
  } catch (err) {
    toast(err.message || 'Could not load AI usage', { isError: true });
  } finally {
    ui.aiUsageLoading = false;
    if (ui.view === 'usage') render();
  }
}

const modals = createModals({ store, openModal });
const aiActions = createAiActions({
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
});
const trackerActions = createTrackerActions({
  store,
  ui,
  render,
  toast,
  openModal,
  closeModal,
  withBtnSpinner,
  setView,
  modals,
});

/* ===========================
   DELEGATED EVENTS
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

  if (aiActions.handleAiClick(action, act)) return;
  trackerActions.handleTrackerClick(action, act);
});

document.addEventListener('change', (e) => {
  const action = e.target?.dataset?.action;
  if (action) trackerActions.handleFieldChange(action, e.target);
});

document.addEventListener('submit', (e) => {
  const form = e.target;
  if (!form.id) return;
  e.preventDefault();
  trackerActions.handleFormSubmit(form);
});

/* ===========================
   TOPBAR & KEYBOARD SHORTCUTS
   =========================== */
document.getElementById('sidebarToggle').addEventListener('click', () => {
  if (window.innerWidth <= 820) el.shell.classList.toggle('mobile-open');
  else el.shell.classList.toggle('sidebar-collapsed');
});

document.getElementById('sidebarBackdrop').addEventListener('click', () => {
  el.shell.classList.remove('mobile-open');
});

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('btnQuickLog').addEventListener('click', (e) => modals.showLogSessionModal(e.currentTarget));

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

document.getElementById('btnThemeToggle').addEventListener('click', () => {
  const isLight = document.body.classList.toggle('theme-light');
  safeStorageSet('oussama_dashboard_theme', isLight ? 'light' : 'dark');
});

let searchDebounceTimer = null;
el.search.addEventListener('input', (e) => {
  const val = e.target.value;
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    ui.search = val;
    render();
  }, 120);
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
  } else if (e.key >= '1' && e.key <= '6') {
    setView(VALID_VIEWS[Number(e.key) - 1]);
  }
});

/* ===========================
   BOOTSTRAP & BACKGROUND SYNC
   =========================== */
if (safeStorageGet('oussama_dashboard_theme') === 'light') {
  document.body.classList.add('theme-light');
}

store.onStatusChange((status, label) => {
  el.saveStatus.className = `save-pill ${status}`;
  el.saveStatusText.textContent = label;
  el.offlineBanner.classList.toggle('hidden', status !== 'offline');
});

store.subscribe(render);

const urlParams = new URLSearchParams(window.location.search);
const urlView = urlParams.get('view') || window.location.hash.replace('#', '');
const urlSub = urlParams.get('sub');
if (VALID_VIEWS.includes(urlView)) ui.view = urlView;
if (urlSub && ['core', 'ai', 'cloud'].includes(urlSub)) ui.roadmapSub = urlSub;

async function refreshLabFiles() {
  ui.labFiles = await store.fetchLabFiles();
  if (ui.view === 'study') render();
}

store.init().then(async () => {
  // Load active AI CLI provider immediately (fast 0-quota local read) so all labels match Claude/Gemini
  store
    .fetchAiUsage({ includeQuota: false })
    .then((u) => {
      if (u?.settings?.provider && u.settings.provider !== ui.aiProvider) {
        ui.aiProvider = u.settings.provider;
        render();
      }
    })
    .catch(() => {});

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
      activeTab: 'lesson',
      lessonSlide: 0,
      lessonShowAll: false,
      quizSlide: 0,
      collapsedIds: {},
    };
    render();
  } else {
    setView(ui.view, ui.roadmapSub);
  }
  refreshLabFiles();
});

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

setInterval(() => {
  if (document.visibilityState !== 'visible') return;
  if (!el.modalOverlay.classList.contains('hidden')) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  store.reloadFromServer();
}, 12000);

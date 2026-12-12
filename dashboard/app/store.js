const STORAGE_KEY = 'oussama_learning_state_v1';

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed / SafeContentFrame iframes disallow localStorage; repo-backed API persists state.
  }
}

function apiFetch(url, options) {
  if (typeof window !== 'undefined' && window.sidecar && typeof window.sidecar.fetch === 'function') {
    return window.sidecar.fetch(url, options);
  }
  return fetch(url, options);
}

function toLocalIso(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export class LearningStore {
  constructor() {
    this.state = null;
    this.repoBacked = false;
    this.saveTimer = null;
    this.listeners = new Set();
    this.statusListeners = new Set();
    this.saveState = 'loading'; // loading | saved | saving | offline | error
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onStatusChange(fn) {
    this.statusListeners.add(fn);
    return () => this.statusListeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) fn(this.state);
  }

  setSaveStatus(status, label) {
    this.saveState = status;
    for (const fn of this.statusListeners) fn(status, label);
  }

  async init() {
    try {
      const healthRes = await apiFetch('/api/health', { cache: 'no-store' });
      if (healthRes.ok) {
        const res = await apiFetch('/api/state', { cache: 'no-store' });
        if (res.ok) {
          this.state = await res.json();
          this.repoBacked = true;
          safeStorageSet(STORAGE_KEY, JSON.stringify(this.state));
          this.setSaveStatus('saved', 'Saved to repo');
          this.notify();
          return;
        }
      }
    } catch {
      // Fallback below
    }

    // Fallback: try localStorage or relative JSON file
    this.repoBacked = false;
    const cached = safeStorageGet(STORAGE_KEY);
    if (cached) {
      this.state = JSON.parse(cached);
    } else {
      const res = await fetch('./data/learning-state.json');
      this.state = await res.json();
    }
    this.setSaveStatus('offline', 'Offline (localStorage)');
    this.notify();
  }

  mutate(updater) {
    updater(this.state);
    this.state.meta.lastUpdated = new Date().toISOString();
    safeStorageSet(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
    this.scheduleSave();
  }

  scheduleSave() {
    if (!this.repoBacked) {
      this.setSaveStatus('offline', 'Saved locally');
      return;
    }
    this.setSaveStatus('saving', 'Saving...');
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.persistNow(), 350);
  }

  async persistNow() {
    if (!this.repoBacked) return true;
    try {
      const res = await apiFetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.state),
      });
      if (!res.ok) throw new Error('Save failed');
      this.setSaveStatus('saved', 'Saved to repo');
      return true;
    } catch {
      this.setSaveStatus('error', 'Save failed (cached locally)');
      return false;
    }
  }

  async exportMarkdown() {
    if (!this.repoBacked) {
      throw new Error('Start ./dashboard/start.sh to export tracker/WEAK_POINTS.md.');
    }
    await this.persistNow();
    const res = await apiFetch('/api/export-markdown', { method: 'POST' });
    if (!res.ok) throw new Error('Export failed');
    return res.json();
  }

  async syncObsidian() {
    if (!this.repoBacked) {
      throw new Error('Start ./dashboard/start.sh to sync Obsidian and Markdown.');
    }
    await this.persistNow();
    const res = await apiFetch('/api/sync-obsidian', { method: 'POST' });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Obsidian sync failed');
    return payload;
  }

  async pushGithub() {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to push progress to GitHub.');
    }
    await this.persistNow();
    const res = await apiFetch('/api/git-sync', { method: 'POST' });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'GitHub push failed');
    return payload;
  }

  async fetchLabFiles() {
    if (!this.repoBacked) return {};
    try {
      const res = await apiFetch('/api/lab-files', { cache: 'no-store' });
      if (!res.ok) return {};
      const data = await res.json();
      return data.files || {};
    } catch {
      return {};
    }
  }

  async fetchGithubCi() {
    if (!this.repoBacked) {
      throw new Error('Start ./dashboard/start.sh to check live GitHub CI.');
    }
    const res = await apiFetch('/api/github-ci', { cache: 'no-store' });
    if (!res.ok) throw new Error('Could not check GitHub CI status.');
    return res.json();
  }

  async reloadFromServer() {
    if (!this.repoBacked || this.saveState === 'saving') return false;
    try {
      const res = await apiFetch('/api/state', { cache: 'no-store' });
      if (!res.ok) return false;
      const fresh = await res.json();
      if (fresh?.meta?.lastUpdated && fresh.meta.lastUpdated !== this.state?.meta?.lastUpdated) {
        this.state = fresh;
        safeStorageSet(STORAGE_KEY, JSON.stringify(this.state));
        this.notify();
        return true;
      }
    } catch {
      // Ignore silent background refresh errors
    }
    return false;
  }

  replaceState(newState) {
    this.state = newState;
    safeStorageSet(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
    this.scheduleSave();
  }

  // Computed metrics
  getMetrics() {
    const s = this.state;
    const now = new Date();
    const today = toLocalIso(now);

    let coreTotal = 0;
    let coreDone = 0;
    let coreGap = 0;
    let currentCoreTopic = null;

    const phaseStats = s.phases.map((p) => {
      let total = 0;
      let done = 0;
      let gap = 0;
      for (const w of p.weeks) {
        for (const t of w.topics) {
          total++;
          if (t.status === 'done') done++;
          if (t.status === 'built_gap') gap++;
          if (t.isCurrent) currentCoreTopic = { phase: p, week: w, topic: t };
        }
      }
      if (!p.optional) {
        coreTotal += total;
        coreDone += done;
        coreGap += gap;
      }
      return {
        id: p.id,
        number: p.number,
        title: p.title,
        weeksLabel: p.weeksLabel,
        optional: p.optional,
        total,
        done,
        gap,
        percent: total ? Math.round((done / total) * 100) : 0,
      };
    });

    let aiTotal = 0;
    let aiDone = 0;
    let aiGap = 0;
    const aiBuildGaps = [];
    for (const sec of s.aiTrack.sections) {
      for (const item of sec.items) {
        aiTotal++;
        if (item.status === 'done') aiDone++;
        if (item.status === 'built_gap') {
          aiGap++;
          aiBuildGaps.push({ section: sec, item });
        }
      }
    }

    const beDone = s.dynamicsPhase9.backendPrereqs.filter((x) => x.done).length;
    const beTotal = s.dynamicsPhase9.backendPrereqs.length;
    const awsDone = s.dynamicsPhase9.awsPrereqs.filter((x) => x.done).length;
    const awsTotal = s.dynamicsPhase9.awsPrereqs.length;
    const dynDone = beDone + awsDone;
    const dynTotal = beTotal + awsTotal;

    const dueWeakPoints = s.weakPoints
      .filter((w) => w.confidence < 3 && (!w.nextReview || w.nextReview <= today))
      .sort((a, b) => (a.nextReview || '').localeCompare(b.nextReview || ''));

    // Weekly hours (current week Monday..Sunday in local timezone)
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const day = (startOfWeek.getDay() + 6) % 7; // Monday = 0
    startOfWeek.setDate(startOfWeek.getDate() - day);
    const weekStartIso = toLocalIso(startOfWeek);

    const hoursThisWeek = s.studySessions
      .filter((x) => x.date >= weekStartIso)
      .reduce((acc, x) => acc + Number(x.hours || 0), 0);

    const totalHoursLogged = s.studySessions.reduce((acc, x) => acc + Number(x.hours || 0), 0);

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayName = dayNames[now.getDay()];
    const todayMix = s.meta.mixSchedule[todayName] || { track: 'Core Roadmap', hours: 2, note: '' };

    // Track Drift Detector (days since last logged session per major track)
    const watchedTracks = s.meta.rotationOrder || ['Core Roadmap', 'AI Engineering', 'AWS SAA'];
    const todayMs = new Date(`${today}T00:00:00`).getTime();
    const trackDrift = watchedTracks.map((track) => {
      const dates = s.studySessions
        .filter((x) => x.track === track && x.date)
        .map((x) => x.date)
        .sort();
      const lastDate = dates.at(-1) || null;
      const daysAgo = lastDate
        ? Math.max(0, Math.round((todayMs - new Date(`${lastDate}T00:00:00`).getTime()) / 86400000))
        : null;
      return { track, lastDate, daysAgo, dormant: daysAgo === null || daysAgo > 10 };
    });

    // Flexible Rotation: pick the track that waited longest (null defaults to 14d if track already started)
    const rankedTracks = [...trackDrift].sort((a, b) => {
      const scoreA = a.daysAgo === null ? 14 : a.daysAgo;
      const scoreB = b.daysAgo === null ? 14 : b.daysAgo;
      return scoreB - scoreA;
    });
    const nextTrackObj = rankedTracks[0] || { track: 'Core Roadmap', daysAgo: null };
    const aiSections = s.aiTrack.sections || [];
    const currentAiSecObj =
      aiSections.find(
        (sec) => sec.number === s.aiTrack.currentSection && (sec.items || []).some((it) => it.status !== 'done')
      ) ||
      aiSections.find((sec) => (sec.items || []).some((it) => it.status !== 'done')) ||
      aiSections[aiSections.length - 1] || { number: s.aiTrack.currentSection || 1, title: 'AI Engineering' };
    const activeAiSection = {
      number: currentAiSecObj.number,
      title: String(currentAiSecObj.title || 'AI Engineering').replace(/\s*\(Current\)\s*/i, '').trim(),
    };

    const nextMap = {
      'Core Roadmap': {
        activeLabel: currentCoreTopic
          ? `Week ${currentCoreTopic.week.week}: ${currentCoreTopic.topic.title}`
          : 'Phase 1 Core Roadmap',
        navSub: 'core',
      },
      'AI Engineering': {
        activeLabel: `Section ${activeAiSection.number} — ${activeAiSection.title} (${aiGap} build gaps open)`,
        navSub: 'ai',
      },
      'AWS SAA': {
        activeLabel: `${s.awsTrack.nextLecture} (${s.awsTrack.percent}%)`,
        navSub: 'cloud',
        resumeUrl: s.awsTrack.resumeUrl || '',
      },
    };
    const metaNext = nextMap[nextTrackObj.track] || nextMap['Core Roadmap'];
    const recommendedNext = {
      track: nextTrackObj.track,
      daysAgo: nextTrackObj.daysAgo,
      reason:
        nextTrackObj.daysAgo === null
          ? 'No session logged yet'
          : nextTrackObj.daysAgo === 0
          ? 'Studied today'
          : `Last studied ${nextTrackObj.daysAgo}d ago`,
      activeLabel: metaNext.activeLabel,
      navSub: metaNext.navSub,
      resumeUrl: metaNext.resumeUrl || '',
    };

    // Weekly streak (consecutive weeks with >= 1 logged session, ending current or previous week)
    const weekSet = new Set();
    for (const ss of s.studySessions) {
      const parts = String(ss.date || '').split('-').map(Number);
      if (parts.length !== 3 || parts.some(Number.isNaN)) continue;
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      const wd = (d.getDay() + 6) % 7;
      d.setDate(d.getDate() - wd);
      weekSet.add(toLocalIso(d));
    }
    let weeklyStreak = 0;
    const cursor = new Date(startOfWeek);
    if (!weekSet.has(toLocalIso(cursor))) {
      cursor.setDate(cursor.getDate() - 7);
    }
    while (weekSet.has(toLocalIso(cursor))) {
      weeklyStreak++;
      cursor.setDate(cursor.getDate() - 7);
    }

    const quizHistory = s.quizHistory || [];
    const totalAnswered = quizHistory.reduce((a, r) => a + (r.total || 0), 0);
    const totalCorrect = quizHistory.reduce((a, r) => a + (r.score || 0), 0);
    const quizAccuracy = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : null;

    const microLabs = s.microLabs || [];
    const labsCompleted = microLabs.filter((l) => l.status === 'done').length;

    const cvEvidence = s.cvEvidence || [];
    const cvMeasured = cvEvidence.filter((c) => Boolean(c.metricValue && c.metricValue.trim())).length;

    return {
      today,
      todayName,
      todayMix,
      coreTotal,
      coreDone,
      coreGap,
      corePercent: coreTotal ? Math.round((coreDone / coreTotal) * 100) : 0,
      currentCoreTopic,
      phaseStats,
      aiTotal,
      aiDone,
      aiGap,
      aiPercent: aiTotal ? Math.round((aiDone / aiTotal) * 100) : 0,
      aiBuildGaps,
      activeAiSection,
      awsPercent: s.awsTrack.percent,
      beDone,
      beTotal,
      awsDone,
      awsTotal,
      dynDone,
      dynTotal,
      dynPercent: dynTotal ? Math.round((dynDone / dynTotal) * 100) : 0,
      dueWeakPoints,
      totalWeakPoints: s.weakPoints.length,
      shakyCount: s.weakPoints.filter((w) => w.confidence === 1).length,
      explainableCount: s.weakPoints.filter((w) => w.confidence === 2).length,
      solidCount: s.weakPoints.filter((w) => w.confidence >= 3).length,
      hoursThisWeek,
      totalHoursLogged,
      sessionCount: s.studySessions.length,
      trackDrift,
      dormantTracks: trackDrift.filter((t) => t.dormant),
      recommendedNext,
      weeklyStreak,
      quizAccuracy,
      quizCount: (s.quizzes || []).length,
      labsCompleted,
      labsTotal: microLabs.length,
      cvMeasured,
      cvTotal: cvEvidence.length,
    };
  }
}

export function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalIso(d);
}

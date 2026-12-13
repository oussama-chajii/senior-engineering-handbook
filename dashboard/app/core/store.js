import { safeStorageGet, safeStorageSet, apiFetch, toLocalIso, addDaysIso } from './utils.js';

const STORAGE_KEY = 'oussama_learning_state_v1';

export class LearningStore {
  constructor() {
    this.state = null;
    this.repoBacked = false;
    this.saveTimer = null;
    this.listeners = new Set();
    this.statusListeners = new Set();
    this.saveState = 'loading'; // loading | saved | saving | offline | error
    this._stateRev = 0;
    this._metricsCache = null;
    this._metricsCacheKey = '';
    this._stateEtag = null;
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
          this._stateEtag = res.headers?.get?.('etag') || null;
          this.state = await res.json();
          this._stateRev++;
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
    this._stateRev++;
    this._stateEtag = null;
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

  async exportWeeklyReview(summary) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to save weekly review to Obsidian.');
    }
    await this.persistNow();
    const res = await apiFetch('/api/export-weekly-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(summary || {}),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Weekly review export failed');
    return payload;
  }

  async gradeFlashcardWithAi(cardPayload) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to check answers with Gemini CLI.');
    }
    const res = await apiFetch('/api/ai-grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cardPayload),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Gemini grading failed');
    return payload.result;
  }

  async generateAiQuiz(options = 'all') {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to generate quiz questions with Gemini CLI.');
    }
    await this.persistNow();
    const payloadBody = typeof options === 'string' ? { track: options } : options;
    const res = await apiFetch('/api/ai-quiz-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadBody),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Quiz generation failed');
    await this.reloadFromServer();
    return payload;
  }

  async reviewLabWithAi(labId) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to review code with Gemini CLI.');
    }
    const res = await apiFetch('/api/ai-review-lab', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ labId }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Code review failed');
    return payload;
  }

  async explainTopicWithAi({ mode = 'cheatsheet', topic, track = '', context = '' }) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to use Gemini CLI explanations.');
    }
    const res = await apiFetch('/api/ai-explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, topic, track, context }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Gemini explanation failed');
    return payload.result;
  }

  async fetchStudyRoom() {
    if (!this.repoBacked) return null;
    try {
      const res = await apiFetch('/api/study-room', { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async saveStudyRoomState(patch) {
    if (!this.repoBacked) return;
    try {
      await apiFetch('/api/study-room', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
    } catch {
      // Non-fatal background cache save
    }
  }

  async generateAiLesson(opts) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to launch an AI Study Room.');
    }
    const res = await apiFetch('/api/ai-lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opts),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Could not generate lesson');
    return payload;
  }

  async askAiTutor({ topic, track = '', lessonSummary = '', history = [], message, lessonKey = '', model = 'flash' }) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to chat with Gemini Tutor.');
    }
    const res = await apiFetch('/api/ai-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, track, lessonSummary, history, message, lessonKey, model }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Tutor could not answer right now');
    return payload.answer;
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

  async fetchAiUsage({ forceQuota = false, includeQuota = true } = {}) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to view AI usage.');
    }
    const params = new URLSearchParams();
    if (!includeQuota) params.set('quota', '0');
    if (forceQuota) params.set('force', '1');
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await apiFetch(`/api/ai-usage${qs}`, { cache: 'no-store' });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Could not load AI usage.');
    return payload;
  }

  async clearAiUsage() {
    if (!this.repoBacked) return null;
    const res = await apiFetch('/api/ai-usage', { method: 'DELETE' });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Could not clear AI usage log.');
    return payload;
  }

  async setAiProvider(provider) {
    if (!this.repoBacked) {
      throw new Error('Start Learning OS server to switch AI CLI.');
    }
    const res = await apiFetch('/api/ai-provider', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Could not switch AI CLI.');
    return payload;
  }

  async reloadFromServer() {
    if (!this.repoBacked || this.saveState === 'saving') return false;
    try {
      const headers = this._stateEtag ? { 'If-None-Match': this._stateEtag } : undefined;
      const res = await apiFetch('/api/state', { cache: 'no-store', headers });
      if (res.status === 304) return false;
      if (!res.ok) return false;
      this._stateEtag = res.headers?.get?.('etag') || null;
      const fresh = await res.json();
      if (fresh?.meta?.lastUpdated && fresh.meta.lastUpdated !== this.state?.meta?.lastUpdated) {
        this.state = fresh;
        this._stateRev++;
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
    this._stateRev++;
    this._stateEtag = null;
    safeStorageSet(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
    this.scheduleSave();
  }

  // Computed metrics (memoized per state revision + day)
  getMetrics() {
    const s = this.state;
    const now = new Date();
    const today = toLocalIso(now);
    const cacheKey = `${this._stateRev}:${today}`;
    if (this._metricsCache && this._metricsCacheKey === cacheKey) {
      return this._metricsCache;
    }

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

    // Last week window (Monday..Sunday of previous week)
    const startOfLastWeek = new Date(startOfWeek);
    startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
    const startOfLastWeekIso = toLocalIso(startOfLastWeek);
    const startOfWeekIso = toLocalIso(startOfWeek);

    let hoursLastWeek = 0;
    let sessionsThisWeek = 0;
    let sessionsLastWeek = 0;
    for (const ss of s.studySessions) {
      if (ss.date >= startOfWeekIso && ss.date <= today) {
        sessionsThisWeek++;
      } else if (ss.date >= startOfLastWeekIso && ss.date < startOfWeekIso) {
        hoursLastWeek += Number(ss.hours || 0);
        sessionsLastWeek++;
      }
    }
    hoursLastWeek = Math.round(hoursLastWeek * 100) / 100;

    let topicsDoneThisWeek = 0;
    let testingTotal = 0;
    let testingDone = 0;
    for (const p of s.phases) {
      for (const w of p.weeks) {
        for (const t of w.topics) {
          if (t.status === 'done' && t.completedDate && t.completedDate >= startOfWeekIso) {
            topicsDoneThisWeek++;
          }
          if (w.week === 2 || /test|phpstan|php-cs|mutation|phpunit/i.test(t.title)) {
            testingTotal++;
            if (t.status === 'done') testingDone++;
          }
        }
      }
    }

    // Honest 5-axis skill radar
    const pinChecklistTotal = (s.portfolio?.pins || []).reduce((acc, p) => acc + (p.checklist?.length || 0), 0);
    const pinChecklistDone = (s.portfolio?.pins || []).reduce(
      (acc, p) => acc + (p.checklist || []).filter((c) => c.done).length,
      0
    );
    const capDodTotal = (s.portfolio?.capstoneDod || []).length;
    const capDodDone = (s.portfolio?.capstoneDod || []).filter((c) => c.done).length;
    const portfolioUnitsTotal = pinChecklistTotal + capDodTotal + cvEvidence.length + microLabs.length;
    const portfolioUnitsDone = pinChecklistDone + capDodDone + cvMeasured + labsCompleted;

    const aiHonestScore = aiTotal ? Math.round(((aiDone + aiGap * 0.45) / aiTotal) * 100) : 0;
    const backendScore = coreTotal ? Math.round(((coreDone + coreGap * 0.4) / coreTotal) * 100) : 0;
    const testingScore = testingTotal ? Math.round((testingDone / testingTotal) * 100) : 0;
    const awsScore = Math.round(
      Math.max(
        Number(s.awsTrack.percent || 0),
        awsTotal ? Math.round((awsDone / awsTotal) * 100) : 0
      )
    );
    const portfolioScore = portfolioUnitsTotal
      ? Math.round((portfolioUnitsDone / portfolioUnitsTotal) * 100)
      : 0;

    const skillRadar = [
      { label: 'Backend', value: backendScore, detail: `${coreDone}/${coreTotal} core topics` },
      { label: 'Testing', value: testingScore, detail: `${testingDone}/${testingTotal} quality topics` },
      { label: 'AI & RAG', value: aiHonestScore, detail: `${aiDone} verified · ${aiGap} build gaps (half credit)` },
      { label: 'AWS Cloud', value: awsScore, detail: `${s.awsTrack.currentLecture}/${s.awsTrack.totalLectures} lectures` },
      { label: 'Portfolio', value: portfolioScore, detail: `${portfolioUnitsDone}/${portfolioUnitsTotal} proof items` },
    ];

    const seniorReadiness = Math.round(
      skillRadar.reduce((sum, ax) => sum + ax.value, 0) / skillRadar.length
    );

    // Vocabulary spaced-repetition summary
    const vocabList = s.vocabulary || [];
    const vocabDueCount = vocabList.filter((v) => !v.nextReview || v.nextReview <= today).length;
    const vocabMasteredCount = vocabList.filter((v) => Number(v.intervalDays || 0) >= 14).length;

    // Pace & Finish-line ETA
    const phase1Remaining = Math.max(0, (phaseStats[0]?.total || 0) - (phaseStats[0]?.done || 0));
    const phase1EtaWeeks = phase1Remaining > 0 ? Math.max(1, Math.ceil(phase1Remaining / 3)) : 0;
    const awsStage3TargetLecture = 82;
    const awsStage3Remaining = Math.max(0, awsStage3TargetLecture - Number(s.awsTrack.currentLecture || 0));
    const awsStage3EtaWeeks = awsStage3Remaining > 0 ? Math.max(1, Math.ceil(awsStage3Remaining / 12)) : 0;

    const weeklyWins = {
      weekOf: startOfWeekIso,
      hoursThisWeek: Math.round(hoursThisWeek * 100) / 100,
      hoursLastWeek,
      hoursDelta: Math.round((hoursThisWeek - hoursLastWeek) * 100) / 100,
      sessionsThisWeek,
      sessionsLastWeek,
      topicsDoneThisWeek,
      awsLecturesTotal: Number(s.awsTrack.currentLecture || 0),
      vocabDueCount,
      vocabMasteredCount,
      vocabTotal: vocabList.length,
      phase1Remaining,
      phase1EtaWeeks,
      awsStage3Remaining,
      awsStage3EtaWeeks,
    };

    const result = {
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
      skillRadar,
      seniorReadiness,
      weeklyWins,
      vocabDueCount,
      vocabMasteredCount,
    };
    this._metricsCache = result;
    this._metricsCacheKey = cacheKey;
    return result;
  }
}

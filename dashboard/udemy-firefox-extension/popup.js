const API_BASE = 'http://127.0.0.1:4173';
const ext = typeof browser !== 'undefined' ? browser : chrome;

const el = {
  serverPill: document.getElementById('serverPill'),
  course: document.getElementById('course'),
  awsFields: document.getElementById('awsFields'),
  currentLecture: document.getElementById('currentLecture'),
  totalLectures: document.getElementById('totalLectures'),
  percent: document.getElementById('percent'),
  logHours: document.getElementById('logHours'),
  nextLecture: document.getElementById('nextLecture'),
  urlPreview: document.getElementById('urlPreview'),
  btnSync: document.getElementById('btnSync'),
  statusBox: document.getElementById('statusBox'),
};

let detectedUrl = '';

function showStatus(msg, isError = false) {
  el.statusBox.textContent = msg;
  el.statusBox.className = `status-box show ${isError ? 'err' : 'ok'}`;
}

function toggleCourseFields() {
  el.awsFields.style.display = el.course.value === 'aws' ? 'grid' : 'none';
}

async function checkServer() {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { cache: 'no-store' });
    if (!res.ok) throw new Error('offline');
    el.serverPill.textContent = 'Learning OS online';
    el.serverPill.className = 'pill ok';
  } catch {
    el.serverPill.textContent = 'Server offline';
    el.serverPill.className = 'pill err';
    showStatus('Start ./dashboard/start.sh first so Learning OS listens on localhost:4173.', true);
  }
}

async function detectActiveTab() {
  try {
    const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !tab.url || !tab.url.startsWith('https://www.udemy.com/')) {
      el.urlPreview.textContent = 'Not on udemy.com — you can still enter numbers manually.';
      return;
    }
    detectedUrl = tab.url;
    el.urlPreview.textContent = tab.url;

    const info = await ext.tabs.sendMessage(tab.id, { type: 'READ_UDEMY' });
    if (!info) return;

    if (info.course) el.course.value = info.course;
    toggleCourseFields();

    if (info.completed !== null) el.currentLecture.value = String(info.completed);
    if (info.total !== null) el.totalLectures.value = String(info.total);
    if (info.percent !== null) el.percent.value = String(info.percent);
    if (info.lectureTitle) el.nextLecture.value = info.lectureTitle;
  } catch {
    el.urlPreview.textContent = detectedUrl
      ? `${detectedUrl} (reload Udemy tab once to enable auto-read)`
      : 'Enter progress manually and click Sync.';
  }
}

el.course.addEventListener('change', toggleCourseFields);
el.currentLecture.addEventListener('input', () => {
  const c = Number(el.currentLecture.value);
  const t = Number(el.totalLectures.value);
  if (Number.isFinite(c) && t > 0) {
    el.percent.value = String(Math.min(100, Math.round((c / t) * 100)));
  }
});

document.getElementById('syncForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  el.btnSync.disabled = true;
  el.btnSync.textContent = 'Syncing…';

  const payload = {
    course: el.course.value,
    manual: true,
    nextLecture: el.nextLecture.value.trim(),
    resumeUrl: detectedUrl.startsWith('https://www.udemy.com/') ? detectedUrl : undefined,
    logHours: el.logHours.value ? Number(el.logHours.value) : 0,
  };

  if (el.course.value === 'aws' && el.currentLecture.value !== '') {
    payload.currentLecture = Number(el.currentLecture.value);
    payload.totalLectures = Number(el.totalLectures.value || 428);
  }
  if (el.percent.value !== '') {
    payload.percent = Number(el.percent.value);
  }

  try {
    const res = await fetch(`${API_BASE}/api/udemy-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sync failed');
    showStatus(`Synced! ${data.summary}`);
  } catch (err) {
    showStatus(err.message || 'Could not reach http://127.0.0.1:4173', true);
  } finally {
    el.btnSync.disabled = false;
    el.btnSync.textContent = 'Sync to Learning OS';
  }
});

toggleCourseFields();
checkServer();
detectActiveTab();

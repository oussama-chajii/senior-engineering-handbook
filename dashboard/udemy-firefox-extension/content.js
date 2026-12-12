// Watches your open Udemy course page and automatically syncs progress to Learning OS
// whenever you open a lecture, finish a video, tick a checkbox, or move to the next lecture.

(() => {
  const ext = typeof browser !== 'undefined' ? browser : chrome;
  let lastFingerprint = '';
  let lastUrl = window.location.href;
  let debounceTimer = null;
  let pendingDelta = 0;
  let pendingDurationMinutes = 0;
  let lastCompletedTitle = '';
  let lastUncheckedTitle = '';
  let lastUncheckedUrl = '';

  function showMiniToast(text, isError = false) {
    if (!document.body) return;
    let el = document.getElementById('learning-os-sync-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'learning-os-sync-toast';
      Object.assign(el.style, {
        position: 'fixed',
        right: '18px',
        bottom: '18px',
        zIndex: '2147483647',
        background: '#161922',
        color: '#f4f5f7',
        borderRadius: '6px',
        padding: '9px 13px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        fontSize: '12.5px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
        transition: 'opacity 180ms ease',
        pointerEvents: 'none',
      });
      document.body.appendChild(el);
    }
    el.style.border = isError
      ? '1px solid rgba(239, 68, 68, 0.45)'
      : '1px solid rgba(16, 185, 129, 0.45)';
    el.style.borderLeft = isError ? '3px solid #ef4444' : '3px solid #10b981';
    el.textContent = text;
    el.style.opacity = '1';
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => {
      el.style.opacity = '0';
    }, 3200);
  }

  function detectCourse(url) {
    if (url.includes('aws-certified-solutions-architect')) return 'aws';
    if (url.includes('laravel')) return 'laravel';
    if (url.includes('wordpress')) return 'wordpress';
    return null;
  }

  function findProgressNumbers() {
    const sources = [];
    if (document.body?.innerText) sources.push(document.body.innerText);

    const progressEls = document.querySelectorAll(
      '[data-purpose="progress-popover-text"], [aria-label*="complete"], [aria-label*="progress"]'
    );
    for (const node of progressEls) {
      if (node.textContent) sources.push(node.textContent);
      const aria = node.getAttribute('aria-label');
      if (aria) sources.push(aria);
    }

    const combined = sources.join('\n');
    let completed = null;
    let total = null;

    const ofMatch = combined.match(/(\d{1,4})\s+of\s+(\d{1,4})\s+complete/i);
    if (ofMatch) {
      completed = Number(ofMatch[1]);
      total = Number(ofMatch[2]);
    } else {
      // Only trust checkbox totals if most/all sections are expanded (avoid partial 10-item section counts)
      const boxes = document.querySelectorAll('input[type="checkbox"][data-purpose="progress-toggle-button"]');
      if (boxes.length >= 100) {
        total = boxes.length;
        completed = Array.from(boxes).filter((b) => b.checked).length;
      }
    }

    let percent = null;
    const pctMatch = combined.match(/(\d{1,3})\s*%\s*complete/i);
    if (pctMatch) {
      percent = Number(pctMatch[1]);
    } else if (completed !== null && total) {
      percent = Math.round((completed / total) * 100);
    }

    return { completed, total, percent };
  }

  function extractRowTitle(row) {
    if (!row) return '';
    const titleEl =
      row.querySelector('[data-purpose="item-title"]') ||
      row.querySelector('[class*="item-title"]');
    if (titleEl?.textContent?.trim()) {
      return titleEl.textContent.trim().replace(/\s+/g, ' ');
    }
    const lines = (row.innerText || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const numbered = lines.find((line) => /^\d+\.\s+/.test(line));
    return numbered || lines[0] || '';
  }

  function findCurriculumRow(node) {
    if (!node) return null;
    return (
      node.closest('li') ||
      node.closest('[data-purpose^="curriculum-item"]') ||
      node.closest('[class*="curriculum-item-link--curriculum-item"]') ||
      node.closest('[class*="curriculum-item"]') ||
      node
    );
  }

  function extractRowDurationMinutes(row) {
    if (!row) return 5;
    const txt = row.innerText || row.textContent || '';
    const hrMin = txt.match(/(\d+)\s*hr\s*(\d+)\s*min/i);
    if (hrMin) return Number(hrMin[1]) * 60 + Number(hrMin[2]);
    const minOnly = txt.match(/(\d+)\s*min/i);
    if (minOnly) return Math.max(1, Number(minOnly[1]));
    return 5;
  }

  function extractRowUrl(row) {
    if (!row) return '';
    const link = row.querySelector('a[href*="/learn/lecture/"], a[href*="/course/"]');
    const href = link?.getAttribute('href');
    if (!href) return '';
    try {
      const full = new URL(href, window.location.origin).href;
      return full.startsWith('https://www.udemy.com/') ? full : '';
    } catch {
      return '';
    }
  }

  function findNextLectureInfo() {
    const activeNode =
      document.querySelector('[aria-current="true"]') ||
      document.querySelector('[class*="curriculum-item-link--is-current"]') ||
      document.querySelector('[data-purpose="curriculum-item-link"][aria-current]');

    const activeRow = findCurriculumRow(activeNode);
    const activeCheckbox = activeRow?.querySelector('input[type="checkbox"]');

    // If the currently open lecture is already ticked complete, pick the next unchecked lecture in the sidebar
    if (activeCheckbox?.checked) {
      const allBoxes = Array.from(
        document.querySelectorAll(
          'input[type="checkbox"][data-purpose="progress-toggle-button"], [data-purpose^="curriculum-item"] input[type="checkbox"], [class*="curriculum-item"] input[type="checkbox"], li input[type="checkbox"]'
        )
      ).filter((box, idx, arr) => arr.indexOf(box) === idx);

      const activeIdx = allBoxes.indexOf(activeCheckbox);
      const searchList = activeIdx >= 0 ? allBoxes.slice(activeIdx + 1) : allBoxes;
      const firstUnchecked = searchList.find((b) => !b.checked) || allBoxes.find((b) => !b.checked);
      const nextRow = findCurriculumRow(firstUnchecked);
      const nextTitle = extractRowTitle(nextRow);
      if (nextTitle) {
        return { title: nextTitle, url: extractRowUrl(nextRow) || window.location.href };
      }
    }

    const activeTitle =
      extractRowTitle(activeRow) ||
      document.querySelector('[data-purpose="lecture-title"]')?.textContent?.trim() ||
      '';
    return { title: activeTitle, url: extractRowUrl(activeRow) || window.location.href };
  }

  function extractProgress(delta = 0, durationMinutes = 0, completedTitle = '', forcedNextTitle = '', forcedNextUrl = '') {
    const url = window.location.href;
    const course = detectCourse(url);
    if (!course) return null;

    const { completed, total, percent } = findProgressNumbers();
    const detected = findNextLectureInfo();
    const nextLecture = forcedNextTitle || detected.title;
    const resumeUrl = forcedNextUrl || detected.url || url;

    if (completed === null && percent === null && !nextLecture && delta === 0) return null;

    const payload = {
      course,
      auto: true,
      delta,
      durationMinutes,
      justCompleted: delta > 0,
      completedLecture: completedTitle || undefined,
      nextLecture,
      resumeUrl,
    };
    if (completed !== null) payload.currentLecture = completed;
    if (total !== null) payload.totalLectures = total;
    if (percent !== null) payload.percent = percent;
    return payload;
  }

  async function syncNow(showToastOnSync) {
    const delta = pendingDelta;
    const durationMinutes = pendingDurationMinutes;
    const completedTitle = lastCompletedTitle;
    const forcedNextTitle = lastUncheckedTitle;
    const forcedNextUrl = lastUncheckedUrl;
    pendingDelta = 0;
    pendingDurationMinutes = 0;
    lastCompletedTitle = '';
    lastUncheckedTitle = '';
    lastUncheckedUrl = '';

    const payload = extractProgress(delta, durationMinutes, completedTitle, forcedNextTitle, forcedNextUrl);
    if (!payload) return;

    const fp = JSON.stringify([
      payload.course,
      payload.currentLecture ?? null,
      payload.totalLectures ?? null,
      payload.percent ?? null,
      payload.nextLecture || '',
      payload.resumeUrl,
    ]);

    if (delta === 0 && fp === lastFingerprint) return;
    lastFingerprint = fp;

    try {
      const res = await ext.runtime.sendMessage({
        type: 'UDEMY_AUTO_SYNC',
        payload,
      });
      if (res?.ok && showToastOnSync) {
        const nextLabel = payload.nextLecture ? ` · Next: ${payload.nextLecture}` : '';
        showMiniToast(`Learning OS synced: ${res.summary}${nextLabel}`);
      }
    } catch {
      // Server offline — stay silent so video playback is never interrupted
    }
  }

  function scheduleSync(delayMs = 1200, showToast = true) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => syncNow(showToast), delayMs);
  }

  // Answer popup requests directly so popup.js doesn't need scripting permissions
  ext.runtime.onMessage.addListener((message) => {
    if (!message || message.type !== 'READ_UDEMY') return undefined;
    const { completed, total, percent } = findProgressNumbers();
    const detected = findNextLectureInfo();
    const lectureTitle =
      detected.title ||
      (document.title ? document.title.replace(/\s*\|\s*Udemy.*$/i, '').trim() : '');
    return Promise.resolve({
      url: detected.url || window.location.href,
      course: detectCourse(window.location.href),
      completed,
      total,
      percent,
      lectureTitle,
    });
  });

  // 1. Detect checkbox check/uncheck in the Udemy curriculum sidebar
  document.addEventListener(
    'change',
    (e) => {
      if (e.target?.matches?.('input[type="checkbox"]')) {
        const row = findCurriculumRow(e.target);
        const mins = extractRowDurationMinutes(row);
        if (e.target.checked) {
          pendingDelta += 1;
          pendingDurationMinutes += mins;
          lastCompletedTitle = extractRowTitle(row);
          lastUncheckedTitle = '';
          lastUncheckedUrl = '';
        } else {
          pendingDelta -= 1;
          pendingDurationMinutes -= mins;
          lastCompletedTitle = '';
          lastUncheckedTitle = extractRowTitle(row);
          lastUncheckedUrl = extractRowUrl(row);
        }
        scheduleSync(700, true);
      }
    },
    true
  );

  // 2. Detect video ending -> Udemy ticks checkbox & advances automatically
  document.addEventListener(
    'ended',
    (e) => {
      if (e.target?.tagName === 'VIDEO') {
        const activeNode =
          document.querySelector('[aria-current="true"]') ||
          document.querySelector('[class*="curriculum-item-link--is-current"]');
        const activeRow = findCurriculumRow(activeNode);
        const mins = extractRowDurationMinutes(activeRow);
        pendingDelta += 1;
        pendingDurationMinutes += mins;
        lastCompletedTitle = extractRowTitle(activeRow);
        lastUncheckedTitle = '';
        lastUncheckedUrl = '';
        scheduleSync(1800, true);
      }
    },
    true
  );

  // 3. Detect Udemy SPA route changes (Next lecture arrow, sidebar click, auto-advance)
  function checkUrlChange() {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      scheduleSync(1400, true);
    }
  }

  const observer = new MutationObserver(checkUrlChange);
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }
  setInterval(checkUrlChange, 2000);

  // 4. Sync current lecture & resume URL once Udemy finishes hydrating on page load
  setTimeout(() => syncNow(true), 2500);
})();

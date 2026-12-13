import { esc } from './utils.js';

export function createUiHelpers({ ui, el, render }) {
  let studyLoadingTimer = null;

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

  function stopStudyLoadingTicker() {
    if (studyLoadingTimer) {
      clearInterval(studyLoadingTimer);
      studyLoadingTimer = null;
    }
  }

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

  return {
    toast,
    startStudyLoadingTicker,
    stopStudyLoadingTicker,
    withBtnSpinner,
    openModal,
    closeModal,
  };
}

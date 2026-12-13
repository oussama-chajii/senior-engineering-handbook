import { esc, toLocalIso } from './core/utils.js';

export function createModals({ store, openModal }) {
  function showLogSessionModal(trigger) {
    const today = toLocalIso(new Date());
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

  return {
    showLogSessionModal,
    showAddWeakPointModal,
    showTopicNoteModal,
    showAddVocabModal,
  };
}

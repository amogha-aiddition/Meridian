// Step 9 — Submit & Defend
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { VIVA_QUESTIONS } from '../data/questions.js';
import { escapeHtml } from '../ui.js';

const CHECKLIST_ITEMS = [
  { key: 'title', label: 'Research title (final form)', link: '#/workshop/0' },
  { key: 'purpose', label: 'Purpose statement', link: '#/workshop/0' },
  { key: 'question', label: 'Research question (single, focused)', link: '#/workshop/1' },
  { key: 'sources', label: 'Six or more substantive sources', link: '#/workshop/2' },
  { key: 'framework', label: 'Conceptual framework diagram', link: '#/workshop/4' },
  { key: 'strategy', label: 'Research strategy and justification', link: '#/workshop/4' },
  { key: 'harvard', label: 'Harvard referencing throughout', link: '#/portfolio' },
  { key: 'zotero', label: 'Zotero screenshot uploaded to portfolio', link: '#/portfolio' },
  { key: 'ai', label: 'AI declaration completed', link: '#/portfolio' },
  { key: 'wordCount', label: 'Word count within limit', link: '#/workshop/8' },
  { key: 'submitted', label: 'Submitted on time', link: '#/portfolio' },
];

export function render(container) {
  const s = get().step9;

  container.innerHTML = workshopShell(9, `
    <section>
      <div class="flex items-baseline justify-between flex-wrap gap-2 mb-3">
        <h2 class="font-serif text-lg font-semibold">Viva flip-card deck</h2>
        <p class="text-sm text-ink-soft"><span id="viva-progress">0</span> / ${VIVA_QUESTIONS.length} practised</p>
      </div>
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-3" id="viva-deck"></div>
    </section>

    <section class="card">
      <h2 class="font-serif text-lg font-semibold mb-3">Proposal checklist</h2>
      <ul id="proposal-list" class="space-y-2"></ul>
    </section>
  `, { wide: true });

  // Viva deck
  const deck = document.getElementById('viva-deck');
  VIVA_QUESTIONS.forEach((q) => {
    const seen = s.vivaSeen.includes(q.id);
    const card = document.createElement('div');
    card.className = 'flip-card' + (seen ? ' flipped' : '');
    card.setAttribute('data-id', q.id);
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Flip card');
    card.innerHTML = `
      <div class="flip-inner">
        <div class="flip-face">
          <p class="text-xs uppercase tracking-wider text-ink-soft">Question</p>
          <p class="font-serif text-base">${escapeHtml(q.q)}</p>
          <p class="text-xs text-ink-soft mt-2">Click to reveal guidance.</p>
        </div>
        <div class="flip-face flip-back">
          <p class="text-xs uppercase tracking-wider text-ink-soft">Guidance</p>
          <p class="text-sm">${escapeHtml(q.a)}</p>
          <button class="btn btn-ghost text-xs self-start mt-2" data-mark="${q.id}">Mark practised ✓</button>
        </div>
      </div>
    `;
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-mark]')) return;
      card.classList.toggle('flipped');
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('flipped'); }
    });
    const markBtn = card.querySelector('[data-mark]');
    markBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const seenArr = [...new Set([...get().step9.vivaSeen, q.id])];
      setPath('step9.vivaSeen', seenArr);
      updateProgress();
    });
    deck.appendChild(card);
  });

  function updateProgress() {
    document.getElementById('viva-progress').textContent = get().step9.vivaSeen.length;
  }
  updateProgress();

  // Proposal checklist
  const list = document.getElementById('proposal-list');
  CHECKLIST_ITEMS.forEach((it) => {
    const li = document.createElement('li');
    li.className = 'flex items-center gap-2 p-2 rounded border border-rule bg-white2';
    li.innerHTML = `
      <input type="checkbox" id="pc-${it.key}" ${s.proposalChecks[it.key] ? 'checked' : ''}/>
      <label for="pc-${it.key}" class="flex-1 !mb-0 text-sm cursor-pointer">${escapeHtml(it.label)}</label>
      <a href="${it.link}" class="text-xs text-accent underline">go</a>
    `;
    li.querySelector('input').addEventListener('change', (e) => {
      setPath(`step9.proposalChecks.${it.key}`, e.target.checked);
    });
    list.appendChild(li);
  });

  wireCompletion(9, () => {
    const v = get().step9;
    const done = Object.values(v.proposalChecks).filter(Boolean).length;
    return `${v.vivaSeen.length}/${VIVA_QUESTIONS.length} viva cards · ${done}/${CHECKLIST_ITEMS.length} proposal items`;
  });
}

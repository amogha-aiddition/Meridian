// shared workshop chrome
import { get, setPath } from '../state.js';
import { STEPS } from '../data/steps.js';
import { escapeHtml, toast } from '../ui.js';

export function workshopShell(n, bodyHtml, opts = {}) {
  const step = STEPS[n];
  const widthClass = opts.wide ? 'max-w-5xl' : 'max-w-3xl';
  return `
    <article class="${widthClass}">
      <nav class="text-sm text-ink-soft mb-3 print:hidden">
        <a href="#/map" class="hover:text-accent">← Map</a>
        <span class="mx-1.5 text-rule">/</span>
        <span>Step ${n}</span>
      </nav>
      <header class="mb-6">
        <p class="text-xs uppercase tracking-widest text-accent font-medium mb-1">Step ${n}</p>
        <h1 class="hero-title text-3xl md:text-4xl mb-3">${escapeHtml(step.title)}</h1>
        <p class="text-ink-soft max-w-2xl">${escapeHtml(step.framing)}</p>
      </header>
      <div class="workshop-body space-y-6">${bodyHtml}</div>
      <div class="mt-8 flex items-center gap-3 flex-wrap print:hidden">
        <button id="ws-complete" class="btn btn-primary">Save and mark complete</button>
        <button id="ws-draft" class="btn">Save draft</button>
        <a href="#/map" class="btn btn-ghost">Back to map</a>
        <span class="text-xs text-ink-soft ml-auto">Autosaving — all inputs persist.</span>
      </div>
    </article>
  `;
}

export function wireCompletion(n, computeSummary) {
  const completeBtn = document.getElementById('ws-complete');
  const draftBtn = document.getElementById('ws-draft');
  if (completeBtn) completeBtn.addEventListener('click', () => {
    const summary = (computeSummary && computeSummary()) || `Step ${n} complete`;
    setPath(`progress.${n}.status`, 'complete');
    setPath(`progress.${n}.summary`, summary.slice(0, 200));
    setPath(`progress.${n}.completedAt`, new Date().toISOString());
    // unlock next
    const next = n + 1;
    if (next <= 9) {
      const cur = get().progress[next];
      if (cur && cur.status === 'locked') setPath(`progress.${next}.status`, 'active');
    }
    toast(`Step ${n} marked complete.`);
    setTimeout(() => { location.hash = '#/map'; }, 350);
  });
  if (draftBtn) draftBtn.addEventListener('click', () => {
    const summary = (computeSummary && computeSummary()) || '';
    setPath(`progress.${n}.summary`, summary.slice(0, 200));
    if (get().progress[n].status === 'locked') setPath(`progress.${n}.status`, 'active');
    toast('Draft saved.');
  });
}

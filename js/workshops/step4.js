// Step 4 — Research Design
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { openModal } from '../ui.js';
import { escapeHtml } from '../ui.js';

const PANELS = [
  { key: 'idea', title: 'Research idea',
    fields: ['What problem are you trying to solve, in one sentence?', 'Why does it matter for theory, practice, or both?'],
    examples: [
      'A study of how Tesco\'s click-and-collect rollout changed in-store impulse purchases (ANOVA across three store formats).',
      'How do remote workers in mid-sized Irish tech firms experience belonging — an interpretivist interview study.',
    ] },
  { key: 'philosophy', title: 'Philosophy', readonly: true,
    fields: [],
    examples: [
      'Positivism — deductive testing of pre-registered hypotheses against a structured dataset.',
      'Interpretivism — building theory from rich narratives, with the researcher as instrument.',
    ] },
  { key: 'rq', title: 'Research question',
    fields: ['State your single, focused research question.', 'Name the unit of analysis.'],
    examples: [
      'To what extent does click-and-collect availability moderate impulse purchase frequency in supermarket shoppers? (Unit: shopping trip)',
      'How do hybrid-team members construct a sense of belonging across distributed offices? (Unit: individual employee)',
    ] },
  { key: 'methodology', title: 'Methodology',
    fields: ['Method (interview / survey / case / experiment / ethnography).', 'Sampling strategy and justification.', 'Analytical technique.'],
    examples: [
      'Quasi-experimental ANOVA across three retail conditions, n=240, stratified by store size.',
      'Twelve semi-structured interviews, snowball sampling, reflexive thematic analysis (Braun and Clarke).',
    ] },
 { key: 'plan', title: 'Plan (optional, useful for the dissertation stage)',
    fields: ['Milestones: when does each move happen?', 'Risks and mitigations.'],
    examples: [
      'Weeks 1–4 instrument design; 5–8 data collection; 9–12 analysis; 13–14 write-up; viva week 16.',
      'Risk: gatekeeper access slips by 2 weeks. Mitigation: pilot interviews with two contacts secured upfront.',
    ] },
];

export function render(container) {
  const s = get().step4;

  container.innerHTML = workshopShell(4, `
    <section class="space-y-3" id="design-panels"></section>

    <div class="card-tinted card">
      <p class="text-sm text-ink-soft mb-2">Once the first four panels are drafted (Plan is optional), generate a printable one-page summary.</p>
      <button id="gen-summary" class="btn btn-primary">Generate design summary</button>
    </div>
  `);

  const host = document.getElementById('design-panels');
  PANELS.forEach((p) => {
    const det = document.createElement('details');
    det.className = 'accordion';
    det.open = !!s[p.key];

    if (p.key === 'philosophy') {
      const philStatement = get().step3.statement || 'Your philosophy will pull in from Step 3 once you complete it.';
      det.innerHTML = `
        <summary><span>${escapeHtml(p.title)}</span><span class="ml-auto text-xs text-ink-soft">Pulled from Step 3</span></summary>
        <div class="body">
          <p class="text-sm italic mb-2">${escapeHtml(philStatement)}</p>
          <a href="#/workshop/3" class="btn btn-ghost text-sm">Edit in Step 3</a>
        </div>
      `;
    } else {
      det.innerHTML = `
        <summary><span>${escapeHtml(p.title)}</span></summary>
        <div class="body">
          ${p.fields.map(label => `<div class="mb-2"><label>${escapeHtml(label)}</label></div>`).join('')}
          <textarea data-pkey="${p.key}" rows="4" placeholder="Draft this panel…">${escapeHtml(s[p.key] || '')}</textarea>
          <div class="mt-3 p-3 rounded bg-parchment-warm border border-rule">
            <p class="text-xs uppercase tracking-wider text-ink-soft mb-1">Examples</p>
            <ul class="text-sm space-y-1">
              ${p.examples.map(e => `<li>— ${escapeHtml(e)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
      const ta = det.querySelector('textarea');
      ta.addEventListener('input', () => setPath(`step4.${p.key}`, ta.value));
    }
    host.appendChild(det);
  });

  document.getElementById('gen-summary').addEventListener('click', renderSummaryModal);

  wireCompletion(4, () => {
    const v = get().step4;
    return `Design drafted: ${v.methodology ? 'method set' : 'method pending'}`;
  });
}

function renderSummaryModal() {
  const v = get();
  const s4 = v.step4;
  const s3 = v.step3;
  const topic = v.topic.statement || '[topic to be set]';
  const html = `
    <div class="print-summary">
      <div class="flex items-start justify-between mb-4 print:hidden">
        <h2 class="hero-title text-2xl">Research design — one-page summary</h2>
        <div class="flex gap-2">
          <button class="btn" onclick="window.print()">Print to PDF</button>
          <button class="btn btn-ghost" data-close-modal>Close</button>
        </div>
      </div>
      <div class="space-y-4">
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft">Topic</p>
          <p class="font-serif text-lg">${escapeHtml(topic)}</p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft">Philosophy</p>
          <p>${escapeHtml(s3.statement || '—')}</p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft">Research idea</p>
          <p>${escapeHtml(s4.idea || '—')}</p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft">Research question</p>
          <p>${escapeHtml(s4.rq || '—')}</p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft">Methodology</p>
          <p>${escapeHtml(s4.methodology || '—')}</p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft">Plan</p>
          <p>${escapeHtml(s4.plan || '—')}</p>
        </div>
      </div>
    </div>
  `;
  openModal(html, { large: true });
}

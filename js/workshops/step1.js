// Step 1 — Formulate & Clarify
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml } from '../ui.js';

const QUESTION_TYPES = [
  { id: 'what', label: 'What',
    examples: ['What factors influence customer churn in subscription services?',
               'What are the main drivers of employee engagement in remote teams?'] },
  { id: 'where', label: 'Where',
    examples: ['Where in the supply chain do delays most frequently originate?',
               'Where are SME exporters concentrated within the Irish tech sector?'] },
  { id: 'who', label: 'Who',
    examples: ['Who within an organisation drives adoption of new tools?',
               'Who are the early adopters of plant-based protein in Dublin?'] },
  { id: 'when', label: 'When',
    examples: ['When during onboarding does intent to stay form?',
               'When do customers churn relative to the first negative interaction?'] },
  { id: 'how', label: 'How',
    examples: ['How do hybrid teams maintain trust across distributed offices?',
               'How do consumers evaluate sustainability claims when buying?'] },
  { id: 'why', label: 'Why',
    examples: ['Why do otherwise satisfied employees consider leaving?',
               'Why do small retailers under-adopt loyalty programmes?'] },
];

const GOLDILOCKS = {
  'too-narrow': 'A single-case, single-period question may not justify a dissertation. Broaden the population, scope, or constructs slightly so multiple sources can be brought to bear.',
  'just-right': 'Tightly scoped to a population, context, and construct. Answerable in your time frame, with literature already available to ground it.',
  'too-broad': 'A sweeping question (e.g. across industries, all employees, no time horizon) cannot be answered within a dissertation. Pick one unit of analysis and one bounded context.',
};

export function render(container) {
  const s = get().step1;

  container.innerHTML = workshopShell(1, `
    <section class="card">
      <label>Pick a question type</label>
      <div class="flex flex-wrap gap-2 mt-1" id="qt-chips" role="tablist" aria-label="Question types"></div>
      <div id="qt-examples" class="mt-4 text-sm text-ink-soft"></div>
    </section>

    <section class="card">
      <label class="mb-2">SMART builder</label>
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label>Specific — exactly what are you investigating?</label>
          <textarea id="s1-specific">${escapeHtml(s.smart.specific)}</textarea>
        </div>
        <div>
          <label>Measurable — how will progress be observed?</label>
          <textarea id="s1-measurable">${escapeHtml(s.smart.measurable)}</textarea>
        </div>
        <div>
          <label>Achievable — given your skills and access?</label>
          <textarea id="s1-achievable">${escapeHtml(s.smart.achievable)}</textarea>
        </div>
        <div>
          <label>Relevant — why does it matter now?</label>
          <textarea id="s1-relevant">${escapeHtml(s.smart.relevant)}</textarea>
        </div>
        <div class="md:col-span-2">
          <label>Time-bound — by when?</label>
          <textarea id="s1-time">${escapeHtml(s.smart.timeBound)}</textarea>
        </div>
      </div>
      <div class="mt-4 p-3 rounded-lg border border-rule bg-parchment-warm">
        <p class="text-xs uppercase tracking-wider text-ink-soft mb-1">Your SMART objective</p>
        <p id="smart-sentence" class="font-serif text-base text-ink"></p>
      </div>
    </section>

    <section class="card">
      <label class="mb-2">Goldilocks check</label>
      <div class="goldilocks-track" role="radiogroup" aria-label="Goldilocks check">
        <div class="goldilocks-stop" data-pos="too-narrow" style="left:6%" tabindex="0" role="radio" aria-checked="false"></div>
        <div class="goldilocks-label" style="left:6%">Too narrow</div>
        <div class="goldilocks-stop" data-pos="just-right" style="left:50%" tabindex="0" role="radio" aria-checked="false"></div>
        <div class="goldilocks-label" style="left:50%">Just right</div>
        <div class="goldilocks-stop" data-pos="too-broad" style="left:94%" tabindex="0" role="radio" aria-checked="false"></div>
        <div class="goldilocks-label" style="left:94%">Too broad</div>
      </div>
      <p id="goldilocks-note" class="text-sm text-ink-soft mt-4"></p>
    </section>
  `);

  // Chips
  const chipsHost = document.getElementById('qt-chips');
  const exHost = document.getElementById('qt-examples');
  for (const t of QUESTION_TYPES) {
    const b = document.createElement('button');
    b.className = 'chip' + (s.questionType === t.id ? ' chip-active' : '');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', s.questionType === t.id);
    b.textContent = t.label;
    b.addEventListener('click', () => {
      setPath('step1.questionType', t.id);
      [...chipsHost.children].forEach((c) => c.classList.remove('chip-active'));
      b.classList.add('chip-active');
      renderExamples(t);
    });
    chipsHost.appendChild(b);
  }
  if (s.questionType) {
    const sel = QUESTION_TYPES.find((q) => q.id === s.questionType);
    if (sel) renderExamples(sel);
  } else {
    exHost.innerHTML = '<p class="text-ink-soft italic">Click a chip to see two example research questions from Saunders.</p>';
  }

  function renderExamples(t) {
    exHost.innerHTML = `
      <p class="text-xs uppercase tracking-wider text-ink-soft mb-1">Two ${t.label.toLowerCase()}-questions</p>
      <ul class="space-y-1 list-['—__'] pl-5">
        ${t.examples.map((ex) => `<li>${escapeHtml(ex)}</li>`).join('')}
      </ul>
    `;
  }

  // SMART
  const fields = [
    ['s1-specific', 'specific'],
    ['s1-measurable', 'measurable'],
    ['s1-achievable', 'achievable'],
    ['s1-relevant', 'relevant'],
    ['s1-time', 'timeBound'],
  ];
  for (const [id, key] of fields) {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      setPath(`step1.smart.${key}`, el.value);
      composeSmart();
    });
  }
  composeSmart();

  // Goldilocks
  const stops = document.querySelectorAll('.goldilocks-stop');
  function setGold(pos) {
    setPath('step1.goldilocks', pos);
    stops.forEach((st) => {
      st.classList.toggle('active', st.dataset.pos === pos);
      st.setAttribute('aria-checked', st.dataset.pos === pos);
    });
    document.getElementById('goldilocks-note').textContent = GOLDILOCKS[pos];
  }
  stops.forEach((st) => {
    st.addEventListener('click', () => setGold(st.dataset.pos));
    st.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setGold(st.dataset.pos); } });
  });
  setGold(s.goldilocks || 'just-right');

  function composeSmart() {
    const v = get().step1.smart;
    const sentence =
      `I will investigate ${v.specific || '[specific topic]'}, ` +
      `measured by ${v.measurable || '[measurable indicator]'}, ` +
      `which is achievable because ${v.achievable || '[reason]'} ` +
      `and relevant because ${v.relevant || '[relevance]'}, ` +
      `to be completed by ${v.timeBound || '[date]'}.`;
    document.getElementById('smart-sentence').textContent = sentence;
  }

  wireCompletion(1, () => {
    const v = get().step1;
    return `Question type: ${v.questionType || '?'} · ${v.goldilocks}`;
  });
}

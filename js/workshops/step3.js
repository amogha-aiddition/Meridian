// Step 3 — Philosophy & Approach (Research Onion)
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml } from '../ui.js';

const QUESTIONS = [
  { key: 'ontology', q: 'Ontology — what is the nature of reality?',
    options: [
      { id: 'realist', label: 'Realist — one objective reality exists, independent of the observer.' },
      { id: 'nominalist', label: 'Nominalist — reality is socially constructed; multiple realities co-exist.' },
    ] },
  { key: 'epistemology', q: 'Epistemology — how can we know it?',
    options: [
      { id: 'objective', label: 'Objective — measurable, observable knowledge through structured methods.' },
      { id: 'subjective', label: 'Subjective — knowledge is built through meanings, narratives, and interpretation.' },
    ] },
  { key: 'axiology', q: 'Axiology — what role do values play?',
    options: [
      { id: 'value-free', label: 'Value-free — researcher detached from the phenomenon.' },
      { id: 'value-laden', label: 'Value-laden — researcher\'s values are part of the inquiry, acknowledged explicitly.' },
    ] },
  { key: 'approach', q: 'Approach — reasoning from theory to data, or data to theory?',
    options: [
      { id: 'deductive', label: 'Deductive — test theory with data.' },
      { id: 'inductive', label: 'Inductive — generate theory from data.' },
      { id: 'abductive', label: 'Abductive — iterate between theory and data to find the best explanation.' },
    ] },
];

function deriveParadigm(s) {
  const { ontology, epistemology, axiology, approach } = s;
  if (!ontology || !epistemology) return '';
  if (ontology === 'realist' && epistemology === 'objective') return 'Positivism';
  if (ontology === 'nominalist' && epistemology === 'subjective') return 'Interpretivism';
  if (ontology === 'realist' && axiology === 'value-laden') return 'Critical Realism';
  return 'Pragmatism';
}

export function render(container) {
  const s = get().step3;

  container.innerHTML = workshopShell(3, `
    <section class="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
      <div class="space-y-4" id="onion-questions"></div>

      <div class="card sticky top-24">
        <p class="text-xs uppercase tracking-wider text-ink-soft mb-2">Research onion</p>
        <svg id="onion-svg" viewBox="0 0 280 280" width="100%" style="max-width:280px;" aria-label="Research onion diagram">
          <circle cx="140" cy="140" r="130" fill="none" stroke="var(--rule)" stroke-width="1.5" class="onion-ring" id="ring-ontology"  opacity="0.25"/>
          <circle cx="140" cy="140" r="105" fill="none" stroke="var(--rule)" stroke-width="1.5" class="onion-ring" id="ring-epistemology" opacity="0.25"/>
          <circle cx="140" cy="140" r="80"  fill="none" stroke="var(--rule)" stroke-width="1.5" class="onion-ring" id="ring-axiology" opacity="0.25"/>
          <circle cx="140" cy="140" r="55"  fill="none" stroke="var(--rule)" stroke-width="1.5" class="onion-ring" id="ring-approach" opacity="0.25"/>
          <circle cx="140" cy="140" r="30"  fill="var(--parchment-warm)" stroke="var(--accent)" stroke-width="1.5" id="ring-paradigm"/>
          <text x="140" y="143" text-anchor="middle" font-family="Fraunces" font-weight="600" font-size="11" fill="var(--ink)" id="paradigm-label">?</text>

          <text x="140" y="22" text-anchor="middle" font-size="10" fill="var(--ink-soft)">Ontology</text>
          <text x="140" y="47" text-anchor="middle" font-size="10" fill="var(--ink-soft)">Epistemology</text>
          <text x="140" y="72" text-anchor="middle" font-size="10" fill="var(--ink-soft)">Axiology</text>
          <text x="140" y="97" text-anchor="middle" font-size="10" fill="var(--ink-soft)">Approach</text>
        </svg>
        <p class="text-sm text-ink-soft mt-3">Each answer lights up a ring. The centre derives your paradigm.</p>
      </div>
    </section>

    <section class="card">
      <div id="coherence-box" class="hidden p-3 rounded border mb-3"></div>
      <label>Philosophy statement (auto-composed — refine in your own voice)</label>
      <textarea id="s3-statement" rows="5">${escapeHtml(s.statement)}</textarea>
      <button id="s3-regen" class="btn mt-3">Regenerate statement from choices</button>
    </section>
  `);

  // Build questions
  const qHost = document.getElementById('onion-questions');
  QUESTIONS.forEach((q) => {
    const wrap = document.createElement('div');
    wrap.className = 'card';
    const current = get().step3[q.key];
    wrap.innerHTML = `
      <p class="font-serif text-lg font-semibold mb-3">${escapeHtml(q.q)}</p>
      <div class="space-y-2" role="radiogroup">
        ${q.options.map(o => `
          <label class="flex items-start gap-3 p-2.5 rounded-lg border border-rule hover:bg-parchment-warm cursor-pointer transition" data-opt="${o.id}">
            <input type="radio" name="${q.key}" value="${o.id}" ${current === o.id ? 'checked' : ''} class="mt-1"/>
            <span class="text-sm">${escapeHtml(o.label)}</span>
          </label>
        `).join('')}
      </div>
    `;
    wrap.querySelectorAll('input[type="radio"]').forEach((r) => {
      r.addEventListener('change', () => {
        setPath(`step3.${q.key}`, r.value);
        derive();
        composeStatement();
      });
    });
    qHost.appendChild(wrap);
  });

  function derive() {
    const s = get().step3;
    const ringMap = {
      ontology: 'ring-ontology',
      epistemology: 'ring-epistemology',
      axiology: 'ring-axiology',
      approach: 'ring-approach',
    };
    const colours = ['#B8442A', '#4A6B3F', '#C68A2E', '#3A4A5C'];
    Object.entries(ringMap).forEach(([key, id], i) => {
      const r = document.getElementById(id);
      if (!r) return;
      if (s[key]) { r.style.opacity = '1'; r.setAttribute('stroke', colours[i]); r.setAttribute('stroke-width', '2'); }
      else { r.style.opacity = '0.25'; r.setAttribute('stroke', 'var(--rule)'); r.setAttribute('stroke-width', '1.5'); }
    });
    const paradigm = deriveParadigm(s);
    setPath('step3.paradigm', paradigm);
    document.getElementById('paradigm-label').textContent = paradigm || '?';

    // Coherence warning
    const box = document.getElementById('coherence-box');
    let warning = '';
    if (paradigm === 'Positivism' && s.approach === 'inductive') {
      warning = 'You have selected a positivist paradigm with an inductive approach. Positivism normally pairs with deduction. Consider whether your approach should shift, or whether your epistemology is closer to interpretivism.';
    }
    if (warning) {
      box.className = 'block p-3 rounded border border-warning bg-[#fdf5e6] text-sm';
      box.innerHTML = `<strong>Coherence note:</strong> ${escapeHtml(warning)}`;
    } else if (paradigm) {
      box.className = 'block p-3 rounded border border-success bg-[#eff4ec] text-sm';
      box.innerHTML = `<strong>Looks coherent.</strong> Your paradigm — <em>${escapeHtml(paradigm)}</em> — is consistent with the layers above.`;
    } else {
      box.className = 'hidden';
    }
  }

  function composeStatement() {
    const s = get().step3;
    const ta = document.getElementById('s3-statement');
    if (ta.value && ta.value !== ta.dataset.autocomposed) return; // user-edited
    const sentence = composeAuto(s);
    ta.value = sentence;
    ta.dataset.autocomposed = sentence;
    setPath('step3.statement', sentence);
  }

  function composeAuto(s) {
    if (!s.ontology) return '';
    const ont = s.ontology === 'realist' ? 'a realist ontology — one objective reality' : 'a nominalist ontology — multiple constructed realities';
    const epi = s.epistemology === 'objective' ? 'an objective epistemology, gathering measurable evidence'
              : s.epistemology === 'subjective' ? 'a subjective epistemology, attending to meanings and narratives' : '';
    const ax  = s.axiology === 'value-free' ? 'a value-free stance' : s.axiology === 'value-laden' ? 'an explicitly value-laden stance' : '';
    const app = s.approach ? `${s.approach} reasoning` : '';
    const par = s.paradigm ? `Operating within ${s.paradigm}, ` : '';
    return `${par}this study adopts ${ont}${epi ? ', and ' + epi : ''}${ax ? ', from ' + ax : ''}${app ? ', using ' + app : ''}.`;
  }

  document.getElementById('s3-statement').addEventListener('input', (e) => setPath('step3.statement', e.target.value));
  document.getElementById('s3-regen').addEventListener('click', () => {
    const sentence = composeAuto(get().step3);
    const ta = document.getElementById('s3-statement');
    ta.value = sentence;
    ta.dataset.autocomposed = sentence;
    setPath('step3.statement', sentence);
  });

  derive();

  wireCompletion(3, () => {
    const v = get().step3;
    return `Paradigm: ${v.paradigm || '?'} · ${v.approach || '?'}`;
  });
}

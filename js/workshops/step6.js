// Step 6 — Plan & Collect Data
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml } from '../ui.js';

const METHODS = {
  interview: {
    title: 'Interview', icon: 'mic',
    mistakes: [
      'Leading questions that smuggle in the answer.',
      'Skipping a pilot — your first interviews will reshape the guide.',
      'No audit trail of probes and follow-ups.',
      'Confusing interview type (structured / semi-structured / unstructured) with paradigm.',
      'Failing to brief participants on recording and confidentiality.',
    ],
    sample: 'Qualitative — aim for theoretical saturation; typically 8–20 interviews depending on heterogeneity of participants and depth of construct. Pilot at least one.',
    template: `Interview guide skeleton:

1. Opening — purpose, consent confirmation, recording, anonymity.
2. Warm-up — background, role, context (2–3 questions).
3. Core — main constructs, 4–6 open questions with planned probes.
4. Sensitive items — placed mid-interview, signposted.
5. Closing — anything you'd add, snowball ask, debrief contact.`,
  },
  survey: {
    title: 'Survey', icon: 'clipboard-list',
    mistakes: [
      'Double-barrelled items measuring two constructs at once.',
      'Likert scales without a midpoint, or with an even number of options when neutrality matters.',
      'No reverse-coded items — invites acquiescence bias.',
      'Sample frame mismatched to population of interest.',
      'No pilot — typos and ambiguous wording cost you the final dataset.',
    ],
    sample: 'Quantitative — use Cochran\'s formula for proportions, or G*Power for regression / ANOVA effect sizes. For exploratory survey work, n=150–300 is a common floor.',
    template: `Questionnaire structure:

— Section A: Demographics (5–7 items).
— Section B: Independent variable scales (validated, cite source).
— Section C: Moderators / mediators.
— Section D: Dependent variable.
— Section E: Open comment + thank you.

Include attention checks for online distribution.`,
  },
  case: {
    title: 'Case study', icon: 'building',
    mistakes: [
      'Single-case study with no theoretical justification.',
      'Conflating descriptive case write-up with analytical generalisation.',
      'No protocol — every interview / observation runs differently.',
      'Failing to triangulate across sources (documents, interviews, observation).',
      'Ignoring contradictory evidence within the case.',
    ],
    sample: 'Yin\'s logic: 1 critical case; 2–4 cases for theoretical replication; 5+ for literal replication. Match case selection to your replication logic.',
    template: `Case protocol (Yin):

A. Overview — purpose, research question, theoretical framework.
B. Field procedures — access, consent, scheduling, gatekeepers.
C. Case questions — at the level of the case (not interview level).
D. Data sources — documents, archival records, interviews, observation, artefacts.
E. Analysis plan — pattern matching, explanation building, time-series, cross-case synthesis.`,
  },
  experiment: {
    title: 'Experiment', icon: 'flask-conical',
    mistakes: [
      'Confounds not controlled — your "treatment effect" is not what you think.',
      'Underpowered design — no a-priori power calculation.',
      'Demand characteristics — participants guessing the hypothesis.',
      'Manipulation check missing.',
      'Cross-sectional design described as experimental.',
    ],
    sample: 'Run a power analysis (e.g. G*Power). For a medium effect (f=0.25), α=.05, power=.80 across two groups, expect ~64 per group. Adjust for attrition.',
    template: `Experimental protocol:

1. Hypotheses (H1…) explicit and directional.
2. Conditions, randomisation procedure, blinding.
3. Manipulation + manipulation check.
4. Outcome measures (primary, secondary), validated scales.
5. Analysis: ANOVA / ANCOVA / regression. Pre-register if possible.`,
  },
  ethnography: {
    title: 'Ethnography', icon: 'eye',
    mistakes: [
      'No reflexivity journal — your positionality is invisible to the reader.',
      'Going native — losing analytical distance.',
      'Single-site, single-period observation presented as comprehensive.',
      'Sparse fieldnotes that cannot support claims later.',
      'No member checking with participants on interpretation.',
    ],
    sample: 'Field immersion is measured in time, not headcount — typically 3–9 months of sustained engagement, supplemented by 10–25 informal interviews.',
    template: `Ethnographic plan:

— Site, gatekeeper, role (covert / overt / participant / observer).
— Sampling of events / settings (purposive).
— Fieldnote routine — jotted during, expanded same day, indexed weekly.
— Reflexive memos — your reactions and shifts in interpretation.
— Triangulation — documents, interviews, artefacts.`,
  },
};

export function render(container) {
  const s = get().step6;

  container.innerHTML = workshopShell(6, `
    <section>
      <h2 class="font-serif text-lg font-semibold mb-3">Pick your method</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-3" id="method-deck">
        ${Object.entries(METHODS).map(([id, m]) => `
          <button class="method-card ${s.method === id ? 'active' : ''}" data-method="${id}">
            <div class="text-accent mb-2"><i data-lucide="${m.icon}" class="w-5 h-5"></i></div>
            <p class="font-serif text-base font-semibold">${escapeHtml(m.title)}</p>
          </button>
        `).join('')}
      </div>
    </section>

    <section id="method-panel"></section>
  `, { wide: true });

  if (window.lucide) window.lucide.createIcons();

  document.querySelectorAll('[data-method]').forEach((b) => {
    b.addEventListener('click', () => {
      setPath('step6.method', b.dataset.method);
      document.querySelectorAll('[data-method]').forEach((bb) => bb.classList.remove('active'));
      b.classList.add('active');
      renderPanel(b.dataset.method);
    });
  });

  if (s.method) renderPanel(s.method);

  wireCompletion(6, () => {
    const v = get().step6;
    return v.method ? `Method: ${METHODS[v.method].title}` : 'Method not yet selected';
  });
}

function renderPanel(methodId) {
  const m = METHODS[methodId];
  const s = get().step6;
  const panel = document.getElementById('method-panel');
  panel.innerHTML = `
    <div class="card mt-4">
      <h3 class="font-serif text-xl font-semibold mb-3">${escapeHtml(m.title)} — guidance</h3>
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft mb-1">Common mistakes</p>
          <ul class="text-sm space-y-1 list-disc pl-5">
            ${m.mistakes.map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wider text-ink-soft mb-1">Sample-size guidance</p>
          <p class="text-sm">${escapeHtml(m.sample)}</p>
          <p class="text-xs mt-2"><a href="https://www.statskingdom.com/sample_size_regression.html" target="_blank" rel="noopener" class="text-accent underline">Stats Kingdom — sample size calculator</a></p>
          <label class="mt-3">Your sample-size plan</label>
          <textarea id="sample-size" rows="3">${escapeHtml(s.sampleSize || '')}</textarea>
        </div>
      </div>

      <div class="mt-5">
        <p class="text-xs uppercase tracking-wider text-ink-soft mb-1">Template</p>
        <pre class="font-mono text-xs whitespace-pre-wrap bg-parchment-warm p-3 rounded border border-rule">${escapeHtml(m.template)}</pre>
      </div>

      <div class="mt-5">
        <label>Method-specific notes</label>
        <textarea id="method-notes" rows="4">${escapeHtml((s.notes && s.notes[methodId]) || '')}</textarea>
      </div>
    </div>
  `;
  document.getElementById('sample-size').addEventListener('input', (e) => setPath('step6.sampleSize', e.target.value));
  document.getElementById('method-notes').addEventListener('input', (e) => {
    const notes = { ...(get().step6.notes || {}) };
    notes[methodId] = e.target.value;
    setPath('step6.notes', notes);
  });
}

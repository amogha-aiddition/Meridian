// Step 8 — Write Your Report
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml, toast } from '../ui.js';

const DISSERTATION_SECTIONS = [
  { id: 'abstract', label: 'Abstract', source: 'All workshops · 250 words' },
  { id: 'introduction', label: 'Introduction', source: 'Step 0 · Step 1' },
  { id: 'litreview', label: 'Literature Review', source: 'Step 2' },
  { id: 'framework', label: 'Conceptual Framework', source: 'Step 2 · Step 3' },
  { id: 'methodology', label: 'Methodology', source: 'Step 3 · Step 4 · Step 6' },
  { id: 'findings', label: 'Findings', source: 'Step 7' },
  { id: 'discussion', label: 'Discussion', source: 'Step 7 · Step 2' },
  { id: 'conclusions', label: 'Conclusions', source: 'Step 1 · Step 8' },
];

export function render(container) {
  const s = get().step8;

  container.innerHTML = workshopShell(8, `
    <section class="card">
      <h2 class="font-serif text-lg font-semibold mb-1">Argument builder</h2>
      <p class="text-sm text-ink-soft mb-4">Claim → Proof → Objection → Conclusion. The four moves that turn analysis into argument.</p>
      <div class="space-y-1">
        <div>
          <label>Claim — what you are arguing</label>
          <textarea id="a-claim" rows="3">${escapeHtml(s.claim)}</textarea>
        </div>
        <div class="arg-arrow"><i data-lucide="arrow-down" class="w-4 h-4"></i></div>
        <div>
          <label>Proof — the evidence that supports it</label>
          <textarea id="a-proof" rows="3">${escapeHtml(s.proof)}</textarea>
        </div>
        <div class="arg-arrow"><i data-lucide="arrow-down" class="w-4 h-4"></i></div>
        <div>
          <label>Objection — the strongest counter-argument and your response</label>
          <textarea id="a-objection" rows="3">${escapeHtml(s.objection)}</textarea>
        </div>
        <div class="arg-arrow"><i data-lucide="arrow-down" class="w-4 h-4"></i></div>
        <div>
          <label>Conclusion — what this means for the question</label>
          <textarea id="a-conclusion" rows="3">${escapeHtml(s.conclusion)}</textarea>
        </div>
      </div>

      <div class="mt-4">
        <button id="run-checks" class="btn">Run argument checks</button>
        <div id="check-results" class="mt-3 space-y-1 text-sm"></div>
      </div>
    </section>

    <section>
      <h2 class="font-serif text-lg font-semibold mb-3">Dissertation map</h2>
      <p class="text-sm text-ink-soft mb-3">Each card draws from earlier workshops. Draft notes here as you write.</p>
      <div class="grid md:grid-cols-2 gap-3" id="diss-map"></div>
      <div class="mt-3 flex justify-end">
        <button id="save-draft-snapshot" class="btn">Save snapshot to portfolio</button>
      </div>
    </section>
  `);

  if (window.lucide) window.lucide.createIcons();

  const fields = ['claim', 'proof', 'objection', 'conclusion'];
  fields.forEach((f) => {
    const el = document.getElementById('a-' + f);
    el.addEventListener('input', () => setPath('step8.' + f, el.value));
  });

  document.getElementById('run-checks').addEventListener('click', runChecks);

  // Dissertation map
  const host = document.getElementById('diss-map');
  DISSERTATION_SECTIONS.forEach((sec) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'card';
    wrapper.innerHTML = `
      <div class="flex items-baseline justify-between mb-1">
        <p class="font-serif text-base font-semibold">${escapeHtml(sec.label)}</p>
        <p class="text-xs text-ink-soft">${escapeHtml(sec.source)}</p>
      </div>
      <textarea data-sec="${sec.id}" rows="3" placeholder="Draft notes for ${escapeHtml(sec.label)}…">${escapeHtml((s.sections && s.sections[sec.id]) || '')}</textarea>
    `;
    host.appendChild(wrapper);
  });
  host.querySelectorAll('textarea[data-sec]').forEach((ta) => {
    ta.addEventListener('input', () => {
      const sections = { ...(get().step8.sections || {}) };
      sections[ta.dataset.sec] = ta.value;
      setPath('step8.sections', sections);
    });
  });

  document.getElementById('save-draft-snapshot').addEventListener('click', () => {
    const s = get();
    const drafts = [...s.portfolio.drafts];
    const snap = {
      section: 'argument',
      version: drafts.length + 1,
      body: `Claim: ${s.step8.claim}\n\nProof: ${s.step8.proof}\n\nObjection: ${s.step8.objection}\n\nConclusion: ${s.step8.conclusion}`,
      savedAt: new Date().toISOString(),
    };
    drafts.push(snap);
    setPath('portfolio.drafts', drafts);
    toast(`Draft v${snap.version} saved to portfolio.`);
  });

  wireCompletion(8, () => {
    const v = get().step8;
    return v.claim ? `Argument drafted: "${v.claim.slice(0, 80)}"` : 'Argument draft pending';
  });
}

function runChecks() {
  const s = get();
  const claim = (s.step8.claim || '').toLowerCase();
  const proof = (s.step8.proof || '').toLowerCase();
  const conclusion = (s.step8.conclusion || '').toLowerCase();
  const rq = (s.step4.rq || '').toLowerCase();
  const litRowKeywords = s.step2.litRows
    .map((r) => `${r.theory} ${r.findings}`.toLowerCase())
    .filter(Boolean)
    .join(' ')
    .split(/\W+/)
    .filter((w) => w.length > 4);

  const checks = [];
  // Check 1: claim mentions any keyword from lit review
  const matched = litRowKeywords.find((w) => claim.includes(w));
  checks.push({
    pass: !!matched,
    text: matched
      ? `Claim references a literature keyword: "${matched}".`
      : 'Claim does not obviously reference any keyword from your literature review. Tie it back to the literature.',
  });
  // Check 2: proof mentions method words
  const methodWords = ['method', 'interview', 'survey', 'data', 'sample', 'experiment', 'observation', 'analysis'];
  const proofMethod = methodWords.find((w) => proof.includes(w));
  checks.push({
    pass: !!proofMethod,
    text: proofMethod
      ? `Proof grounds itself in method ("${proofMethod}").`
      : 'Proof should ground itself in the data or method — name your evidence.',
  });
  // Check 3: conclusion answers RQ keywords
  const rqWords = rq.split(/\W+/).filter((w) => w.length > 4).slice(0, 6);
  const conclMatch = rqWords.find((w) => conclusion.includes(w));
  checks.push({
    pass: !!conclMatch || !rqWords.length,
    text: conclMatch
      ? `Conclusion echoes language from your research question ("${conclMatch}").`
      : (rqWords.length ? 'Conclusion does not seem to answer your research question. Use the RQ\'s nouns.' : 'No research question set yet — visit Step 4 to define it.'),
  });

  const host = document.getElementById('check-results');
  host.innerHTML = checks.map((c) => `
    <div class="flex items-start gap-2 p-2 rounded border ${c.pass ? 'border-success bg-[#eff4ec]' : 'border-warning bg-[#fdf5e6]'}">
      <span class="${c.pass ? 'text-success' : 'text-warning'} font-bold">${c.pass ? '✓' : '!'}</span>
      <span>${escapeHtml(c.text)}</span>
    </div>
  `).join('');
}

// Step 2 — Literature Review
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml } from '../ui.js';

const SEARCH_STEPS = [
  { title: '1. Define parameters', detail: 'Decide your time horizon, geography, language, and source types. Constraints make a literature review tractable.' },
  { title: '2. Generate keywords', detail: 'Constructs + synonyms + alternative spellings. Build a search-string matrix with Boolean operators.' },
  { title: '3. Choose databases', detail: 'Scopus, Web of Science, Business Source Complete, Google Scholar. Pick at least three to triangulate coverage.' },
  { title: '4. Conduct the search', detail: 'Run the strings, capture hit counts, refine. Keep a search log so you can defend reproducibility in the viva.' },
  { title: '5. Evaluate sources', detail: 'Skim abstracts → screen full text → assess methodological quality. Apply inclusion / exclusion criteria.' },
  { title: '6. Record systematically', detail: 'Use Zotero / Mendeley. Tag by construct, theory, and method. Export to your Step 2 spreadsheet.' },
  { title: '7. Track and update', detail: 'Re-run searches monthly. The literature does not stand still while you write.' },
];

export function render(container) {
  const s = get().step2;

  container.innerHTML = workshopShell(2, `
    <section class="card">
      <h2 class="font-serif text-lg font-semibold mb-1">Seven-step search wizard</h2>
      <p class="text-sm text-ink-soft mb-3">Saunders' canonical sequence. Tick off each step and capture your notes — this becomes evidence for your audit trail.</p>
      <div id="search-steps"></div>
    </section>

    <section class="card">
      <div class="flex items-center justify-between mb-2 gap-2 flex-wrap">
        <h2 class="font-serif text-lg font-semibold">Literature review spreadsheet</h2>
        <button id="lit-add" class="btn">+ Add row</button>
      </div>
      <p class="text-sm text-ink-soft mb-3">Sticky header. Edit any cell — it autosaves. Use this as the engine for your synthesis.</p>
      <div class="overflow-x-auto max-h-[400px] overflow-y-auto border border-rule rounded-lg">
        <table class="lit-table">
          <thead>
            <tr>
              <th style="min-width:110px">Citation</th>
              <th style="min-width:50px">Year</th>
              <th style="min-width:90px">Philosophy</th>
              <th style="min-width:100px">Theory</th>
              <th style="min-width:160px">Key findings</th>
              <th style="min-width:130px">Gap</th>
              <th style="min-width:110px">Relevance</th>
              <th style="width:32px"></th>
            </tr>
          </thead>
          <tbody id="lit-body"></tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2 class="font-serif text-lg font-semibold mb-1">Zotero</h2>
      <div class="flex items-center gap-3 flex-wrap">
        <a href="https://www.zotero.org/mylibrary" target="_blank" rel="noopener" class="btn btn-primary">Open Zotero Web Library</a>
        <div class="flex-1 min-w-[240px]">
          <label>Your Zotero group / library URL</label>
          <input type="url" id="s2-zotero" placeholder="https://www.zotero.org/groups/…" value="${escapeHtml(s.zoteroUrl)}" />
        </div>
      </div>
    </section>

    <section class="card">
      <h2 class="font-serif text-lg font-semibold mb-1">Funnel visualiser</h2>
      <p class="text-sm text-ink-soft mb-4">Move from wide to narrow. The funnel structure becomes the structure of your literature chapter.</p>
      <div id="funnel"></div>
    </section>
  `, { wide: true });

  // Search steps accordion
  const stepsHost = document.getElementById('search-steps');
  SEARCH_STEPS.forEach((step, i) => {
    const checked = s.searchSteps[i];
    const note = s.searchNotes[i] || '';
    const d = document.createElement('details');
    d.className = 'accordion';
    if (checked) d.open = true;
    d.innerHTML = `
      <summary>
        <input type="checkbox" ${checked ? 'checked' : ''} aria-label="Mark ${escapeHtml(step.title)} done" />
        <span>${escapeHtml(step.title)}</span>
      </summary>
      <div class="body">
        <p class="text-sm text-ink-soft mb-2">${escapeHtml(step.detail)}</p>
        <textarea placeholder="Your notes for this step…">${escapeHtml(note)}</textarea>
      </div>
    `;
    const cb = d.querySelector('input[type="checkbox"]');
    const ta = d.querySelector('textarea');
    cb.addEventListener('change', () => {
      const arr = [...get().step2.searchSteps];
      arr[i] = cb.checked;
      setPath('step2.searchSteps', arr);
    });
    ta.addEventListener('input', () => {
      const arr = [...get().step2.searchNotes];
      arr[i] = ta.value;
      setPath('step2.searchNotes', arr);
    });
    stepsHost.appendChild(d);
  });

  // Lit table
  function renderRows() {
    const body = document.getElementById('lit-body');
    const rows = get().step2.litRows;
    body.innerHTML = '';
    rows.forEach((row, idx) => {
      const tr = document.createElement('tr');
      const cell = (key, type = 'text') =>
        type === 'text'
          ? `<td><input type="text" data-i="${idx}" data-k="${key}" value="${escapeHtml(row[key])}"/></td>`
          : `<td><textarea data-i="${idx}" data-k="${key}" rows="2">${escapeHtml(row[key])}</textarea></td>`;
      tr.innerHTML =
        cell('citation') +
        cell('year') +
        cell('philosophy') +
        cell('theory') +
        cell('findings', 'ta') +
        cell('gap', 'ta') +
        cell('relevance', 'ta') +
        `<td><button class="btn btn-ghost !p-1" data-del="${idx}" aria-label="Remove row" title="Remove row">×</button></td>`;
      body.appendChild(tr);
    });
    body.querySelectorAll('input, textarea').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = +inp.dataset.i;
        const k = inp.dataset.k;
        const rows = [...get().step2.litRows];
        rows[i] = { ...rows[i], [k]: inp.value };
        setPath('step2.litRows', rows);
      });
    });
    body.querySelectorAll('[data-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = +b.dataset.del;
        const rows = get().step2.litRows.filter((_, idx) => idx !== i);
        setPath('step2.litRows', rows);
        renderRows();
      });
    });
  }
  renderRows();
  document.getElementById('lit-add').addEventListener('click', () => {
    const rows = [...get().step2.litRows, { citation: '', year: '', philosophy: '', theory: '', findings: '', gap: '', relevance: '' }];
    setPath('step2.litRows', rows);
    renderRows();
  });

  // Zotero URL
  document.getElementById('s2-zotero').addEventListener('input', (e) => setPath('step2.zoteroUrl', e.target.value));

  // Funnel
  const FUNNEL_FIELDS = [
    { key: 'intro', label: 'Introduction', width: '100%', detail: 'The big picture — why this area matters.' },
    { key: 'knowledge', label: 'State of knowledge', width: '85%', detail: 'What is already established? Major theories and consensus.' },
    { key: 'constructs', label: 'Key constructs and debates', width: '70%', detail: 'Where do scholars disagree? Which constructs are most-cited?' },
    { key: 'limitations', label: 'Limitations of prior work', width: '55%', detail: 'What gaps do those debates leave? — your gap lives here.' },
    { key: 'rq', label: 'Research question', width: '38%', detail: 'A single, defensible question your study will answer.' },
  ];
  const funnel = document.getElementById('funnel');
  FUNNEL_FIELDS.forEach((f) => {
    const div = document.createElement('div');
    div.className = 'funnel-tier';
    div.style.width = f.width;
    div.innerHTML = `
      <label>${escapeHtml(f.label)}</label>
      <textarea data-fkey="${f.key}" rows="2" placeholder="${escapeHtml(f.detail)}">${escapeHtml(s.funnel[f.key])}</textarea>
    `;
    funnel.appendChild(div);
  });
  funnel.querySelectorAll('textarea').forEach((ta) => {
    ta.addEventListener('input', () => setPath(`step2.funnel.${ta.dataset.fkey}`, ta.value));
  });

  wireCompletion(2, () => {
    const v = get().step2;
    const n = v.litRows.filter(r => r.citation).length;
    return `${n} source(s) catalogued; funnel drafted`;
  });
}

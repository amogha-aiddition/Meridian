// Zone 3 — Portfolio
import { get, setPath, exportJSON, importJSON, emptyLit } from './state.js';
import { escapeHtml, toast, formatDate, refreshIcons } from './ui.js';

const SECTIONS = [
  { id: 'w1', title: 'Worksheet 1 — Topic and Venn' },
  { id: 'w2', title: 'Worksheet 2 — Literature review spreadsheet' },
  { id: 'w3', title: 'Worksheet 3 — Philosophy statement' },
  { id: 'w4', title: 'Worksheet 4–5 — Method decision and notes' },
  { id: 'w6', title: 'Worksheet 6 — Research design summary' },
  { id: 'zotero', title: 'Zotero screenshots' },
  { id: 'ai', title: 'AI dialogue tracker' },
  { id: 'decisions', title: 'Decision log' },
  { id: 'drafts', title: 'All drafts' },
  { id: 'journal', title: 'Reflective journal' },
];

export function render(container) {
  container.innerHTML = `
    <div class="max-w-5xl"><header class="mb-6">
      <p class="text-xs uppercase tracking-widest text-accent font-medium mb-1">Portfolio</p>
      <h1 class="hero-title text-3xl md:text-4xl mb-3">Your research portfolio</h1>
      <p class="text-ink-soft max-w-2xl">Auto-populated from your workshops. Export the full state as JSON, print a clean PDF for submission, or import an earlier snapshot.</p>
      <div class="mt-4 flex flex-wrap gap-2 print:hidden">
        <button id="pf-export" class="btn btn-primary">Export portfolio (JSON)</button>
        <button id="pf-print" class="btn">Print portfolio (PDF-ready)</button>
        <label class="btn cursor-pointer">
          Import…
          <input id="pf-import" type="file" accept="application/json" class="hidden"/>
        </label>
      </div>
    </header>

    <section class="space-y-4" id="pf-sections"></section></div>
  `;

  const host = document.getElementById('pf-sections');
  for (const sec of SECTIONS) {
    const det = document.createElement('details');
    det.className = 'accordion';
    det.open = true;
    det.innerHTML = `
      <summary><span>${escapeHtml(sec.title)}</span></summary>
      <div class="body" id="pf-${sec.id}"></div>
    `;
    host.appendChild(det);
    renderSection(sec.id);
  }

  document.getElementById('pf-export').addEventListener('click', () => { exportJSON(); toast('Portfolio exported.'); });
  document.getElementById('pf-print').addEventListener('click', () => window.print());
  document.getElementById('pf-import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await importJSON(file);
      toast('Portfolio imported.');
      render(container);
    } catch (err) {
      console.error(err);
      toast('Import failed — file is not valid Meridian JSON.');
    }
  });
}

function renderSection(id) {
  const host = document.getElementById('pf-' + id);
  const s = get();
  let html = '';
  switch (id) {
    case 'w1': {
      html = `
        <div class="grid md:grid-cols-2 gap-3">
          <div><strong>Personal interest</strong><p class="text-ink-soft">${escapeHtml(s.step0.personal) || '—'}</p></div>
          <div><strong>Workplace problem</strong><p class="text-ink-soft">${escapeHtml(s.step0.workplace) || '—'}</p></div>
          <div><strong>Academic gap</strong><p class="text-ink-soft">${escapeHtml(s.step0.academic) || '—'}</p></div>
          <div><strong>Sweet spot</strong><p class="text-ink-soft">${escapeHtml(s.step0.sweetSpot) || '—'}</p></div>
        </div>
      `;
      break;
    }
    case 'w2': {
      const rows = s.step2.litRows.filter((r) => r.citation || r.findings);
      if (!rows.length) html = '<p class="text-ink-soft">No sources catalogued yet.</p>';
      else html = `
        <div class="overflow-x-auto">
          <table class="lit-table">
            <thead><tr>
              <th>Citation</th><th>Year</th><th>Philosophy</th><th>Theory</th><th>Findings</th><th>Gap</th><th>Relevance</th>
            </tr></thead>
            <tbody>
              ${rows.map((r) => `<tr>
                <td>${escapeHtml(r.citation)}</td><td>${escapeHtml(r.year)}</td><td>${escapeHtml(r.philosophy)}</td>
                <td>${escapeHtml(r.theory)}</td><td>${escapeHtml(r.findings)}</td><td>${escapeHtml(r.gap)}</td><td>${escapeHtml(r.relevance)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
      break;
    }
    case 'w3': {
      html = `<p class="font-serif text-base">${escapeHtml(s.step3.statement) || '<span class="text-ink-soft">Not drafted yet.</span>'}</p>
              <p class="text-sm text-ink-soft mt-2">Paradigm: <strong>${escapeHtml(s.step3.paradigm) || '—'}</strong> · Approach: ${escapeHtml(s.step3.approach) || '—'}</p>`;
      break;
    }
    case 'w4': {
      html = `<p><strong>Method:</strong> ${escapeHtml(s.step6.method) || '—'}</p>
              <p class="mt-2"><strong>Sample size plan:</strong> ${escapeHtml(s.step6.sampleSize) || '—'}</p>
              <p class="mt-2"><strong>Notes:</strong></p>
              <pre class="font-mono text-xs whitespace-pre-wrap p-2 bg-parchment-warm border border-rule rounded">${escapeHtml(JSON.stringify(s.step6.notes || {}, null, 2))}</pre>`;
      break;
    }
    case 'w6': {
      html = `
        <div class="space-y-2 text-sm">
          <p><strong>Idea:</strong> ${escapeHtml(s.step4.idea) || '—'}</p>
          <p><strong>Research question:</strong> ${escapeHtml(s.step4.rq) || '—'}</p>
          <p><strong>Methodology:</strong> ${escapeHtml(s.step4.methodology) || '—'}</p>
          <p><strong>Plan:</strong> ${escapeHtml(s.step4.plan) || '—'}</p>
        </div>
      `;
      break;
    }
    case 'zotero': {
      const screens = s.portfolio.zoteroScreens || [];
      html = `
        <p class="text-sm text-ink-soft mb-2 print:hidden">Drop PNG/JPEG screenshots of your Zotero library here. Max ~2 MB each. Stored locally in your browser.</p>
        <input type="file" id="zotero-up" accept="image/*" class="print:hidden"/>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
          ${screens.map((z, i) => `
            <figure class="card p-2">
              <img src="${z.dataUrl}" alt="${escapeHtml(z.name)}" class="w-full h-32 object-cover rounded"/>
              <figcaption class="flex items-center justify-between text-xs mt-2">
                <span class="truncate">${escapeHtml(z.name)}</span>
                <button data-zdel="${i}" class="text-accent print:hidden" aria-label="Remove screenshot">remove</button>
              </figcaption>
            </figure>
          `).join('')}
        </div>
      `;
      setTimeout(() => {
        const up = document.getElementById('zotero-up');
        if (up) up.addEventListener('change', async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          if (file.size > 2.5 * 1024 * 1024) { toast('Image too large (>2.5 MB). Compress first.'); return; }
          const reader = new FileReader();
          reader.onload = () => {
            const screens = [...(get().portfolio.zoteroScreens || []), { name: file.name, dataUrl: reader.result }];
            setPath('portfolio.zoteroScreens', screens);
            renderSection('zotero');
            toast('Screenshot saved.');
          };
          reader.readAsDataURL(file);
        });
        document.querySelectorAll('[data-zdel]').forEach((b) => {
          b.addEventListener('click', () => {
            const i = +b.dataset.zdel;
            const screens = get().portfolio.zoteroScreens.filter((_, idx) => idx !== i);
            setPath('portfolio.zoteroScreens', screens);
            renderSection('zotero');
          });
        });
      }, 0);
      break;
    }
    case 'ai': {
      const rows = s.portfolio.aiDialogues || [];
      html = `
        <button id="ai-add" class="btn mb-3 print:hidden">+ Add entry</button>
        ${rows.length ? `
          <div class="overflow-x-auto">
            <table class="lit-table">
              <thead><tr><th>Date</th><th>Prompt / Tool</th><th>What I used</th><th>What I changed and why</th><th></th></tr></thead>
              <tbody>
                ${rows.map((r, i) => `
                  <tr>
                    <td><input type="text" data-ai-i="${i}" data-ai-k="date" value="${escapeHtml(r.date)}"/></td>
                    <td><textarea data-ai-i="${i}" data-ai-k="prompt">${escapeHtml(r.prompt)}</textarea></td>
                    <td><textarea data-ai-i="${i}" data-ai-k="response">${escapeHtml(r.response)}</textarea></td>
                    <td><textarea data-ai-i="${i}" data-ai-k="reflection">${escapeHtml(r.reflection)}</textarea></td>
                    <td><button data-ai-del="${i}" class="btn btn-ghost !p-1 print:hidden" aria-label="Remove">×</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>` : '<p class="text-ink-soft">No AI dialogues yet.</p>'}
      `;
      setTimeout(() => wireAITracker(), 0);
      break;
    }
    case 'decisions': {
      const rows = s.portfolio.decisions || [];
      html = `
        <button id="dec-add" class="btn mb-3 print:hidden">+ Add decision</button>
        ${rows.length ? `
          <div class="overflow-x-auto">
            <table class="lit-table">
              <thead><tr><th>Date</th><th>What I changed</th><th>Why</th><th>Affects downstream</th><th></th></tr></thead>
              <tbody>
                ${rows.map((r, i) => `
                  <tr>
                    <td><input type="text" data-dec-i="${i}" data-dec-k="date" value="${escapeHtml(r.date)}"/></td>
                    <td><textarea data-dec-i="${i}" data-dec-k="what">${escapeHtml(r.what)}</textarea></td>
                    <td><textarea data-dec-i="${i}" data-dec-k="why">${escapeHtml(r.why)}</textarea></td>
                    <td><textarea data-dec-i="${i}" data-dec-k="downstream">${escapeHtml(r.downstream)}</textarea></td>
                    <td><button data-dec-del="${i}" class="btn btn-ghost !p-1 print:hidden" aria-label="Remove">×</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>` : '<p class="text-ink-soft">No decisions logged yet.</p>'}
      `;
      setTimeout(() => wireDecisionLog(), 0);
      break;
    }
    case 'drafts': {
      const rows = s.portfolio.drafts || [];
      if (!rows.length) html = '<p class="text-ink-soft">No drafts yet — use Step 8 "Save snapshot to portfolio".</p>';
      else html = rows.map((d) => `
        <div class="card mb-3">
          <p class="text-xs uppercase tracking-wider text-ink-soft">Draft v${d.version} · ${formatDate(d.savedAt)} · ${escapeHtml(d.section)}</p>
          <pre class="whitespace-pre-wrap font-mono text-xs mt-2">${escapeHtml(d.body)}</pre>
        </div>
      `).join('');
      break;
    }
    case 'journal': {
      const rows = s.portfolio.journal || [];
      html = `
        <div class="grid md:grid-cols-[1fr_3fr_auto] gap-2 items-end print:hidden mb-3">
          <div>
            <label>Session</label>
            <select id="jrn-session">
              ${Array.from({ length: 12 }, (_, i) => `<option value="${i+1}">Session ${i+1}</option>`).join('')}
            </select>
          </div>
          <div>
            <label>What shifted in my thinking today?</label>
            <input type="text" id="jrn-entry" placeholder="One sentence…"/>
          </div>
          <button id="jrn-add" class="btn btn-primary">Add entry</button>
        </div>
        ${rows.length ? `<ul class="space-y-2">
          ${rows.slice().reverse().map((j) => `
            <li class="card">
              <p class="text-xs uppercase tracking-wider text-ink-soft">${formatDate(j.date)} · Session ${escapeHtml(j.sessionRef)}</p>
              <p class="mt-1">${escapeHtml(j.entry)}</p>
            </li>
          `).join('')}
        </ul>` : '<p class="text-ink-soft">No journal entries yet.</p>'}
      `;
      setTimeout(() => {
        const btn = document.getElementById('jrn-add');
        if (btn) btn.addEventListener('click', () => {
          const e = document.getElementById('jrn-entry').value.trim();
          if (!e) return;
          const sessionRef = document.getElementById('jrn-session').value;
          const rows = [...(get().portfolio.journal || []), { date: new Date().toISOString(), sessionRef, entry: e }];
          setPath('portfolio.journal', rows);
          renderSection('journal');
        });
      }, 0);
      break;
    }
  }
  if (host) host.innerHTML = html;
  refreshIcons();
}

function wireAITracker() {
  const add = document.getElementById('ai-add');
  if (add) add.addEventListener('click', () => {
    const rows = [...(get().portfolio.aiDialogues || []), { date: new Date().toISOString().slice(0,10), prompt: '', response: '', reflection: '' }];
    setPath('portfolio.aiDialogues', rows);
    renderSection('ai');
  });
  document.querySelectorAll('[data-ai-i]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const i = +inp.dataset.aiI;
      const k = inp.dataset.aiK;
      const rows = [...get().portfolio.aiDialogues];
      rows[i] = { ...rows[i], [k]: inp.value };
      setPath('portfolio.aiDialogues', rows);
    });
  });
  document.querySelectorAll('[data-ai-del]').forEach((b) => {
    b.addEventListener('click', () => {
      const i = +b.dataset.aiDel;
      const rows = get().portfolio.aiDialogues.filter((_, idx) => idx !== i);
      setPath('portfolio.aiDialogues', rows);
      renderSection('ai');
    });
  });
}

function wireDecisionLog() {
  const add = document.getElementById('dec-add');
  if (add) add.addEventListener('click', () => {
    const rows = [...(get().portfolio.decisions || []), { date: new Date().toISOString().slice(0,10), what: '', why: '', downstream: '' }];
    setPath('portfolio.decisions', rows);
    renderSection('decisions');
  });
  document.querySelectorAll('[data-dec-i]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const i = +inp.dataset.decI;
      const k = inp.dataset.decK;
      const rows = [...get().portfolio.decisions];
      rows[i] = { ...rows[i], [k]: inp.value };
      setPath('portfolio.decisions', rows);
    });
  });
  document.querySelectorAll('[data-dec-del]').forEach((b) => {
    b.addEventListener('click', () => {
      const i = +b.dataset.decDel;
      const rows = get().portfolio.decisions.filter((_, idx) => idx !== i);
      setPath('portfolio.decisions', rows);
      renderSection('decisions');
    });
  });
}

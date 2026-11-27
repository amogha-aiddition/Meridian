// Zone 4 — Toolkit sidebar
import { get, setPath } from './state.js';
import { MISTAKES } from './data/mistakes.js';
import { HARVARD_RULES } from './data/references.js';
import { escapeHtml, refreshIcons } from './ui.js';

export function mountToolkit(targetIds = ['toolkit', 'toolkit-drawer-body']) {
  for (const id of targetIds) {
    const host = document.getElementById(id);
    if (!host) continue;
    host.innerHTML = template();
    wire(host);
  }
  refreshIcons();
}

function template() {
  return `
    <div class="card mb-3 flex items-center gap-2">
      <span class="text-accent"><svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-label="Meridian compass mark"><circle cx="16" cy="16" r="12" stroke-width="1.6"/><path d="M16 5 L19 16 L13 16 Z" fill="currentColor" stroke="none"/><path d="M16 27 L19 16 L13 16 Z" stroke-width="1.6"/><line x1="16" y1="1.5" x2="16" y2="3.2" stroke-width="1.6"/><line x1="16" y1="28.8" x2="16" y2="30.5" stroke-width="1.6"/><line x1="1.5" y1="16" x2="3.2" y2="16" stroke-width="1.6"/><line x1="28.8" y1="16" x2="30.5" y2="16" stroke-width="1.6"/></svg></span>
      <span class="font-serif text-lg font-semibold flex-1">Toolkit</span>
    </div>

    <div class="space-y-2">
      ${toolCard('reading', 'book-open', 'Reading materials', readingHtml(), true)}
      ${toolCard('harvard', 'check-square', 'Harvard referencing checker', harvardHtml())}
      ${toolCard('zotero', 'book-marked', 'Zotero web', zoteroHtml())}
      ${toolCard('rqtest', 'help-circle', 'Research question tester', rqTesterHtml())}
      ${toolCard('coh', 'shield-check', 'Philosophy coherence checker', coherenceHtml())}
      ${toolCard('mistakes', 'alert-triangle', 'Common mistakes', mistakesHtml())}
      ${toolCard('notes', 'notebook', 'Session notes', notesHtml())}
      ${toolCard('timeline', 'calendar', 'Timeline builder', timelineHtml())}
    </div>
  `;
}

function toolCard(id, icon, title, body, openByDefault = false) {
  return `
    <details class="tool-card" data-tool="${id}"${openByDefault ? ' open' : ''}>
      <summary>
        <i data-lucide="${icon}" class="w-4 h-4 text-accent"></i>
        <span class="flex-1">${title}</span>
        <i data-lucide="chevron-down" class="w-4 h-4 text-ink-soft"></i>
      </summary>
      <div class="body">${body}</div>
    </details>
  `;
}

function readingHtml() {
  return `
    <div class="space-y-2">
      <a href="#" data-tk="reading-saunders" class="btn w-full justify-center" aria-disabled="true">Saunders textbook</a>
      <a href="#" data-tk="reading-bell" class="btn w-full justify-center" aria-disabled="true">Bell textbook</a>
    </div>
    <p class="text-xs text-ink-soft mt-2">Add links to your readings here.</p>
  `;
}

function harvardHtml() {
  return `
    <textarea data-tk="harvard-input" rows="3" placeholder="Paste a citation, e.g. Saunders, M. (2019) *Research Methods*..."></textarea>
    <button data-tk="harvard-run" class="btn mt-2 w-full">Check</button>
    <ul data-tk="harvard-results" class="mt-2 space-y-1 text-xs"></ul>
  `;
}

function zoteroHtml() {
  const url = get().step2.zoteroUrl || 'https://www.zotero.org/mylibrary';
  return `
    <a href="${escapeHtml(url)}" target="_blank" rel="noopener" class="btn btn-primary w-full justify-center">Open Zotero</a>
    <p class="text-xs text-ink-soft mt-2">Library URL: ${escapeHtml(url)}</p>
  `;
}

function rqTesterHtml() {
  return `
    <textarea data-tk="rq-input" rows="2" placeholder="Paste your research question…"></textarea>
    <button data-tk="rq-run" class="btn mt-2 w-full">Test</button>
    <ul data-tk="rq-results" class="mt-2 space-y-1 text-xs"></ul>
  `;
}

function coherenceHtml() {
  return `
    <button data-tk="coh-run" class="btn w-full">Check coherence now</button>
    <div data-tk="coh-result" class="mt-2 text-xs"></div>
  `;
}

function mistakesHtml() {
  return `
    <input type="text" data-tk="mistakes-q" placeholder="Search ${MISTAKES.length} mistakes…"/>
    <ul data-tk="mistakes-list" class="mt-2 space-y-2 text-xs max-h-72 overflow-y-auto"></ul>
  `;
}

function notesHtml() {
  const notes = (get().toolkit && get().toolkit.sessionNotes) || Array.from({ length: 12 }, () => '');
  return `
    <div class="space-y-2 max-h-80 overflow-y-auto pr-1">
      ${Array.from({ length: 12 }, (_, i) => i).map((i) => `
        <div>
          <label class="!text-xs !mb-1">Session ${i + 1}</label>
          <textarea data-tk="session-note" data-idx="${i}" rows="2" placeholder="Notes from Session ${i + 1}…" style="min-height:54px;font-size:.8rem;">${escapeHtml(notes[i] || '')}</textarea>
        </div>
      `).join('')}
    </div>
  `;
}

function timelineHtml() {
  return `
    <div class="space-y-2" data-tk="timeline-rows"></div>
    <div data-tk="timeline-chart" class="mt-3"></div>
  `;
}

function wire(host) {
  // Harvard
  const hRun = host.querySelector('[data-tk="harvard-run"]');
  if (hRun) hRun.addEventListener('click', () => {
    const v = host.querySelector('[data-tk="harvard-input"]').value;
    const res = host.querySelector('[data-tk="harvard-results"]');
    res.innerHTML = HARVARD_RULES.map((r) => {
      const ok = r.test(v);
      return `<li class="${ok ? 'text-success' : 'text-warning'}">${ok ? '✓' : '!'} ${escapeHtml(r.label)}</li>`;
    }).join('');
  });

  // RQ tester
  const rqRun = host.querySelector('[data-tk="rq-run"]');
  if (rqRun) rqRun.addEventListener('click', () => {
    const v = host.querySelector('[data-tk="rq-input"]').value.trim();
    const res = host.querySelector('[data-tk="rq-results"]');
    const wordCount = v.split(/\s+/).filter(Boolean).length;
    const qmarks = (v.match(/\?/g) || []).length;
    const nounish = /\b(of|in|among|between|across|within)\b/i.test(v);
    const checks = [
      { ok: qmarks === 1, t: `Exactly one question mark (${qmarks})` },
      { ok: wordCount >= 10 && wordCount <= 30, t: `Length 10–30 words (${wordCount})` },
      { ok: nounish, t: 'References a unit of analysis or context (e.g. "in...", "among...")' },
    ];
    res.innerHTML = checks.map((c) => `<li class="${c.ok ? 'text-success' : 'text-warning'}">${c.ok ? '✓' : '!'} ${escapeHtml(c.t)}</li>`).join('');
  });

  // Coherence
  const cohRun = host.querySelector('[data-tk="coh-run"]');
  if (cohRun) cohRun.addEventListener('click', () => {
    const s = get();
    const paradigm = s.step3.paradigm;
    const method = s.step6.method;
    const approach = s.step3.approach;
    const res = host.querySelector('[data-tk="coh-result"]');
    let light = 'green';
    const messages = [];
    if (!paradigm) {
      light = 'red';
      messages.push('No paradigm set in Step 3.');
    }
    if (paradigm === 'Positivism' && method === 'interview') {
      light = 'amber';
      messages.push('Positivism with interviews can work, but a structured questionnaire is the more typical pairing.');
    }
    if (paradigm === 'Interpretivism' && method === 'survey') {
      light = 'amber';
      messages.push('Interpretivism with a survey is unusual. Consider semi-structured interviews instead.');
    }
    if (paradigm === 'Positivism' && approach === 'inductive') {
      light = 'amber';
      messages.push('Positivism typically pairs with deductive reasoning.');
    }
    if (!messages.length) messages.push('Your paradigm, approach, and method appear coherent.');
    const colour = light === 'green' ? 'text-success' : light === 'amber' ? 'text-warning' : 'text-accent';
    res.innerHTML = `
      <p class="font-medium ${colour}">${light.toUpperCase()}</p>
      <ul class="mt-1 space-y-1">${messages.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
    `;
  });

  // Session notes — autosave each textarea to state
  host.querySelectorAll('[data-tk="session-note"]').forEach((ta) => {
    let t = null;
    ta.addEventListener('input', () => {
      if (t) clearTimeout(t);
      t = setTimeout(() => {
        const idx = parseInt(ta.dataset.idx, 10);
        const arr = ((get().toolkit && get().toolkit.sessionNotes) || []).slice();
        while (arr.length < 12) arr.push('');
        arr[idx] = ta.value;
        setPath('toolkit.sessionNotes', arr);
      }, 250);
    });
  });

  // Reading materials placeholders — prevent navigation
  host.querySelectorAll('[data-tk="reading-saunders"], [data-tk="reading-bell"]').forEach((a) => {
    a.addEventListener('click', (e) => { e.preventDefault(); });
  });

  // Mistakes
  const mq = host.querySelector('[data-tk="mistakes-q"]');
  const ml = host.querySelector('[data-tk="mistakes-list"]');
  function renderMistakes() {
    const q = (mq && mq.value || '').toLowerCase();
    const items = MISTAKES.filter((m) => !q || m.title.toLowerCase().includes(q) || m.body.toLowerCase().includes(q));
    ml.innerHTML = items.map((m) => `
      <li class="p-2 rounded border border-rule bg-parchment-warm">
        <p class="font-medium text-ink">${escapeHtml(m.title)}</p>
        <p class="text-ink-soft mt-1">${escapeHtml(m.body)}</p>
      </li>
    `).join('') || '<li class="text-ink-soft">No matches.</li>';
  }
  if (mq) mq.addEventListener('input', renderMistakes);
  if (ml) renderMistakes();

  // Timeline
  const tlRows = host.querySelector('[data-tk="timeline-rows"]');
  const tlChart = host.querySelector('[data-tk="timeline-chart"]');
  if (tlRows) {
    const milestones = [
      { key: 'proposal', label: 'Proposal submission' },
      { key: 'collection', label: 'Data collection done' },
      { key: 'draft', label: 'Draft complete' },
      { key: 'viva', label: 'Viva' },
    ];
    const current = get().portfolio.timeline || {};
    tlRows.innerHTML = milestones.map((m) => `
      <div>
        <label class="!text-xs">${escapeHtml(m.label)}</label>
        <input type="date" data-tl="${m.key}" value="${escapeHtml(current[m.key] || '')}"/>
      </div>
    `).join('');
    tlRows.querySelectorAll('[data-tl]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const tl = { ...(get().portfolio.timeline || {}) };
        tl[inp.dataset.tl] = inp.value;
        setPath('portfolio.timeline', tl);
        renderTimelineChart();
      });
    });
    function renderTimelineChart() {
      const tl = get().portfolio.timeline || {};
      const items = milestones
        .map((m) => ({ ...m, date: tl[m.key] }))
        .filter((m) => m.date);
      if (!items.length) { tlChart.innerHTML = '<p class="text-xs text-ink-soft">Set at least one date to see the timeline.</p>'; return; }
      items.sort((a, b) => a.date.localeCompare(b.date));
      const min = new Date(items[0].date).getTime();
      const max = new Date(items[items.length - 1].date).getTime();
      const span = max - min || 1;
      tlChart.innerHTML = items.map((m, i) => {
        const left = ((new Date(m.date).getTime() - min) / span) * 100;
        return `
          <div class="relative h-7 text-xs">
            <div class="absolute inset-y-0 left-0 right-0 border-t border-rule top-3"></div>
            <div class="absolute" style="left:calc(${left}% - 5px)">
              <div class="w-2.5 h-2.5 rounded-full bg-accent border border-ink top-2 relative"></div>
              <p class="absolute top-4 left-0 whitespace-nowrap text-ink-soft">${escapeHtml(m.label)} · ${escapeHtml(m.date)}</p>
            </div>
          </div>
          <div class="h-4"></div>
        `;
      }).join('');
    }
    renderTimelineChart();
  }
}

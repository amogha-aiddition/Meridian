// lecturer.js — Cohort overview dashboard for amogha.sudarshan@griffith.ie
import { supabase, isLecturer } from './cloud.js';
import { escapeHtml, openModal, toast, formatDate, refreshIcons } from './ui.js';

let allRows = [];

export async function renderLecturer(container) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user || !isLecturer(session.user.email)) {
    toast('Lecturer access requires signing in with amogha.sudarshan@griffith.ie.');
    location.hash = '#/map';
    return;
  }

  container.innerHTML = `
    <div class="space-y-6">
      <header class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-widest text-accent font-medium mb-1">Lecturer Dashboard</p>
          <h1 class="hero-title text-3xl md:text-4xl">Cohort Research Overview</h1>
          <p class="text-ink-soft text-sm mt-1">Newest accounts appear first. Click any student row to inspect all step sub-elements and portfolio logs.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="lec-refresh" class="btn">Refresh</button>
          <button id="lec-csv" class="btn btn-primary">Export Cohort CSV</button>
        </div>
      </header>

      <!-- Snapshot Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3" id="lec-stats">
        <div class="card p-4">
          <p class="text-xs uppercase tracking-wider text-ink-soft">Total Students</p>
          <p id="stat-total" class="font-serif text-3xl font-semibold mt-1">—</p>
        </div>
        <div class="card p-4">
          <p class="text-xs uppercase tracking-wider text-ink-soft">Active This Month</p>
          <p id="stat-month" class="font-serif text-3xl font-semibold text-success mt-1">—</p>
        </div>
      </div>

      <!-- Search & Filter -->
      <div class="card p-3 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input id="lec-search" type="search" placeholder="Search by student name, email, topic, philosophy, or method…" class="flex-1" />
        <select id="lec-filter" class="sm:w-56">
          <option value="all">All students</option>
          <option value="active-month">Active in last 30 days</option>
          <option value="inactive-month">Inactive &gt; 30 days</option>
          <option value="has-topic">Has topic statement</option>
          <option value="no-topic">Missing topic statement</option>
        </select>
      </div>

      <!-- Main Cohort Table -->
      <div class="card overflow-hidden">
        <div id="lec-table-host" class="overflow-x-auto">
          <p class="p-6 text-sm text-ink-soft">Loading student workspaces…</p>
        </div>
      </div>
    </div>
  `;

  document.getElementById('lec-refresh').addEventListener('click', () => loadRows());
  document.getElementById('lec-csv').addEventListener('click', () => exportCohortCSV());
  document.getElementById('lec-search').addEventListener('input', () => renderTable());
  document.getElementById('lec-filter').addEventListener('change', () => renderTable());

  await loadRows();
}

async function loadRows() {
  const host = document.getElementById('lec-table-host');
  if (host) host.innerHTML = '<p class="p-6 text-sm text-ink-soft">Loading student workspaces…</p>';

  const { data, error } = await supabase
    .from('student_workspaces')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (host) host.innerHTML = `<p class="p-6 text-sm text-accent">Could not load workspaces: ${escapeHtml(error.message)}</p>`;
    return;
  }

  allRows = (data || []).filter((r) => !isLecturer(r.email));
  updateStats();
  renderTable();
}

function isWithin30Days(iso) {
  if (!iso) return false;
  return (Date.now() - new Date(iso).getTime()) <= 30 * 24 * 60 * 60 * 1000;
}

function updateStats() {
  const totalEl = document.getElementById('stat-total');
  const monthEl = document.getElementById('stat-month');
  if (totalEl) totalEl.textContent = String(allRows.length);
  if (monthEl) monthEl.textContent = String(allRows.filter((r) => isWithin30Days(r.updated_at)).length);
}

function displayName(row) {
  if (row.student_name && row.student_name.trim()) return row.student_name.trim();
  const prefix = (row.email || '').split('@')[0];
  return prefix.split('.').map((p) => p ? p.charAt(0).toUpperCase() + p.slice(1) : '').join(' ') || 'Student';
}

function shortDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' });
}

function stepBadge(s, idx) {
  const st = s?.progress?.[idx]?.status || 'locked';
  if (st === 'complete') return '<span class="inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded bg-success/15 text-success">Done</span>';
  if (st === 'active') return '<span class="inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded bg-warning/20 text-ink">Active</span>';
  return '<span class="inline-block px-1.5 py-0.5 text-[10px] rounded bg-parchment-warm text-ink-soft">—</span>';
}

function renderTable() {
  const host = document.getElementById('lec-table-host');
  if (!host) return;

  const q = (document.getElementById('lec-search')?.value || '').trim().toLowerCase();
  const filter = document.getElementById('lec-filter')?.value || 'all';

  const filtered = allRows.filter((row) => {
    const s = row.state_json || {};
    if (filter === 'active-month' && !isWithin30Days(row.updated_at)) return false;
    if (filter === 'inactive-month' && isWithin30Days(row.updated_at)) return false;
    if (filter === 'has-topic' && !(s.topic?.statement || '').trim()) return false;
    if (filter === 'no-topic' && (s.topic?.statement || '').trim()) return false;

    if (!q) return true;
    const hay = [
      displayName(row),
      row.email,
      s.topic?.statement,
      s.step0?.sweetSpot,
      s.step3?.paradigm,
      s.step6?.method,
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });

  if (!filtered.length) {
    host.innerHTML = '<p class="p-6 text-sm text-ink-soft">No matching student records found.</p>';
    return;
  }

  host.innerHTML = `
    <table class="w-full text-left border-collapse text-xs">
      <thead>
        <tr class="border-b border-rule bg-parchment-warm/70 text-[11px] uppercase tracking-wider text-ink-soft">
          <th class="p-3 sticky left-0 bg-parchment-warm z-10 min-w-[180px]">Student</th>
          <th class="p-3 min-w-[110px]">Joined / Active</th>
          <th class="p-3 min-w-[210px]">Topic Statement</th>
          <th class="p-3 min-w-[150px]">S0 · Venn &amp; Sweet Spot</th>
          <th class="p-3 min-w-[140px]">S1 · RQ &amp; Scope</th>
          <th class="p-3 min-w-[130px]">S2 · Lit Review</th>
          <th class="p-3 min-w-[160px]">S3 · Philosophy</th>
          <th class="p-3 min-w-[140px]">S4 · Design</th>
          <th class="p-3 min-w-[120px]">S5 · Ethics</th>
          <th class="p-3 min-w-[140px]">S6 · Method</th>
          <th class="p-3 min-w-[120px]">S7 · Analysis</th>
          <th class="p-3 min-w-[120px]">S8 · Drafts</th>
          <th class="p-3 min-w-[120px]">S9 · Proposal</th>
          <th class="p-3 text-right">Details</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-rule/60">
        ${filtered.map((row) => {
          const s = row.state_json || {};
          const litCount = (s.step2?.litRows || []).filter((r) => r.citation || r.findings).length;
          const ethicsCount = Object.values(s.step5?.ethicsChecks || {}).filter(Boolean).length;
          const propCount = Object.values(s.step9?.proposalChecks || {}).filter(Boolean).length;
          const draftCount = (s.portfolio?.drafts || []).length;

          return `
            <tr data-user-id="${escapeHtml(row.user_id)}" class="hover:bg-white2 cursor-pointer transition">
              <td class="p-3 sticky left-0 bg-parchment hover:bg-white2 z-10 align-top">
                <div class="font-semibold text-ink text-sm">${escapeHtml(displayName(row))}</div>
                <div class="text-[11px] text-ink-soft break-all">${escapeHtml(row.email)}</div>
              </td>
              <td class="p-3 align-top text-ink-soft">
                <div><span class="text-[10px] uppercase">Joined:</span> ${shortDate(row.created_at)}</div>
                <div class="mt-0.5"><span class="text-[10px] uppercase">Edited:</span> ${shortDate(row.updated_at)}</div>
              </td>
              <td class="p-3 align-top">
                <p class="line-clamp-3 text-ink">${escapeHtml(s.topic?.statement) || '<span class="text-ink-soft italic">Not set</span>'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 0)}
                <p class="mt-1 line-clamp-2 text-ink-soft">${escapeHtml(s.step0?.sweetSpot) || '—'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 1)}
                <p class="mt-1 line-clamp-2 text-ink-soft">${escapeHtml(s.step1?.questionType) || '—'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 2)}
                <p class="mt-1 text-ink-soft">${litCount} source${litCount === 1 ? '' : 's'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 3)}
                <div class="mt-1 font-medium text-ink">${escapeHtml(s.step3?.paradigm) || '—'}</div>
                <div class="text-[11px] text-ink-soft">${escapeHtml(s.step3?.approach) || ''}</div>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 4)}
                <p class="mt-1 line-clamp-2 text-ink-soft">${escapeHtml(s.step4?.rq) || '—'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 5)}
                <p class="mt-1 text-ink-soft">${ethicsCount}/12 checks</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 6)}
                <p class="mt-1 line-clamp-2 text-ink-soft">${escapeHtml(s.step6?.method) || '—'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 7)}
                <p class="mt-1 line-clamp-2 text-ink-soft">${escapeHtml(s.step7?.pathway) || '—'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 8)}
                <p class="mt-1 text-ink-soft">${draftCount} draft${draftCount === 1 ? '' : 's'}</p>
              </td>
              <td class="p-3 align-top">
                ${stepBadge(s, 9)}
                <p class="mt-1 text-ink-soft">${propCount}/11 checks</p>
              </td>
              <td class="p-3 align-top text-right">
                <button class="btn text-xs py-1 px-2.5">Inspect</button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;

  host.querySelectorAll('tbody tr[data-user-id]').forEach((tr) => {
    tr.addEventListener('click', () => {
      const row = allRows.find((r) => r.user_id === tr.dataset.userId);
      if (row) openStudentModal(row);
    });
  });

  refreshIcons();
}

function openStudentModal(row) {
  const s = row.state_json || {};
  const litRows = (s.step2?.litRows || []).filter((r) => r.citation || r.findings);
  const aiRows = s.portfolio?.aiDialogues || [];
  const decRows = s.portfolio?.decisions || [];
  const drafts = s.portfolio?.drafts || [];
  const journal = s.portfolio?.journal || [];

  openModal(`
    <div class="space-y-5 text-sm">
      <div class="flex items-start justify-between gap-4 border-b border-rule pb-4">
        <div>
          <p class="text-xs uppercase tracking-widest text-accent font-medium">Student Portfolio Breakdown</p>
          <h2 class="font-serif text-2xl font-semibold mt-0.5">${escapeHtml(displayName(row))}</h2>
          <p class="text-xs text-ink-soft">${escapeHtml(row.email)} · Joined ${formatDate(row.created_at)} · Last active ${formatDate(row.updated_at)}</p>
        </div>
        <div class="flex gap-2">
          <button onclick="window.print()" class="btn text-xs">Print</button>
          <button class="btn btn-ghost text-xs" data-close-modal>Close</button>
        </div>
      </div>

      <div class="p-3 rounded bg-parchment-warm border border-rule">
        <span class="text-xs uppercase tracking-wider text-ink-soft block">Research Topic Statement</span>
        <p class="font-serif text-base mt-1">${escapeHtml(s.topic?.statement) || 'Not set yet.'}</p>
      </div>

      <!-- Step 0 -->
      <details class="accordion" open>
        <summary><span>Step 0 — Topic &amp; Venn Diagram ${stepBadge(s, 0)}</span></summary>
        <div class="body grid md:grid-cols-2 gap-3">
          <div><strong>1. Personal interest:</strong><p class="text-ink-soft">${escapeHtml(s.step0?.personal) || '—'}</p></div>
          <div><strong>2. Workplace problem:</strong><p class="text-ink-soft">${escapeHtml(s.step0?.workplace) || '—'}</p></div>
          <div><strong>3. Academic gap:</strong><p class="text-ink-soft">${escapeHtml(s.step0?.academic) || '—'}</p></div>
          <div><strong>Sweet spot (intersection):</strong><p class="text-ink">${escapeHtml(s.step0?.sweetSpot) || '—'}</p></div>
        </div>
      </details>

      <!-- Step 1 -->
      <details class="accordion" open>
        <summary><span>Step 1 — Research Question &amp; SMART ${stepBadge(s, 1)}</span></summary>
        <div class="body space-y-2">
          <p><strong>Question type:</strong> ${escapeHtml(s.step1?.questionType) || '—'} · <strong>Scope (Goldilocks):</strong> ${escapeHtml(s.step1?.goldilocks) || '—'}</p>
          <div class="grid md:grid-cols-2 gap-2 text-xs">
            <div><strong>Specific:</strong> ${escapeHtml(s.step1?.smart?.specific) || '—'}</div>
            <div><strong>Measurable:</strong> ${escapeHtml(s.step1?.smart?.measurable) || '—'}</div>
            <div><strong>Achievable:</strong> ${escapeHtml(s.step1?.smart?.achievable) || '—'}</div>
            <div><strong>Relevant:</strong> ${escapeHtml(s.step1?.smart?.relevant) || '—'}</div>
            <div><strong>Time-bound:</strong> ${escapeHtml(s.step1?.smart?.timeBound) || '—'}</div>
          </div>
        </div>
      </details>

      <!-- Step 2 -->
      <details class="accordion" open>
        <summary><span>Step 2 — Literature Review (${litRows.length} sources) ${stepBadge(s, 2)}</span></summary>
        <div class="body space-y-3">
          ${litRows.length ? `
            <div class="overflow-x-auto">
              <table class="lit-table text-xs">
                <thead><tr><th>Citation</th><th>Year</th><th>Philosophy</th><th>Theory</th><th>Findings</th><th>Gap</th><th>Relevance</th></tr></thead>
                <tbody>
                  ${litRows.map((r) => `<tr>
                    <td>${escapeHtml(r.citation)}</td><td>${escapeHtml(r.year)}</td><td>${escapeHtml(r.philosophy)}</td>
                    <td>${escapeHtml(r.theory)}</td><td>${escapeHtml(r.findings)}</td><td>${escapeHtml(r.gap)}</td><td>${escapeHtml(r.relevance)}</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>` : '<p class="text-ink-soft">No sources catalogued yet.</p>'}
        </div>
      </details>

      <!-- Step 3 -->
      <details class="accordion" open>
        <summary><span>Step 3 — Research Philosophy &amp; Onion ${stepBadge(s, 3)}</span></summary>
        <div class="body space-y-2">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
            <div><strong>Ontology:</strong> ${escapeHtml(s.step3?.ontology) || '—'}</div>
            <div><strong>Epistemology:</strong> ${escapeHtml(s.step3?.epistemology) || '—'}</div>
            <div><strong>Axiology:</strong> ${escapeHtml(s.step3?.axiology) || '—'}</div>
            <div><strong>Paradigm:</strong> ${escapeHtml(s.step3?.paradigm) || '—'}</div>
            <div><strong>Approach:</strong> ${escapeHtml(s.step3?.approach) || '—'}</div>
          </div>
          <div><strong>Philosophy statement:</strong><p class="font-serif mt-1">${escapeHtml(s.step3?.statement) || '—'}</p></div>
        </div>
      </details>

      <!-- Step 4 -->
      <details class="accordion" open>
        <summary><span>Step 4 — Research Design Summary ${stepBadge(s, 4)}</span></summary>
        <div class="body space-y-1">
          <p><strong>Idea:</strong> ${escapeHtml(s.step4?.idea) || '—'}</p>
          <p><strong>Philosophy alignment:</strong> ${escapeHtml(s.step4?.philosophy) || '—'}</p>
          <p><strong>Research question:</strong> ${escapeHtml(s.step4?.rq) || '—'}</p>
          <p><strong>Methodology:</strong> ${escapeHtml(s.step4?.methodology) || '—'}</p>
          <p><strong>Plan:</strong> ${escapeHtml(s.step4?.plan) || '—'}</p>
        </div>
      </details>

      <!-- Step 5 & 6 & 7 -->
      <details class="accordion" open>
        <summary><span>Steps 5–7 — Ethics, Method &amp; Analysis ${stepBadge(s, 6)}</span></summary>
        <div class="body space-y-2">
          <p><strong>Ethics checklist:</strong> ${Object.values(s.step5?.ethicsChecks || {}).filter(Boolean).length}/12 completed</p>
          <p><strong>Chosen method:</strong> ${escapeHtml(s.step6?.method) || '—'} · <strong>Sample size plan:</strong> ${escapeHtml(s.step6?.sampleSize) || '—'}</p>
          <p><strong>Analysis pathway:</strong> ${escapeHtml(s.step7?.pathway) || '—'}</p>
          ${s.step7?.notes ? `<p><strong>Analysis notes:</strong> ${escapeHtml(s.step7.notes)}</p>` : ''}
        </div>
      </details>

      <!-- Step 8 & 9 & Portfolio Logs -->
      <details class="accordion">
        <summary><span>Steps 8–9 &amp; Portfolio Logs (Drafts: ${drafts.length}, AI: ${aiRows.length}, Decisions: ${decRows.length}, Journal: ${journal.length})</span></summary>
        <div class="body space-y-3">
          <p><strong>Proposal checklist:</strong> ${Object.values(s.step9?.proposalChecks || {}).filter(Boolean).length}/11 completed</p>
          ${drafts.map((d) => `
            <div class="card p-2">
              <p class="text-xs text-ink-soft">Draft v${d.version} · ${escapeHtml(d.section)}</p>
              <pre class="whitespace-pre-wrap font-mono text-xs mt-1">${escapeHtml(d.body)}</pre>
            </div>
          `).join('')}
          ${journal.length ? `<div><strong>Reflective journal:</strong><ul class="list-disc pl-5 mt-1 space-y-1">${journal.map((j) => `<li>Session ${escapeHtml(j.sessionRef)}: ${escapeHtml(j.entry)}</li>`).join('')}</ul></div>` : ''}
        </div>
      </details>
    </div>
  `);
}

function exportCohortCSV() {
  if (!allRows.length) {
    toast('No student records to export.');
    return;
  }

  const headers = [
    'Name', 'Email', 'Joined', 'Last Active', 'Completed Steps',
    'Topic Statement',
    'S0 Personal', 'S0 Workplace', 'S0 Academic', 'S0 Sweet Spot',
    'S1 Question Type', 'S1 Scope',
    'S2 Sources Count',
    'S3 Ontology', 'S3 Epistemology', 'S3 Axiology', 'S3 Paradigm', 'S3 Approach', 'S3 Statement',
    'S4 RQ', 'S4 Methodology', 'S4 Plan',
    'S5 Ethics Checks (/12)',
    'S6 Method', 'S6 Sample Size',
    'S7 Analysis Pathway',
    'S8 Drafts Count',
    'S9 Proposal Checks (/11)',
  ];

  const csvRows = [headers.join(',')];
  for (const row of allRows) {
    const s = row.state_json || {};
    const litCount = (s.step2?.litRows || []).filter((r) => r.citation || r.findings).length;
    const ethicsCount = Object.values(s.step5?.ethicsChecks || {}).filter(Boolean).length;
    const propCount = Object.values(s.step9?.proposalChecks || {}).filter(Boolean).length;

    const vals = [
      displayName(row),
      row.email,
      row.created_at || '',
      row.updated_at || '',
      row.completed_steps || '',
      s.topic?.statement || '',
      s.step0?.personal || '',
      s.step0?.workplace || '',
      s.step0?.academic || '',
      s.step0?.sweetSpot || '',
      s.step1?.questionType || '',
      s.step1?.goldilocks || '',
      String(litCount),
      s.step3?.ontology || '',
      s.step3?.epistemology || '',
      s.step3?.axiology || '',
      s.step3?.paradigm || '',
      s.step3?.approach || '',
      s.step3?.statement || '',
      s.step4?.rq || '',
      s.step4?.methodology || '',
      s.step4?.plan || '',
      String(ethicsCount),
      s.step6?.method || '',
      s.step6?.sampleSize || '',
      s.step7?.pathway || '',
      String((s.portfolio?.drafts || []).length),
      String(propCount),
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`);

    csvRows.push(vals.join(','));
  }

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `meridian-cohort-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Exported cohort CSV.');
}

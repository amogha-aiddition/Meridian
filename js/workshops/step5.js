// Step 5 — Negotiate Access & Address Ethics
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml, openModal } from '../ui.js';

const ETHICS = [
  { key: 'consent', label: 'Informed consent',
    info: 'Participants are told the purpose, procedures, risks, benefits, and their right to withdraw — in writing, in plain language.' },
  { key: 'confidentiality', label: 'Confidentiality',
    info: 'Identifying information is kept separate from data and is not disclosed beyond the research team.' },
  { key: 'dataStorage', label: 'Secure data storage',
    info: 'Encrypted at rest, password-protected, on a Griffith-approved drive; no personal devices for raw data.' },
  { key: 'withdraw', label: 'Right to withdraw',
    info: 'Participants may withdraw at any time, without penalty, including after data is collected — up to your stated cut-off.' },
  { key: 'anonymity', label: 'Anonymity',
    info: 'Names and identifiers are replaced with pseudonyms or codes in transcripts and reports.' },
  { key: 'debriefing', label: 'Debriefing',
    info: 'Participants receive a summary of the study and contact details for follow-up questions.' },
  { key: 'vulnerable', label: 'Vulnerable participants',
    info: 'If recruiting minors, patients, or other vulnerable groups, additional safeguards and committee scrutiny apply.' },
  { key: 'committee', label: 'Ethics committee approval',
    info: 'Submitted and approved by Griffith\'s ethics committee before any data collection begins.' },
  { key: 'sensitive', label: 'Sensitive topics protocol',
    info: 'For sensitive areas (trauma, mental health, illegal activity), a distress protocol and support resources are documented.' },
  { key: 'retention', label: 'Data retention period',
    info: 'Stated explicitly (e.g. destroyed 12 months after dissertation defense) and aligned with Griffith policy.' },
  { key: 'gdpr', label: 'GDPR compliance',
    info: 'Lawful basis, data minimisation, and subject rights (access, erasure) are documented in the participant information sheet.' },
  { key: 'conflict', label: 'Conflict of interest declared',
    info: 'Researcher\'s role, employer, or relationships that might bias the study are disclosed in the proposal.' },
];

export function render(container) {
  const s = get().step5;

  container.innerHTML = workshopShell(5, `
    <section class="card">
      <h2 class="font-serif text-lg font-semibold mb-1">Ethics checklist (Griffith)</h2>
      <p class="text-sm text-ink-soft mb-4">Tick each one as you address it. Hover the (i) for guidance.</p>
      <ul class="grid md:grid-cols-2 gap-2" id="ethics-list"></ul>
    </section>

    <section class="card">
      <div class="flex items-center justify-between gap-3 flex-wrap mb-2">
        <h2 class="font-serif text-lg font-semibold">Gatekeeper letter</h2>
        <button id="reset-letter" class="btn btn-ghost text-sm">Reset to template</button>
      </div>
      <p class="text-sm text-ink-soft mb-3">Edit in place. Replace bracketed placeholders.</p>
      <textarea id="gatekeeper" rows="14" class="font-mono !text-sm">${escapeHtml(s.gatekeeperDraft)}</textarea>
    </section>

    <section class="card">
      <div class="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 class="font-serif text-lg font-semibold">Consent form</h2>
          <p class="text-sm text-ink-soft">Generate a printable consent form pre-filled with your topic.</p>
        </div>
        <button id="gen-consent" class="btn btn-primary">Generate consent form</button>
      </div>
    </section>
  `);

  const list = document.getElementById('ethics-list');
  ETHICS.forEach((e) => {
    const li = document.createElement('li');
    li.className = 'flex items-start gap-2 p-2.5 rounded-lg border border-rule bg-white2';
    li.innerHTML = `
      <input type="checkbox" id="ec-${e.key}" ${s.ethicsChecks[e.key] ? 'checked' : ''} class="mt-1"/>
      <label for="ec-${e.key}" class="!mb-0 flex-1 cursor-pointer">
        <span class="text-sm text-ink font-medium">${escapeHtml(e.label)}</span>
      </label>
      <button class="btn btn-ghost !p-1 !text-ink-soft" aria-label="Info: ${escapeHtml(e.label)}" title="${escapeHtml(e.info)}">i</button>
    `;
    li.querySelector('input').addEventListener('change', (ev) => {
      setPath(`step5.ethicsChecks.${e.key}`, ev.target.checked);
    });
    list.appendChild(li);
  });

  const gate = document.getElementById('gatekeeper');
  gate.addEventListener('input', () => setPath('step5.gatekeeperDraft', gate.value));
  document.getElementById('reset-letter').addEventListener('click', () => {
    if (!confirm('Reset gatekeeper letter to the default template?')) return;
    setPath('step5.gatekeeperDraft', defaultLetter());
    gate.value = defaultLetter();
  });

  document.getElementById('gen-consent').addEventListener('click', renderConsentModal);

  wireCompletion(5, () => {
    const checks = get().step5.ethicsChecks;
    const done = Object.values(checks).filter(Boolean).length;
    return `Ethics: ${done}/${ETHICS.length} addressed`;
  });
}

function defaultLetter() {
  return `Dear [Name],

I am a postgraduate student at Griffith College undertaking the Business Research Methods module. As part of my dissertation research on [topic], I would like to request your permission to [interview your staff / distribute a short survey / observe a process] at [organisation].

The study has been reviewed against Griffith College's research ethics guidelines. All participants will be fully briefed, participation is voluntary, responses will be anonymised, and any organisational detail will be reported only with your consent. Data will be stored securely and destroyed [retention period] after completion.

I am happy to share the participant information sheet, consent form and a summary of my findings with you. I would be most grateful if we could arrange a brief call at your convenience to discuss.

Kind regards,
[Your name]
Griffith College`;
}

function renderConsentModal() {
  const v = get();
  const topic = v.topic.statement || '[topic]';
  const html = `
    <div>
      <div class="flex items-start justify-between mb-4 print:hidden">
        <h2 class="hero-title text-2xl">Participant consent form</h2>
        <div class="flex gap-2">
          <button class="btn" onclick="window.print()">Print to PDF</button>
          <button class="btn btn-ghost" data-close-modal>Close</button>
        </div>
      </div>
      <div class="prose max-w-none text-sm space-y-3">
        <p><strong>Study title:</strong> ${escapeHtml(topic)}</p>
        <p><strong>Researcher:</strong> [Your name], Griffith College, MSc candidate.</p>
        <p><strong>Purpose:</strong> [Brief plain-language description of why the study is being done and what you will be asked.]</p>
        <p><strong>What participation involves:</strong> A [interview / survey / observation] taking approximately [duration]. Audio may be recorded with your permission.</p>
        <p><strong>Voluntary participation and withdrawal:</strong> You may stop at any time without giving a reason. You may withdraw your data within [N] days of participation by emailing the researcher.</p>
        <p><strong>Confidentiality and anonymity:</strong> Your responses will be anonymised. Direct quotations will be attributed by a pseudonym only. Identifying details will be removed.</p>
        <p><strong>Data storage:</strong> Data is stored on encrypted Griffith-approved storage, destroyed [retention period] after completion of the dissertation.</p>
        <p><strong>GDPR:</strong> The lawful basis for processing your data is consent. You have the right to access, rectify, or erase your data by contacting the researcher.</p>
        <p><strong>Contact:</strong> [Your email] · Supervisor [Supervisor name and email] · Griffith Ethics Officer [contact].</p>
        <hr/>
        <p>I confirm that I have read and understood the above and consent to participate in this study.</p>
        <p>Signed: __________________________  Name: __________________________  Date: ____________</p>
      </div>
    </div>
  `;
  openModal(html, { large: true });
}

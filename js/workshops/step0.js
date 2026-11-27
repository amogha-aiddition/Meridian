// Step 0 — The Wish to Do Research
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml } from '../ui.js';

export function render(container) {
  const s = get().step0;
  container.innerHTML = workshopShell(0, `
    <section class="grid md:grid-cols-3 gap-4">
      <div class="card">
        <label>Personal interest</label>
        <textarea id="s0-personal" placeholder="What about this topic genuinely interests you?">${escapeHtml(s.personal)}</textarea>
        <p class="text-xs text-ink-soft mt-2">Why does this matter to you, beyond a grade?</p>
      </div>
      <div class="card">
        <label>Workplace problem</label>
        <textarea id="s0-workplace" placeholder="A real problem you've seen — at work, in industry, or in your community.">${escapeHtml(s.workplace)}</textarea>
        <p class="text-xs text-ink-soft mt-2">Where does the friction live?</p>
      </div>
      <div class="card">
        <label>Academic gap</label>
        <textarea id="s0-academic" placeholder="What does the literature not yet answer about this problem?">${escapeHtml(s.academic)}</textarea>
        <p class="text-xs text-ink-soft mt-2">A first hunch — sharpen it in Step 2.</p>
      </div>
    </section>

    <section class="grid md:grid-cols-2 gap-4 items-start">
      <div class="card card-tinted">
        <label>Sweet spot — your research topic statement</label>
        <textarea id="s0-sweet" rows="4" placeholder="One sentence: the topic where all three circles overlap.">${escapeHtml(s.sweetSpot)}</textarea>
        <p class="text-xs text-ink-soft mt-2">This becomes the topic statement at the top of every page.</p>
      </div>
      <div class="card flex flex-col items-center">
        <svg id="venn" viewBox="0 0 320 280" width="100%" style="max-width:340px;" aria-label="Three-circle Venn diagram showing the sweet spot">
          <circle class="venn-circle" cx="110" cy="110" r="80" fill="#B8442A"/>
          <circle class="venn-circle" cx="210" cy="110" r="80" fill="#4A6B3F"/>
          <circle class="venn-circle" cx="160" cy="190" r="80" fill="#C68A2E"/>
          <text x="60"  y="60"  font-family="Inter" font-size="11" fill="#3A4A5C" id="venn-personal">Personal</text>
          <text x="250" y="60"  font-family="Inter" font-size="11" fill="#3A4A5C" id="venn-workplace" text-anchor="end">Workplace</text>
          <text x="160" y="270" font-family="Inter" font-size="11" fill="#3A4A5C" id="venn-academic" text-anchor="middle">Academic</text>
          <text x="160" y="148" font-family="Fraunces" font-weight="600" font-size="13" fill="#14202B" id="venn-sweet" text-anchor="middle">Sweet spot</text>
        </svg>
        <p class="text-xs text-ink-soft mt-2 text-center">Each circle's label updates as you type.</p>
      </div>
    </section>
  `);

  const personal = document.getElementById('s0-personal');
  const workplace = document.getElementById('s0-workplace');
  const academic = document.getElementById('s0-academic');
  const sweet = document.getElementById('s0-sweet');

  const vP = document.getElementById('venn-personal');
  const vW = document.getElementById('venn-workplace');
  const vA = document.getElementById('venn-academic');
  const vS = document.getElementById('venn-sweet');

  function trim(s, n = 18) { return s ? (s.length > n ? s.slice(0, n - 1) + '…' : s) : ''; }

  personal.addEventListener('input', () => {
    setPath('step0.personal', personal.value);
    vP.textContent = trim(personal.value) || 'Personal';
  });
  workplace.addEventListener('input', () => {
    setPath('step0.workplace', workplace.value);
    vW.textContent = trim(workplace.value) || 'Workplace';
  });
  academic.addEventListener('input', () => {
    setPath('step0.academic', academic.value);
    vA.textContent = trim(academic.value) || 'Academic';
  });
  sweet.addEventListener('input', () => {
    setPath('step0.sweetSpot', sweet.value);
    vS.textContent = trim(sweet.value, 22) || 'Sweet spot';
    // also push to global topic statement
    setPath('topic.statement', sweet.value);
    setPath('topic.lastEdited', new Date().toISOString());
    const headerInput = document.getElementById('topic-input');
    if (headerInput) headerInput.value = sweet.value;
  });

  // initial venn labels
  vP.textContent = trim(s.personal) || 'Personal';
  vW.textContent = trim(s.workplace) || 'Workplace';
  vA.textContent = trim(s.academic) || 'Academic';
  vS.textContent = trim(s.sweetSpot, 22) || 'Sweet spot';

  wireCompletion(0, () => get().step0.sweetSpot || 'Topic sweet spot identified.');
}

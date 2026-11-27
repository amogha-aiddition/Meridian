// Step 7 — Analyse Your Data
import { get, setPath } from '../state.js';
import { workshopShell, wireCompletion } from './_shell.js';
import { escapeHtml } from '../ui.js';

const QUANT = `
<h3 class="font-serif text-lg font-semibold mb-2">Descriptive first, inferential second</h3>
<p class="text-sm mb-3">Always present means, standard deviations and distributions before testing. Skewness > |1| is your warning to consider non-parametric alternatives.</p>

<h3 class="font-serif text-lg font-semibold mb-2 mt-4">ANOVA</h3>
<p class="text-sm mb-2">Tests whether the means of three or more groups differ. The F-statistic compares between-group variance to within-group variance: a large F with a small p suggests at least one group differs.</p>
<ul class="text-sm list-disc pl-5 space-y-1">
  <li><strong>F = MS<sub>between</sub> / MS<sub>within</sub></strong> — interpret alongside effect size (η², partial η²).</li>
  <li>Assumptions: normality within groups, homogeneity of variance (Levene\'s test), independence.</li>
  <li>If significant, run a post-hoc (Tukey HSD or Bonferroni) to locate the difference.</li>
  <li>Report degrees of freedom: F(df<sub>between</sub>, df<sub>within</sub>) = X, p = Y, η² = Z.</li>
</ul>

<h3 class="font-serif text-lg font-semibold mb-2 mt-4">Regression</h3>
<p class="text-sm mb-2">Models the relationship between one or more predictors and a continuous outcome. Coefficients tell you the expected change in Y for a 1-unit change in X, holding others constant.</p>
<ul class="text-sm list-disc pl-5 space-y-1">
  <li>Check linearity, no multicollinearity (VIF &lt; 5), homoscedasticity, normal residuals.</li>
  <li>Report β (or B), SE, t, p, and R² (and adjusted R² for multiple predictors).</li>
  <li>Standardised coefficients let you compare predictors on the same scale.</li>
  <li>For categorical predictors, use dummy coding.</li>
</ul>

<h3 class="font-serif text-lg font-semibold mb-2 mt-4">Interpreting the F-statistic</h3>
<p class="text-sm">A significant F by itself only says "the groups differ somewhere." Always pair it with:</p>
<ul class="text-sm list-disc pl-5 space-y-1">
  <li>Effect size (η² small=.01, medium=.06, large=.14).</li>
  <li>Post-hoc comparisons to pinpoint which groups differ.</li>
  <li>Confidence intervals around the means.</li>
</ul>
`;

const QUAL = `
<h3 class="font-serif text-lg font-semibold mb-2">Reflexive thematic analysis — Braun and Clarke (6 phases)</h3>
<ol class="text-sm list-decimal pl-5 space-y-1">
  <li><strong>Familiarisation</strong> — read transcripts repeatedly, note first impressions.</li>
  <li><strong>Generating initial codes</strong> — code line-by-line, stay open.</li>
  <li><strong>Searching for themes</strong> — cluster codes into candidate themes.</li>
  <li><strong>Reviewing themes</strong> — check themes against codes and the whole dataset.</li>
  <li><strong>Defining and naming themes</strong> — write a one-sentence definition of each.</li>
  <li><strong>Producing the report</strong> — weave quotations and analysis together.</li>
</ol>

<h3 class="font-serif text-lg font-semibold mt-4 mb-2">Coding levels</h3>
<ul class="text-sm list-disc pl-5 space-y-1">
  <li><strong>Semantic codes</strong> — what is explicitly said.</li>
  <li><strong>Latent codes</strong> — underlying ideas, assumptions, ideologies.</li>
</ul>

<h3 class="font-serif text-lg font-semibold mt-4 mb-2">Triangulation types (Denzin)</h3>
<ul class="text-sm list-disc pl-5 space-y-1">
  <li><strong>Data triangulation</strong> — multiple sources, times, persons.</li>
  <li><strong>Investigator triangulation</strong> — multiple coders.</li>
  <li><strong>Theory triangulation</strong> — multiple theoretical lenses.</li>
  <li><strong>Methodological triangulation</strong> — multiple methods.</li>
</ul>

<h3 class="font-serif text-lg font-semibold mt-4 mb-2">Trustworthiness — Guba and Lincoln</h3>
<ul class="text-sm list-disc pl-5 space-y-1">
  <li><strong>Credibility</strong> — does the account ring true? Member checks, prolonged engagement.</li>
  <li><strong>Transferability</strong> — thick description so readers can judge fit to their context.</li>
  <li><strong>Dependability</strong> — audit trail of decisions; another coder could reproduce the process.</li>
  <li><strong>Confirmability</strong> — findings shaped by data, not researcher bias; reflexivity journal.</li>
</ul>
`;

export function render(container) {
  const s = get().step7;

  container.innerHTML = workshopShell(7, `
    <section>
      <h2 class="font-serif text-lg font-semibold mb-3">Which pathway?</h2>
      <div class="grid sm:grid-cols-2 gap-3">
        <button class="method-card ${s.pathway === 'quant' ? 'active' : ''}" data-pw="quant">
          <p class="font-serif text-lg font-semibold">Quantitative</p>
          <p class="text-sm text-ink-soft mt-1">ANOVA, regression, F-statistic — for measured, numeric data.</p>
        </button>
        <button class="method-card ${s.pathway === 'qual' ? 'active' : ''}" data-pw="qual">
          <p class="font-serif text-lg font-semibold">Qualitative</p>
          <p class="text-sm text-ink-soft mt-1">Thematic analysis, coding, triangulation — for meaning-rich data.</p>
        </button>
      </div>
    </section>

    <section id="path-panel" class="card hidden"></section>

    <section class="card">
      <label>Your analysis notes</label>
      <textarea id="s7-notes" rows="5">${escapeHtml(s.notes || '')}</textarea>
    </section>
  `);

  document.querySelectorAll('[data-pw]').forEach((b) => {
    b.addEventListener('click', () => {
      setPath('step7.pathway', b.dataset.pw);
      document.querySelectorAll('[data-pw]').forEach((bb) => bb.classList.remove('active'));
      b.classList.add('active');
      renderPath(b.dataset.pw);
    });
  });

  if (s.pathway) renderPath(s.pathway);

  document.getElementById('s7-notes').addEventListener('input', (e) => setPath('step7.notes', e.target.value));

  wireCompletion(7, () => {
    const v = get().step7;
    return v.pathway === 'quant' ? 'Quantitative analysis plan'
         : v.pathway === 'qual'  ? 'Qualitative analysis plan'
         : 'Analysis pathway not selected';
  });
}

function renderPath(pw) {
  const panel = document.getElementById('path-panel');
  panel.classList.remove('hidden');
  panel.innerHTML = pw === 'quant' ? QUANT : QUAL;
}

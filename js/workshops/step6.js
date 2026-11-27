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
    sample: 'Qualitative — aim for theoretical saturation; it depends on heterogeneity of participants and depth of construct. Pilot at least one.',
    template: `ORDER OF THE QUESTIONS — For qualitative data (for interviews)

1. Warm-up / Orienting Questions (Build Rapport & Set Context)
   - “Can you tell me a little about yourself and your experience with [research topic]?”
   - “How did you first become involved with [topic]?”

2. Grand Tour Questions (Broad Exploration)
   - “Can you walk me through a typical day where you engage with [topic]?”
   - “Can you describe a situation where [key issue] played a major role?”

3. Core Questions (Deep Exploration)
   - “How do you perceive [key issue] in your work/life?”
   - “What challenges do you face when dealing with [topic]?”
   - Probing Follow-ups: “Can you elaborate on that?” “What do you mean by that?” “Can you give me a specific example?”

4. Contrast Questions (Encouraging Comparisons)
   - “How does this experience compare to your past experiences?”
   - “Has your perspective on this changed over time? If so, how?”

5. Reorienting Questions (Refocusing or Redirecting)
   - “Earlier, you mentioned [X]. How does that relate to [Y]?”
   - “If you had to explain this to someone unfamiliar with the topic, how would you describe it?”

6. Doorknob Question (Final Unexpected Insight)
   - “Before we finish, is there anything important I haven’t asked that you think I should know?”
   - “If you could change one thing about [topic], what would it be and why?”

7. Debriefing Questions (Closing & Reflection)
   - “How did you feel about this interview?”
   - “Do you have any final thoughts or questions for me?”

<em>You don't have to ask all of these questions, ask the ones that are most relevant and required during the interview.</em>`,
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
    template: `DEDUCTIVE METHODS
1. Find your theory
   - Select established theory/framework
   - Draw your study from prior literature
   - Hypothesise (in 2 steps)
2. Add or remove constructs
   - Refine model: Include/exclude variables
   - Adapt theory to research context
   - Modify constructs for precision
3. Identify the scale / questions / items
   - Design measures/tests for hypotheses
   - Proceed with structured instruments
4. Begin data collection
   - Obtain ethical approval from the School
   - Create your survey (think of the order and type of the questions)
   - Send out your survey (think of LinkedIn, emails, acquaintances, colleagues, friends, lecturers — TARGET INFORMANTS / survey takers / "answerers" :) )
5. Analyse the data (in several steps, discussed in the next session)
   - First the data identification and cleaning, visualisation (in 5 steps)
   - Then the hypothesis testing

QUANTITATIVE METHODS STEPS (DATA PREPARATION)
For both quant methods (survey and experiment), follow the same data prep:
  a. Identify the type of data
  b. Summarise the data
  c. Visualise
  d. Check for missing values
  e. Remove outliers

SURVEY DATA ANALYSIS
  Step 1: Confirmatory Factor Analysis (build cumulative factor for each construct)
  Step 2: Correlation test
  Step 3: Check for normality of residuals
  Step 4: Regression
  Step 5: Interpret your results!`,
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
    template: `DEDUCTIVE METHODS
1. Find your theory
   - Select established theory/framework
   - Draw your study from prior literature
   - Hypothesise (in 2 steps)
2. Add or remove constructs
   - Refine model: Include/exclude variables
   - Adapt theory to research context
   - Modify constructs for precision
3. Identify the scale / questions / items
   - Design measures/tests for hypotheses
   - Proceed with structured instruments
4. Begin data collection
   - Obtain ethical approval from the School
   - Set up conditions, randomisation procedure, and manipulation check
   - Recruit participants and run the experiment
5. Analyse the data (in several steps, discussed in the next session)
   - First the data identification and cleaning, visualisation (in 5 steps)
   - Then the hypothesis testing

QUANTITATIVE METHODS STEPS (DATA PREPARATION)
For both quant methods (survey and experiment), follow the same data prep:
  a. Identify the type of data
  b. Summarise the data
  c. Visualise
  d. Check for missing values
  e. Remove outliers

EXPERIMENT SET UP
  - Objective
  - Hypotheses
  - IV and DV
  - Internal and external validity
  - Control variables
  - Manipulation conditions
  - Measure the difference

EXPERIMENT DATA ANALYSIS
  Step 1: Confirmatory Factor Analysis (CFA)
    - Run a CFA on each multi-item construct. This applies to the DV, and to any manipulation-check or control scales.
    - Check the model fit (CFI, TLI, RMSEA, SRMR).
    - Check the factor loadings.
    - Check reliability (Cronbach's alpha or composite reliability).
    - Build one composite score for each construct. Use the mean or the factor score.
  Step 2: Manipulation check and group comparison
    - Confirm that participants perceived the conditions as intended.
    - Check that the groups are comparable on the control variables, such as age and experience. This shows that random assignment worked.
  Step 3: Correlation test
    - Test the relationships between the DV, the controls and any continuous variables.
    - Use Pearson's correlation if the data are normal. Use Spearman's if they are not.
    - Look for multicollinearity among the predictors.
  Step 4: ANOVA
    - Use ANOVA to test whether the DV mean differs across the manipulation conditions.
    - Use a one-way ANOVA for one IV. Use a factorial ANOVA for two or more IVs, which also tests interaction effects.
    - Use ANCOVA if you need to adjust for control variables.
    - Check the assumptions:
      * The DV is approximately normal within each group.
      * The group variances are equal (Levene's test). If they are not, use Welch's ANOVA.
      * Observations are independent.
    - If the overall F-test is significant, run post-hoc tests (Tukey or Bonferroni) to see which conditions differ.
    - Report the effect size (η² or partial η²).
    - With only two conditions, an independent-samples t-test gives the same result.
  Step 5: Check normality of residuals
    - Use a Q–Q plot and the Shapiro–Wilk test.
    - Do this for the ANOVA model and again for the regression model.
    - If the residuals are not normal, use a non-parametric alternative (Kruskal–Wallis) or robust methods.
  Step 6: Regression
    - Regress the DV on the manipulation (dummy-coded), with the control variables added.
    - Add interaction terms if you hypothesise moderation.
    - Regression extends ANOVA by letting you adjust for the controls.
    - Check the other assumptions: linearity, homoscedasticity and multicollinearity (VIF).
  Step 7: Interpret your results
    - State whether each hypothesis is supported, and report the effect sizes, confidence intervals and p-values.
    - Describe the size of the difference between conditions in practical terms.
    - Link the findings back to the objective.
    - Discuss the limits to internal and external validity.`,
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
          ${(methodId === 'survey' || methodId === 'experiment') ? `<p class="text-xs mt-2"><a href="https://www.statskingdom.com/sample_size_regression.html" target="_blank" rel="noopener" class="text-accent underline">Stats Kingdom — sample size calculator</a></p>` : ''}
          <label class="mt-3">Your sample-size plan</label>
          <textarea id="sample-size" rows="3">${escapeHtml(s.sampleSize || '')}</textarea>
        </div>
      </div>template: `ORDER OF THE QUESTIONS — For qualitative data (for interviews)

1. Warm-up / Orienting Questions (Build Rapport & Set Context)
   - “Can you tell me a little about yourself and your experience with [research topic]?”
   - “How did you first become involved with [topic]?”

2. Grand Tour Questions (Broad Exploration)
   - “Can you walk me through a typical day where you engage with [topic]?”
   - “Can you describe a situation where [key issue] played a major role?”

3. Core Questions (Deep Exploration)
   - “How do you perceive [key issue] in your work/life?”
   - “What challenges do you face when dealing with [topic]?”
   - Probing Follow-ups: “Can you elaborate on that?” “What do you mean by that?” “Can you give me a specific example?”

4. Contrast Questions (Encouraging Comparisons)
   - “How does this experience compare to your past experiences?”
   - “Has your perspective on this changed over time? If so, how?”

5. Reorienting Questions (Refocusing or Redirecting)
   - “Earlier, you mentioned [X]. How does that relate to [Y]?”
   - “If you had to explain this to someone unfamiliar with the topic, how would you describe it?”

6. Doorknob Question (Final Unexpected Insight)
   - “Before we finish, is there anything important I haven’t asked that you think I should know?”
   - “If you could change one thing about [topic], what would it be and why?”

7. Debriefing Questions (Closing & Reflection)
   - “How did you feel about this interview?”
   - “Do you have any final thoughts or questions for me?”

<em>You don't have to ask all of these questions, ask the ones that are most relevant and required during the interview.</em>`,

      <div class="mt-5">
        <p class="text-xs uppercase tracking-wider text-ink-soft mb-1">Template</p>
        <pre class="font-mono text-xs whitespace-pre-wrap bg-parchment-warm p-3 rounded border border-rule">${m.template}</pre>
      </div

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

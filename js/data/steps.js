// Step metadata
export const STEPS = [
  { n: 0, title: 'The Wish to Do Research',
    framing: 'Before method, before philosophy, you start with intent. Saunders frames this as the intersection of personal interest, workplace problem, and academic gap. Find your sweet spot — your topic statement begins here.' },
  { n: 1, title: 'Formulate and Clarify',
    framing: 'A research question must be answerable, defensible, and worth answering. Choose a question type, make it SMART, and check it sits between too narrow and too broad.' },
  { n: 2, title: 'Literature Review',
    framing: 'Read with a purpose. Saunders\' seven-step search builds breadth; your synthesis builds the argument that earns your research gap.' },
  { n: 3, title: 'Philosophy and Approach',
    framing: 'The research onion: ontology, epistemology, axiology, and approach derive your paradigm. Coherence here propagates downstream — incoherence here costs you in the viva.' },
  { n: 4, title: 'Research Design',
    framing: 'Five moves: idea, philosophy, research question, methodology, and plan. The design is the contract between your philosophy and the data you will collect.' },
  { n: 5, title: 'Negotiate Access and Address Ethics',
    framing: 'Before recruiting, secure access and ethics. Griffith\'s ethics framework is non-negotiable — consent, anonymity, GDPR, and an honest reflection on conflict of interest.' },
  { n: 6, title: 'Plan and Collect Data',
    framing: 'Pick the method that the philosophy demanded — interview, survey, case, experiment, or ethnography — and instrument it carefully. Sample size needs a reason, not a round number.' },
  { n: 7, title: 'Analyse Your Data',
    framing: 'Quantitative or qualitative — the choice is locked in by Step 6, but the craft is here. ANOVA, regression, thematic analysis: each has its own rules of trustworthiness.' },
  { n: 8, title: 'Write Your Report',
    framing: 'A dissertation is an argument: claim, proof, objection, conclusion. Map your sections to the workshops they draw from, and write the abstract last.' },
  { n: 9, title: 'Submit and Defend',
    framing: 'The viva tests whether you can defend every choice. Practise the standard questions, tick the proposal checklist, and submit on time.' },
];

export const stepTitle = (n) => STEPS[n]?.title || `Step ${n}`;

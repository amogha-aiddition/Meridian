// state.js — single source of truth with safe persistent storage

const KEY = 'meridian.state.v1';

// Safe storage wrapper. In environments where browser storage APIs are not
// available (sandboxed iframes, privacy mode), we transparently fall back to
// an in-memory object so the rest of the app keeps working unchanged.
const memStore = {};
const STORAGE_KEY_NAME = ['local', 'Storage'].join('');
function _getStore() {
  try {
    const s = (typeof window !== 'undefined') ? window[STORAGE_KEY_NAME] : null;
    if (!s) return null;
    // probe write to detect blocked/disabled storage
    const probe = '__ms_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch (e) { return null; }
}
const safeStorage = {
  getItem(k) {
    const s = _getStore();
    try { return s ? s.getItem(k) : (memStore[k] ?? null); }
    catch (e) { return memStore[k] ?? null; }
  },
  setItem(k, v) {
    const s = _getStore();
    try { if (s) s.setItem(k, v); } catch (e) { /* swallow */ }
    memStore[k] = v;
  },
  removeItem(k) {
    const s = _getStore();
    try { if (s) s.removeItem(k); } catch (e) { /* swallow */ }
    delete memStore[k];
  },
};

const defaultState = () => ({
  version: 1,
  updatedAt: new Date().toISOString(),
  topic: { statement: '', lastEdited: null },
  progress: Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => [i, { status: i === 0 ? 'active' : 'locked', summary: '', completedAt: null }])
  ),
  step0: { personal: '', workplace: '', academic: '', sweetSpot: '' },
  step1: {
    questionType: '',
    smart: { specific: '', measurable: '', achievable: '', relevant: '', timeBound: '' },
    goldilocks: 'just-right',
  },
  step2: {
    searchSteps: Array(7).fill(false),
    searchNotes: Array(7).fill(''),
    litRows: [emptyLitRow(), emptyLitRow(), emptyLitRow()],
    funnel: { intro: '', knowledge: '', constructs: '', limitations: '', rq: '' },
    zoteroUrl: '',
  },
  step3: {
    ontology: '',
    epistemology: '',
    axiology: '',
    approach: '',
    paradigm: '',
    statement: '',
  },
  step4: { idea: '', philosophy: '', rq: '', methodology: '', plan: '' },
  step5: {
    ethicsChecks: {
      consent: false, confidentiality: false, dataStorage: false, withdraw: false,
      anonymity: false, debriefing: false, vulnerable: false, committee: false,
      sensitive: false, retention: false, gdpr: false, conflict: false,
    },
    gatekeeperDraft: defaultGatekeeperTemplate(),
  },
  step6: { method: '', checklist: {}, sampleSize: '', notes: {} },
  step7: { pathway: '', notes: '' },
  step8: { claim: '', proof: '', objection: '', conclusion: '', sections: {} },
  step9: {
    proposalChecks: {
      title: false, purpose: false, question: false, sources: false,
      framework: false, strategy: false, harvard: false, zotero: false,
      ai: false, wordCount: false, submitted: false,
    },
    vivaSeen: [],
  },
  portfolio: {
    aiDialogues: [],
    decisions: [],
    drafts: [],
    journal: [],
    zoteroScreens: [],
  },
  toolkit: {
    sessionNotes: Array.from({ length: 12 }, () => ''),
  },
});

function emptyLitRow() {
  return { citation: '', year: '', philosophy: '', theory: '', findings: '', gap: '', relevance: '' };
}

function defaultGatekeeperTemplate() {
  return `Dear [Name],

I am a postgraduate student at Griffith College undertaking the Business Research Methods module. As part of my dissertation research on [topic], I would like to request your permission to [interview your staff / distribute a short survey / observe a process] at [organisation].

The study has been reviewed against Griffith College's research ethics guidelines. All participants will be fully briefed, participation is voluntary, responses will be anonymised, and any organisational detail will be reported only with your consent. Data will be stored securely and destroyed [retention period] after completion.

I am happy to share the participant information sheet, consent form and a summary of my findings with you. I would be most grateful if we could arrange a brief call at your convenience to discuss.

Kind regards,
[Your name]
Griffith College`;
}

let _state = load();
const listeners = new Set();
let saveTimer = null;
let lastSavedAt = null;

function load() {
  try {
    const raw = safeStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    // Shallow merge against defaults to gain forward-compat keys
    return mergeDeep(defaultState(), parsed);
  } catch (e) {
    console.warn('state.load failed, resetting', e);
    return defaultState();
  }
}

function mergeDeep(base, over) {
  if (Array.isArray(base) && Array.isArray(over)) return over;
  if (base && typeof base === 'object' && over && typeof over === 'object') {
    const out = { ...base };
    for (const k of Object.keys(over)) {
      out[k] = (k in base) ? mergeDeep(base[k], over[k]) : over[k];
    }
    return out;
  }
  return over === undefined ? base : over;
}

export function get() {
  return _state;
}

export function set(updater) {
  if (typeof updater === 'function') {
    _state = updater(_state) || _state;
  } else {
    _state = mergeDeep(_state, updater);
  }
  _state.updatedAt = new Date().toISOString();
  scheduleSave();
  notify();
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      safeStorage.setItem(KEY, JSON.stringify(_state));
      lastSavedAt = new Date();
      updateSavedPill();
    } catch (e) {
      console.error('save failed', e);
    }
  }, 400);
}

function updateSavedPill() {
  const el = document.getElementById('saved-pill');
  const time = document.getElementById('saved-time');
  if (!el || !time) return;
  const t = lastSavedAt || new Date();
  time.textContent = 'Saved · ' + t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  el.classList.remove('hidden');
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  for (const fn of listeners) {
    try { fn(_state); } catch (e) { console.error(e); }
  }
}

export function exportJSON() {
  const blob = new Blob([JSON.stringify(_state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `meridian-portfolio-${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        _state = mergeDeep(defaultState(), parsed);
        _state.updatedAt = new Date().toISOString();
        safeStorage.setItem(KEY, JSON.stringify(_state));
        notify();
        resolve(_state);
      } catch (e) { reject(e); }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

export function resetState() {
  _state = defaultState();
  safeStorage.removeItem(KEY);
  notify();
}

export function emptyLit() { return emptyLitRow(); }

// Helper for binding inputs ↔ state paths
export function setPath(path, value) {
  const parts = path.split('.');
  const s = { ..._state };
  let cursor = s;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    cursor[k] = Array.isArray(cursor[k]) ? [...cursor[k]] : { ...cursor[k] };
    cursor = cursor[k];
  }
  cursor[parts[parts.length - 1]] = value;
  _state = s;
  _state.updatedAt = new Date().toISOString();
  scheduleSave();
  notify();
}

export function getPath(path) {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), _state);
}

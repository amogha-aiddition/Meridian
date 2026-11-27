// app.js — entrypoint, wires routes, header, toolkit
import { get, setPath, exportJSON, subscribe } from './state.js';
import { route, startRouter } from './router.js';
import { renderMap } from './map.js';
import { render as renderPortfolio } from './portfolio.js';
import { renderLecturer } from './lecturer.js';
import { mountToolkit } from './toolkit.js';
import { refreshIcons, toast } from './ui.js';
import { initCloud } from './cloud.js';

import { render as s0 } from './workshops/step0.js';
import { render as s1 } from './workshops/step1.js';
import { render as s2 } from './workshops/step2.js';
import { render as s3 } from './workshops/step3.js';
import { render as s4 } from './workshops/step4.js';
import { render as s5 } from './workshops/step5.js';
import { render as s6 } from './workshops/step6.js';
import { render as s7 } from './workshops/step7.js';
import { render as s8 } from './workshops/step8.js';
import { render as s9 } from './workshops/step9.js';

const stepRenderers = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9];

function view() { return document.getElementById('view'); }

route('#/map', () => { renderMap(view()); refreshIcons(); });
route('#/portfolio', () => { renderPortfolio(view()); refreshIcons(); });
route('#/lecturer', () => { renderLecturer(view()); refreshIcons(); });
route('#/workshop/:n', (p) => {
  const n = parseInt(p.n, 10);
  if (Number.isInteger(n) && n >= 0 && n <= 9) {
    stepRenderers[n](view());
    refreshIcons();
  } else {
    location.hash = '#/map';
  }
});

// Header topic input — bidirectional with state
const headerInput = document.getElementById('topic-input');
if (headerInput) {
  headerInput.value = get().topic.statement || '';
  let t = null;
  headerInput.addEventListener('input', () => {
    if (t) clearTimeout(t);
    t = setTimeout(() => {
      setPath('topic.statement', headerInput.value);
      setPath('topic.lastEdited', new Date().toISOString());
      // also reflect in any visible map textarea
      const mt = document.getElementById('map-topic');
      if (mt && mt.value !== headerInput.value) mt.value = headerInput.value;
    }, 300);
  });
}

// Export button in header
const exportBtn = document.getElementById('header-export');
if (exportBtn) exportBtn.addEventListener('click', () => { exportJSON(); toast('Exported portfolio.'); });

// Toolkit mounting (desktop + mobile)
mountToolkit();

// Mobile drawer
const drawer = document.getElementById('toolkit-drawer');
document.getElementById('toolkit-toggle')?.addEventListener('click', () => {
  drawer.classList.remove('hidden');
  drawer.setAttribute('aria-hidden', 'false');
});
drawer.querySelectorAll('[data-close-drawer]').forEach((b) => b.addEventListener('click', () => {
  drawer.classList.add('hidden');
  drawer.setAttribute('aria-hidden', 'true');
}));

// Subscribe — refresh map dots when progress changes (only if map is mounted)
subscribe((state) => {
  // light-touch — only update certain peripherals
  if (location.hash === '#/map') {
    const dots = document.getElementById('map-dots');
    if (dots) {
      dots.innerHTML = '';
      for (let i = 0; i < 10; i++) {
        const s = state.progress[i]?.status || 'locked';
        const d = document.createElement('span');
        d.className = 'dot ' + (s === 'active' ? 'active' : (s === 'complete' ? 'complete' : ''));
        dots.appendChild(d);
      }
    }
  }
});

// Boot router
startRouter();
refreshIcons();
initCloud();

// map.js — Zone 1, the Saunders flowchart spine
import { get, setPath } from './state.js';
import { STEPS } from './data/steps.js';
import { escapeHtml, refreshIcons, debounce } from './ui.js';

const NODE_RADIUS = 22;
const WIDTH = 760;
const HEIGHT = 1340;

// 10 nodes laid out in a meandering zig-zag, with the path snaking left/right
const NODE_POSITIONS = [
  { x: 380, y: 70  },   // 0
  { x: 270, y: 210 },   // 1
  { x: 490, y: 350 },   // 2
  { x: 270, y: 490 },   // 3
  { x: 490, y: 630 },   // 4
  { x: 270, y: 770 },   // 5
  { x: 490, y: 910 },   // 6
  { x: 270, y: 1050 },  // 7
  { x: 490, y: 1190 },  // 8
  { x: 380, y: 1290 },  // 9
];

// label offsets so labels never collide with paths
const LABEL_OFFSETS = [
  { dx: 36,  dy: 0,  align: 'start' },  // 0 (center-top, label right)
  { dx: -36, dy: 0,  align: 'end'   },  // 1 (left col, label left)
  { dx: 36,  dy: 0,  align: 'start' },  // 2 (right col, label right)
  { dx: -36, dy: 0,  align: 'end'   },  // 3
  { dx: 36,  dy: 0,  align: 'start' },  // 4
  { dx: -36, dy: 0,  align: 'end'   },  // 5
  { dx: 36,  dy: 0,  align: 'start' },  // 6
  { dx: -36, dy: 0,  align: 'end'   },  // 7
  { dx: 36,  dy: 0,  align: 'start' },  // 8
  { dx: 36,  dy: 0,  align: 'start' },  // 9
];

const SVG_PAD_X = 40; // padding inside viewBox so end-aligned labels don't clip

// Forward edges (solid): consecutive
const FORWARD_EDGES = Array.from({ length: 9 }, (_, i) => [i, i + 1]);
// Backward revision loops (dashed) per spec
const REVISION_EDGES = [
  [3, 2], [4, 3], [7, 2], [8, 4],
];

function curvedPath(a, b, curl = 0.4, side = 0) {
  // produce a smooth cubic bezier between two points
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const mx = (a.x + b.x) / 2 + side;
  const c1 = { x: a.x, y: a.y + dy * curl };
  const c2 = { x: b.x, y: b.y - dy * curl };
  return `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
}

function revisionPath(a, b) {
  // arc that loops out to the side then back
  const midY = (a.y + b.y) / 2;
  // bow outward
  const dir = a.x < b.x ? -1 : 1; // bow opposite side of motion
  const offset = 120 * dir;
  const c1 = { x: a.x + offset, y: a.y + (midY - a.y) * 0.4 };
  const c2 = { x: b.x + offset, y: b.y + (midY - b.y) * 0.4 };
  return `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
}

export function renderMap(container) {
  const state = get();
  const topic = state.topic.statement;

  container.innerHTML = `
    <section class="map-hero">
      <h1 class="text-3xl md:text-4xl mb-3">This is your research companion</h1>
      <p class="map-hero-callout">Remember you are building a block of knowledge. This requires both integrity and intellectual humility.</p>
      <p class="map-hero-body">If high school is akin to learning to ride a bicycle, undergrad is learning to ride a motorbike, a master's degree is learning to drive a car, your dissertation is not learning to fly a plane, but learning to build a plane. For the first time in our lives, we are graduating from being recipients of knowledge to building blocks of knowledge.</p>
      <h2 class="text-2xl md:text-[1.7rem]">Welcome to your research journey!</h2>
      <p class="text-sm text-ink-soft mt-3">10 steps · with revision loops · each node is a workshop. Forward solid lines move you through the process; dashed arcs are the loops you will travel back through to revise.</p>
    </section>

    <section class="card mb-6">
      <label class="!mb-1">Current research topic statement</label>
      <textarea id="map-topic" rows="2" class="hero-title !text-xl !font-semibold !text-ink" placeholder="e.g. The influence of remote-work flexibility on employee engagement in mid-sized Irish technology firms."></textarea>
      <div class="mt-4">
        <p class="text-xs uppercase tracking-wider text-ink-soft mb-2">Progress</p>
        <div id="map-dots" class="dot-strip" aria-hidden="true"></div>
      </div>
    </section>

    <div class="card relative overflow-hidden p-3 md:p-4">
      <div class="overflow-x-auto">
        <svg id="map-svg" viewBox="-200 0 1160 ${HEIGHT}" width="100%"
             style="min-width:320px; max-width:960px; display:block; margin:0 auto;"
             role="img" aria-label="Research process flowchart with 10 steps">
          <defs>
            <marker id="arrow-forward" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink-soft)"/>
            </marker>
            <marker id="arrow-revise" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)"/>
            </marker>
          </defs>

          <g id="edges-forward"></g>
          <g id="edges-revision"></g>
          <g id="nodes"></g>
        </svg>
      </div>
      <div id="map-tooltip" class="map-tooltip" role="tooltip"></div>
    </div>

    <section class="mt-6 card">
      <h3 class="font-serif text-lg font-semibold mb-2">Revision loops</h3>
      <p class="text-sm text-ink-soft mb-3">Research is not linear. These dashed terracotta arcs mark the four places you will most likely loop back through.</p>
      <ul class="text-sm text-ink-soft grid md:grid-cols-2 gap-2">
        <li><span class="font-medium text-ink">Step 3 → 2</span> · Philosophy informs which literature now matters.</li>
        <li><span class="font-medium text-ink">Step 4 → 3</span> · Design constraints reopen paradigm choices.</li>
        <li><span class="font-medium text-ink">Step 7 → 2</span> · Findings send you back to the literature.</li>
        <li><span class="font-medium text-ink">Step 8 → 4</span> · Writing exposes design gaps to revise.</li>
      </ul>
    </section>
  `;

  bindTopic();
  renderDots();
  drawMap();
  mountIllustration();
}

function mountIllustration() {
  // Remove any existing instance first so it doesn't double-mount on re-renders
  document.getElementById('map-bg-illustration')?.remove();
  const el = document.createElement('div');
  el.id = 'map-bg-illustration';
  el.className = 'map-illustration';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<img src="assets/hero-illustration.png" alt="" />`;
  document.body.appendChild(el);
  // Clean up when navigating away from /map
  const onHash = () => {
    if (!location.hash.startsWith('#/map')) {
      el.remove();
      window.removeEventListener('hashchange', onHash);
    }
  };
  window.addEventListener('hashchange', onHash);
}

function bindTopic() {
  const ta = document.getElementById('map-topic');
  const headerInput = document.getElementById('topic-input');
  const state = get();
  if (ta) {
    ta.value = state.topic.statement || '';
    const onInput = debounce(() => {
      setPath('topic.statement', ta.value);
      setPath('topic.lastEdited', new Date().toISOString());
      if (headerInput) headerInput.value = ta.value;
    }, 200);
    ta.addEventListener('input', onInput);
  }
}

function renderDots() {
  const host = document.getElementById('map-dots');
  if (!host) return;
  const progress = get().progress;
  host.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const s = progress[i]?.status || 'locked';
    const d = document.createElement('span');
    d.className = 'dot ' + (s === 'active' ? 'active' : (s === 'complete' ? 'complete' : ''));
    d.title = `Step ${i}`;
    host.appendChild(d);
  }
}

function drawMap() {
  const state = get();
  const progress = state.progress;

  const edgesFwd = document.getElementById('edges-forward');
  const edgesRev = document.getElementById('edges-revision');
  const nodes = document.getElementById('nodes');
  if (!edgesFwd || !edgesRev || !nodes) return;
  edgesFwd.innerHTML = '';
  edgesRev.innerHTML = '';
  nodes.innerHTML = '';

  // forward edges (solid)
  for (const [i, j] of FORWARD_EDGES) {
    const d = curvedPath(NODE_POSITIONS[i], NODE_POSITIONS[j]);
    edgesFwd.insertAdjacentHTML('beforeend',
      `<path d="${d}" stroke="var(--ink-soft)" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.7" />`
    );
  }

  // revision edges (dashed)
  for (const [from, to] of REVISION_EDGES) {
    const d = revisionPath(NODE_POSITIONS[from], NODE_POSITIONS[to]);
    edgesRev.insertAdjacentHTML('beforeend',
      `<path d="${d}" stroke="var(--accent)" stroke-width="1.25" fill="none" stroke-dasharray="5 4" opacity="0.7"
         marker-end="url(#arrow-revise)" />`
    );
  }

  // nodes
  for (let i = 0; i < 10; i++) {
    const pos = NODE_POSITIONS[i];
    const offset = LABEL_OFFSETS[i];
    const status = progress[i]?.status || 'locked';
    const summary = progress[i]?.summary || 'Not started yet';
    const title = STEPS[i]?.title || `Step ${i}`;
    const colour = status === 'complete' ? 'var(--success)'
                : status === 'active'   ? 'var(--accent)'
                : 'var(--parchment-warm)';
    const textColour = status === 'locked' ? 'var(--ink-soft)' : 'var(--white2)';
    const opacity = status === 'locked' ? 0.55 : 1;

    const g = `
      <g class="map-node" tabindex="0" role="button"
         aria-label="Step ${i}: ${escapeHtml(title)} — ${status}"
         data-step="${i}"
         style="cursor:pointer; outline:none;">
        ${status === 'active' ? `
          <circle cx="${pos.x}" cy="${pos.y}" r="22" fill="none" stroke="var(--accent)" stroke-width="2" class="pulse-ring" />
        ` : ''}
        <circle cx="${pos.x}" cy="${pos.y}" r="${NODE_RADIUS}"
                fill="${colour}" stroke="var(--ink)" stroke-width="0.75" opacity="${opacity}" />
        <text x="${pos.x}" y="${pos.y + 1}" text-anchor="middle" dominant-baseline="middle"
              font-family="Fraunces, Georgia, serif" font-weight="600" font-size="15" fill="${textColour}">
          ${i}
        </text>
        ${status === 'complete' ? `
          <path d="M ${pos.x - 5} ${pos.y + 1} l 3 4 l 7 -8" stroke="var(--white2)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,-2)" />
        ` : ''}
        <text x="${pos.x + offset.dx}" y="${pos.y - 6}"
              text-anchor="${offset.align}"
              font-family="Fraunces, Georgia, serif" font-weight="600" font-size="15" fill="var(--ink)">
          ${escapeHtml(title)}
        </text>
        <text x="${pos.x + offset.dx}" y="${pos.y + 12}"
              text-anchor="${offset.align}"
              font-family="Inter, sans-serif" font-size="11" fill="var(--ink-soft)" class="line-clamp-1">
          ${status === 'locked' ? 'Not started' : (status === 'complete' ? 'Complete' : 'In progress')}
        </text>
      </g>
    `;
    nodes.insertAdjacentHTML('beforeend', g);
  }

  // Tooltip + click handlers
  const tooltip = document.getElementById('map-tooltip');
  document.querySelectorAll('.map-node').forEach((g) => {
    const step = +g.getAttribute('data-step');
    const goWorkshop = () => { location.hash = `#/workshop/${step}`; };
    g.addEventListener('click', goWorkshop);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goWorkshop(); }
    });
    g.addEventListener('mouseenter', (e) => {
      const summary = (get().progress[step]?.summary) || 'Not started yet';
      const title = STEPS[step].title;
      tooltip.innerHTML = `<strong>Step ${step}: ${escapeHtml(title)}</strong><br/><span style="opacity:.8">${escapeHtml(summary)}</span>`;
      tooltip.classList.add('visible');
    });
    g.addEventListener('mousemove', (e) => {
      const rect = document.getElementById('map-svg').getBoundingClientRect();
      const parentRect = tooltip.parentElement.getBoundingClientRect();
      tooltip.style.left = (e.clientX - parentRect.left + 14) + 'px';
      tooltip.style.top = (e.clientY - parentRect.top + 14) + 'px';
    });
    g.addEventListener('mouseleave', () => tooltip.classList.remove('visible'));
  });
}

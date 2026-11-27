// router.js — hash-based router

const routes = [];

export function route(pattern, handler) {
  // pattern e.g. '#/workshop/:n'
  const keys = [];
  const regex = new RegExp(
    '^' +
      pattern
        .replace(/:[a-zA-Z]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)'; })
        .replace(/\//g, '\\/') +
      '$'
  );
  routes.push({ regex, keys, handler });
}

export function navigate(hash) {
  if (location.hash === hash) {
    resolve();
  } else {
    location.hash = hash;
  }
}

function resolve() {
  const hash = location.hash || '#/map';
  for (const r of routes) {
    const m = hash.match(r.regex);
    if (m) {
      const params = {};
      r.keys.forEach((k, i) => params[k] = decodeURIComponent(m[i + 1]));
      r.handler(params);
      updateNavActive(hash);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
  }
  // fallback
  location.hash = '#/map';
}

function updateNavActive(hash) {
  document.querySelectorAll('.nav-link').forEach((a) => {
    const href = a.getAttribute('href');
    a.classList.toggle('active', hash.startsWith(href));
  });
}

export function startRouter() {
  window.addEventListener('hashchange', resolve);
  if (!location.hash) location.hash = '#/map';
  else resolve();
}

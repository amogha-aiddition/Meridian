// ui.js — toast, modal, helpers

export function el(html) {
  const d = document.createElement('div');
  d.innerHTML = html.trim();
  return d.firstElementChild;
}

export function $(sel, root = document) { return root.querySelector(sel); }
export function $$(sel, root = document) { return [...root.querySelectorAll(sel)]; }

export function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

export function escapeHtml(str) {
  if (str == null) return '';
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

export function toast(message, kind = 'info') {
  const host = document.getElementById('toast-host');
  if (!host) return;
  const t = el(`<div class="toast" role="status">${escapeHtml(message)}</div>`);
  host.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity .3s';
    t.style.opacity = '0';
    setTimeout(() => t.remove(), 320);
  }, 2200);
}

export function openModal(content, opts = {}) {
  const host = document.getElementById('modal-host');
  const body = document.getElementById('modal-body');
  if (!host || !body) return;
  body.innerHTML = '';
  if (typeof content === 'string') body.innerHTML = content;
  else body.appendChild(content);
  host.classList.remove('hidden');
  host.setAttribute('aria-hidden', 'false');
  // close handlers
  host.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal, { once: true }));
  document.addEventListener('keydown', escClose);
  if (opts.large) body.classList.add('!max-w-5xl');
  if (window.lucide) window.lucide.createIcons();
}

function escClose(e) {
  if (e.key === 'Escape') closeModal();
}

export function closeModal() {
  const host = document.getElementById('modal-host');
  if (!host) return;
  host.classList.add('hidden');
  host.setAttribute('aria-hidden', 'true');
  document.removeEventListener('keydown', escClose);
}

export function bindInput(inputEl, get, set, opts = {}) {
  if (!inputEl) return;
  const current = get();
  if (current != null) {
    if (inputEl.type === 'checkbox') inputEl.checked = !!current;
    else inputEl.value = current;
  }
  const evt = (opts.event || (inputEl.type === 'checkbox' ? 'change' : 'input'));
  inputEl.addEventListener(evt, () => {
    const v = inputEl.type === 'checkbox' ? inputEl.checked : inputEl.value;
    set(v);
  });
}

export function ariaButton(label, iconName, onClick, extra = '') {
  const b = el(`<button class="btn btn-ghost" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)} ${extra}"><i data-lucide="${iconName}" class="w-4 h-4"></i></button>`);
  b.addEventListener('click', onClick);
  return b;
}

export function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

export function formatDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
  } catch { return ''; }
}

export function debounce(fn, ms = 300) {
  let t = null;
  return (...args) => {
    if (t) clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

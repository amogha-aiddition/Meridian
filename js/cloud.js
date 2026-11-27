// cloud.js — Supabase authentication, lecturer detection & automatic workspace sync
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { get, set, subscribe } from './state.js';
import { openModal, closeModal, toast, escapeHtml } from './ui.js';

const SUPABASE_URL = 'https://ctcuoeoklliypadhrdpm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_os8HjNCNwiE-hLxnGt6kWQ_wO0w7CN7';
const LECTURER_EMAIL = 'amogha.sudarshan@griffith.ie';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function isLecturer(email) {
  return String(email || '').trim().toLowerCase() === LECTURER_EMAIL;
}

let currentUser = null;
let syncTimer = null;
let isPulling = false;

export async function initCloud() {
  const btn = document.getElementById('header-auth');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (currentUser) openAccountModal();
    else openAuthModal('signin');
  });

  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    currentUser = session.user;
    updateAuthButton();
    if (!isLecturer(currentUser.email)) {
      await pullFromCloud();
    }
  }

  supabase.auth.onAuthStateChange(async (_event, session) => {
    currentUser = session?.user || null;
    updateAuthButton();
    if (currentUser && !isLecturer(currentUser.email)) {
      await pullFromCloud();
    }
  });

  subscribe((state) => {
    if (!currentUser || isPulling || isLecturer(currentUser.email)) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => pushToCloud(state), 1200);
  });
}

function updateAuthButton() {
  const btn = document.getElementById('header-auth');
  if (!btn) return;

  // Manage Lecturer nav link in header
  let lecLink = document.getElementById('header-lecturer-link');
  if (currentUser && isLecturer(currentUser.email)) {
    if (!lecLink) {
      lecLink = document.createElement('a');
      lecLink.id = 'header-lecturer-link';
      lecLink.href = '#/lecturer';
      lecLink.className = 'nav-btn nav-link font-semibold text-accent';
      lecLink.textContent = 'Lecturer';
      btn.parentNode.insertBefore(lecLink, btn);
    }
  } else if (lecLink) {
    lecLink.remove();
  }

  if (currentUser) {
    const label = currentUser.email
      .split('@')[0]
      .split('.')
      .map((p) => (p ? p.charAt(0).toUpperCase() + p.slice(1) : ''))
      .join(' ');
    btn.textContent = isLecturer(currentUser.email) ? `${label} (Lecturer)` : label;
    btn.title = `Signed in as ${currentUser.email} — click for account options`;
  } else {
    btn.textContent = 'Sign in';
    btn.title = 'Sign in or create an account to save your work to the cloud';
  }
}

async function pullFromCloud() {
  if (!currentUser || isLecturer(currentUser.email)) return;
  try {
    const { data, error } = await supabase
      .from('student_workspaces')
      .select('state_json, updated_at')
      .eq('user_id', currentUser.id)
      .maybeSingle();

    if (error) {
      console.warn('Cloud pull error:', error.message);
      return;
    }

    if (data && data.state_json && Object.keys(data.state_json).length > 0) {
      isPulling = true;
      set(data.state_json);
      isPulling = false;
      const headerInput = document.getElementById('topic-input');
      if (headerInput) headerInput.value = get().topic.statement || '';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      toast('Loaded your saved cloud workspace.');
    } else {
      await pushToCloud(get());
    }
  } catch (e) {
    isPulling = false;
    console.warn('Cloud pull failed:', e);
  }
}

async function pushToCloud(state) {
  if (!currentUser || isLecturer(currentUser.email)) return;
  try {
    const done = [];
    for (let i = 0; i <= 9; i++) {
      if (state.progress?.[i]?.status === 'complete') done.push(`Step ${i}`);
    }

    const payload = {
      user_id: currentUser.id,
      email: currentUser.email.toLowerCase(),
      student_name: currentUser.user_metadata?.student_name || '',
      completed_steps: done.length ? done.join(', ') : 'None yet',
      state_json: state,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
      .from('student_workspaces')
      .upsert(payload, { onConflict: 'user_id' });

    if (error) console.warn('Cloud sync error:', error.message);
  } catch (e) {
    console.warn('Cloud push failed:', e);
  }
}

function openAuthModal(mode = 'signin') {
  const isSignup = mode === 'signup';
  openModal(`
    <div class="max-w-md mx-auto">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-serif text-2xl font-semibold">${isSignup ? 'Create student account' : 'Sign in to Meridian'}</h2>
        <button class="btn btn-ghost text-sm" data-close-modal>Close</button>
      </div>
      <p class="text-sm text-ink-soft mb-4">
        ${isSignup
          ? 'Create an account so your research progress is saved securely and accessible from any device.'
          : 'Sign in with your email and password to load your workspace (or lecturer dashboard).'}
      </p>
      <form id="auth-form" class="space-y-3">
        ${isSignup ? `
          <div>
            <label>Full name</label>
            <input id="auth-name" type="text" required placeholder="e.g. Jane Murphy" />
          </div>
        ` : ''}
        <div>
          <label>Email address</label>
          <input id="auth-email" type="email" required placeholder="you@student.griffith.ie" />
        </div>
        <div>
          <label>Password (min 6 characters)</label>
          <input id="auth-password" type="password" required minlength="6" placeholder="••••••••" />
        </div>
        <p id="auth-error" class="text-xs text-accent hidden"></p>
        <div class="pt-2 flex items-center justify-between gap-3">
          <button type="submit" id="auth-submit" class="btn btn-primary">
            ${isSignup ? 'Create account' : 'Sign in'}
          </button>
          <button type="button" id="auth-switch" class="text-xs text-accent underline">
            ${isSignup ? 'Already have an account? Sign in' : 'New user? Create an account'}
          </button>
        </div>
      </form>
    </div>
  `);

  document.getElementById('auth-switch').addEventListener('click', () => {
    openAuthModal(isSignup ? 'signin' : 'signup');
  });

  document.getElementById('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('auth-error');
    const submitBtn = document.getElementById('auth-submit');
    errEl.classList.add('hidden');
    submitBtn.disabled = true;
    submitBtn.textContent = isSignup ? 'Creating…' : 'Signing in…';

    const email = document.getElementById('auth-email').value.trim().toLowerCase();
    const password = document.getElementById('auth-password').value;

    try {
      if (isSignup) {
        const studentName = document.getElementById('auth-name').value.trim();
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { student_name: studentName } },
        });
        if (error) throw error;
        closeModal();
        toast('Account created & signed in!');
        if (isLecturer(email)) location.hash = '#/lecturer';
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        closeModal();
        toast('Signed in!');
        if (isLecturer(email)) location.hash = '#/lecturer';
      }
    } catch (err) {
      errEl.textContent = err.message || 'Authentication failed.';
      errEl.classList.remove('hidden');
      submitBtn.disabled = false;
      submitBtn.textContent = isSignup ? 'Create account' : 'Sign in';
    }
  });
}

function openAccountModal() {
  const lecturer = isLecturer(currentUser.email);
  const name = currentUser.user_metadata?.student_name || (lecturer ? 'Amogha Sudarshan' : 'Student');
  openModal(`
    <div class="max-w-md mx-auto">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-serif text-2xl font-semibold">${lecturer ? 'Lecturer Account' : 'Account & Cloud Sync'}</h2>
        <button class="btn btn-ghost text-sm" data-close-modal>Close</button>
      </div>
      <div class="p-3 rounded bg-parchment-warm border border-rule text-sm space-y-1 mb-4">
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(currentUser.email)}</p>
        <p class="text-xs text-success pt-1">
          ${lecturer ? '● Lecturer role active — full cohort access enabled.' : '● Auto-sync active — all edits are saved to the cloud.'}
        </p>
      </div>
      <div class="flex items-center justify-between">
        ${lecturer
          ? '<a href="#/lecturer" class="btn btn-primary" data-close-modal>Open Lecturer Dashboard</a>'
          : '<button id="auth-sync-now" class="btn">Sync now</button>'}
        <button id="auth-signout" class="btn btn-ghost text-accent">Sign out</button>
      </div>
    </div>
  `);

  document.getElementById('auth-sync-now')?.addEventListener('click', async () => {
    await pushToCloud(get());
    toast('Workspace synced to cloud.');
    closeModal();
  });

  document.getElementById('auth-signout').addEventListener('click', async () => {
    await supabase.auth.signOut();
    closeModal();
    toast('Signed out.');
    if (location.hash === '#/lecturer') location.hash = '#/map';
  });
}

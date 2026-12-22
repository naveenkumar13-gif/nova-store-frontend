import { backendClient } from './httpClient';

/**
 * Frontend Demo Authentication Service for NOVA STORE.
 * Note: No passwords are ever persisted to localStorage or sessionStorage.
 */

const SESSION_STORAGE_KEY = 'nova_store_demo_session_v1';

function saveDemoSession(user) {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function getDemoSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function signOutDemo() {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Signs in a user in frontend demo mode (no backend password verification).
 */
export async function signInWithEmail({ email }) {
  const cleanEmail = email.trim().toLowerCase();
  const displayName = cleanEmail.split('@')[0] || 'Customer';
  const session = {
    name: displayName,
    email: cleanEmail,
    isDemo: true,
    signedInAt: new Date().toISOString(),
  };
  saveDemoSession(session);
  return { ok: true, user: session };
}

/**
 * Registers a user in frontend demo mode (passwords are never stored).
 */
export async function registerWithEmail({ name, email }) {
  const session = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    isDemo: true,
    signedInAt: new Date().toISOString(),
  };
  saveDemoSession(session);
  return { ok: true, user: session };
}

/**
 * Google OAuth is not configured in this frontend-only demo.
 */
export async function signInWithGoogle() {
  return {
    ok: false,
    unavailable: true,
    message: 'Google sign-in is unavailable in frontend demo mode (no OAuth provider configured).',
  };
}

/**
 * Password recovery requires a backend email/auth provider.
 */
export async function requestPasswordReset() {
  return {
    ok: false,
    unavailable: true,
    message: 'Password recovery is unavailable in frontend demo mode (no email provider configured).',
  };
}

export async function loginWithBackend({ email, password }) {
  const { data } = await backendClient.post('/auth/login', { email, password });
  return data;
}

export async function registerWithBackend({ name, email, password, phone }) {
  const { data } = await backendClient.post('/auth/register', {
    name,
    email,
    password,
    phone,
  });
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await backendClient.get('/auth/me');
  return data.user;
}

export async function logoutFromBackend() {
  const { data } = await backendClient.post('/auth/logout');
  return data;
}

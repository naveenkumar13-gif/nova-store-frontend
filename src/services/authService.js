import { backendClient, normalizeBackendError } from './httpClient';

/**
 * Authentication service for NOVA STORE using HTTP-only cookies.
 * JWTs are never stored in localStorage or sessionStorage.
 */

export async function fetchCurrentUser() {
  try {
    const { data } = await backendClient.get('/auth/me', {
      _skipAuthRedirect: true,
    });
    return data?.data?.user ?? null;
  } catch {
    return null;
  }
}

export async function signInWithEmail({ email, password }) {
  try {
    const { data } = await backendClient.post(
      '/auth/login',
      { email, password },
      { _skipAuthRedirect: true }
    );
    return {
      ok: true,
      user: data?.data?.user,
      message: data?.message || 'Login successful',
    };
  } catch (error) {
    const normalized = normalizeBackendError(error);
    return {
      ok: false,
      message: normalized.message,
      errors: normalized.errors,
    };
  }
}

export async function registerWithEmail({ name, email, password, phone }) {
  try {
    const { data } = await backendClient.post(
      '/auth/register',
      { name, email, password, ...(phone ? { phone } : {}) },
      { _skipAuthRedirect: true }
    );
    return {
      ok: true,
      user: data?.data?.user,
      message: data?.message || 'Registration successful',
    };
  } catch (error) {
    const normalized = normalizeBackendError(error);
    return {
      ok: false,
      message: normalized.message,
      errors: normalized.errors,
    };
  }
}

export async function signOut() {
  await backendClient.post('/auth/logout', {}, { _skipAuthRedirect: true });
}

export async function signInWithGoogle() {
  return {
    ok: false,
    unavailable: true,
    message: 'Google sign-in is not yet enabled on this server.',
  };
}

export async function requestPasswordReset() {
  return {
    ok: false,
    unavailable: true,
    message: 'Password recovery is not yet enabled on this server.',
  };
}

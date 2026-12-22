import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'https://dummyjson.com';

const BACKEND_API_BASE_URL =
  import.meta.env.VITE_BACKEND_API_URL?.trim() || 'http://localhost:5000/api';

const DEFAULT_TIMEOUT_MS = 10000;

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
  },
});

export const backendClient = axios.create({
  baseURL: BACKEND_API_BASE_URL,
  timeout: DEFAULT_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

backendClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const skipRedirect = Boolean(error?.config?._skipAuthRedirect);

    if (
      status === 401 &&
      !skipRedirect &&
      typeof window !== 'undefined' &&
      !['/login', '/register'].includes(window.location.pathname)
    ) {
      const requested = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      window.location.assign(`/login?returnUrl=${encodeURIComponent(requested)}`);
    }

    return Promise.reject(error);
  }
);

/**
 * Normalizes an Axios error from the NOVA STORE backend into a consistent UI error object.
 */
export function normalizeBackendError(error) {
  const status = error?.response?.status ?? 0;
  const data = error?.response?.data;
  const fieldErrors = Array.isArray(data?.errors) ? data.errors : [];

  if (!error?.response) {
    return {
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server. Please check your connection and try again.',
      errors: [],
    };
  }

  return {
    status,
    code: status === 401 ? 'UNAUTHORIZED' : status === 409 ? 'CONFLICT' : 'HTTP_ERROR',
    message: data?.message || 'An unexpected error occurred.',
    errors: fieldErrors,
  };
}

/**
 * Converts an Axios or network error into a consistent service error object.
 */
export function normalizeHttpError(error) {
  if (axios.isCancel(error) || error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
    return {
      message: 'Request was cancelled.',
      status: 0,
      code: 'ABORTED',
      isAborted: true,
    };
  }

  if (error?.code === 'ECONNABORTED') {
    return {
      message: 'The request timed out. Please try again.',
      status: 408,
      code: 'TIMEOUT',
      isAborted: false,
    };
  }

  const status = error?.response?.status ?? 0;
  const serverMessage = error?.response?.data?.message;

  if (status === 404) {
    return {
      message: serverMessage || 'The requested resource could not be found.',
      status: 404,
      code: 'NOT_FOUND',
      isAborted: false,
    };
  }

  if (status >= 500) {
    return {
      message: 'The product service is temporarily unavailable. Please try again.',
      status,
      code: 'SERVER_ERROR',
      isAborted: false,
    };
  }

  if (!error?.response) {
    return {
      message: 'Network error. Please check your connection and try again.',
      status: 0,
      code: 'NETWORK_ERROR',
      isAborted: false,
    };
  }

  return {
    message: serverMessage || 'An unexpected error occurred while loading data.',
    status,
    code: 'HTTP_ERROR',
    isAborted: false,
  };
}

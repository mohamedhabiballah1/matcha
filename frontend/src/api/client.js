const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * Thrown on any non-2xx response. `errors` is the raw array of message
 * strings the backend's hand-written validation middleware returns
 * (e.g. { errors: ["Email is required"] }) - it isn't keyed by field
 * name, so callers render it as a general list, not per-field messages.
 * See DESIGN.md §11.6 decision log.
 */
export class ApiError extends Error {
  constructor(message, { status, errors } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

// client.js stays framework-agnostic (no React, no router import) so it
// can be used from anywhere. AuthContext subscribes here instead, and
// reacts to a 401 by clearing its user state and redirecting.
const unauthorizedListeners = new Set();

export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

/**
 * Core request function. credentials: 'include' on every call - auth is
 * an httpOnly cookie, so the browser must send it cross-origin (the
 * backend's cors({ origin: CLIENT_URL, credentials: true }) matches).
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const config = {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  // multipart bodies (picture upload) must not force a JSON content-type
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError('Network error. Check your connection.', { status: 0 });
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // no/invalid JSON body - fine for e.g. a bare 204/500 with no payload
  }

  if (!response.ok) {
    const message = data?.error || data?.errors?.[0] || 'Something went wrong.';
    if (response.status === 401) {
      unauthorizedListeners.forEach((listener) => listener());
    }
    throw new ApiError(message, { status: response.status, errors: data?.errors });
  }

  return data;
}

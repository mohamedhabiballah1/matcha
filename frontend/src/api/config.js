/**
 * VITE_API_URL is the backend's public origin plus '/api' (e.g.
 * "https://matcha-backend.onrender.com/api"), set in Vercel's project
 * env vars for production. Left unset in Docker dev, where API_BASE
 * falls back to the relative '/api' that Vite's dev proxy forwards to
 * the backend container, and SOCKET_URL falls back to undefined so
 * socket.io-client connects same-origin (through the '/socket.io' proxy).
 */
const RAW_API_URL = import.meta.env.VITE_API_URL;

export const API_BASE = RAW_API_URL || '/api';

/**
 * Vercel's rewrites cannot proxy WebSockets, so production sets
 * VITE_SOCKET_URL (.env.production) to reach the backend directly.
 */
export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (RAW_API_URL ? RAW_API_URL.replace(/\/api\/?$/, '') : undefined);

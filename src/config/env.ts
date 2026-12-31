/**
 * Environment configuration.
 * When VITE_API_BASE_URL is empty, requests use the SAME origin as the page
 * (e.g. http://localhost:8081/api/... served by Apache).
 */
const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? "";

export const env = {
  /** Laravel API origin without a trailing slash, or "" for same-origin requests. */
  apiBaseUrl: rawApiBaseUrl.replace(/\/+$/, ""),
} as const;

/** Same-origin mode is always configured; requests go directly to /api/*. */
export const isApiConfigured = true;

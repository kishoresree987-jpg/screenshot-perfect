/**
 * Environment configuration. The only backend this app talks to is the
 * GoDigital Laravel API, addressed through VITE_API_BASE_URL.
 */
const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? "";

export const env = {
  /** Laravel API origin without a trailing slash, or "" when not configured. */
  apiBaseUrl: rawApiBaseUrl.replace(/\/+$/, ""),
} as const;

/** False until VITE_API_BASE_URL is set: no request is attempted without it. */
export const isApiConfigured = env.apiBaseUrl.length > 0;

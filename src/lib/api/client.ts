import { env, isApiConfigured } from "@/config/env";

import { endpoints } from "./endpoints";
import { ApiError, errorFromResponse, toApiError } from "./errors";

/**
 * HTTP client for the Laravel API.
 *
 * Authentication is Laravel Sanctum's cookie session: the browser holds an
 * HttpOnly session cookie set by the server, and this client only forwards the
 * XSRF token. No password, token or secret is ever written to browser storage.
 */

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type QueryValue = string | number | boolean | undefined;

export interface RequestOptions {
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
  /** Skip the global "session ended" notification (used by the auth calls themselves). */
  silentUnauthorized?: boolean;
}

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

/** Subscribe to "the server says this session is no longer valid". */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  for (const part of document.cookie.split("; ")) {
    const separator = part.indexOf("=");
    if (separator > 0 && part.slice(0, separator) === name) {
      return decodeURIComponent(part.slice(separator + 1));
    }
  }
  return null;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const base =
    env.apiBaseUrl.length > 0
      ? env.apiBaseUrl
      : typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:8081";
  const url = new URL(`${base}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function refreshCsrfCookie(signal?: AbortSignal): Promise<void> {
  const init: RequestInit = { credentials: "include", headers: { Accept: "application/json" } };
  if (signal) init.signal = signal;
  await fetch(buildUrl(endpoints.csrfCookie), init);
}

async function send(method: Method, path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  };
  const init: RequestInit = { method, credentials: "include", headers };
  if (options.signal) init.signal = options.signal;
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(options.body);
  }
  if (method !== "GET") {
    if (readCookie("XSRF-TOKEN") === null) await refreshCsrfCookie(options.signal);
    const token = readCookie("XSRF-TOKEN");
    if (token !== null) headers["X-XSRF-TOKEN"] = token;
  }
  return fetch(buildUrl(path, options.query), init);
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (text.length === 0) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

async function request<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
  if (!isApiConfigured) throw new ApiError("not_configured");

  try {
    let response = await send(method, path, options);
    if (response.status === 419 && method !== "GET") {
      // The XSRF token went stale: fetch a fresh one and retry once.
      await refreshCsrfCookie(options.signal);
      response = await send(method, path, options);
    }

    const body = await parseBody(response);
    if (response.ok) return body as T;

    if (response.status === 401 && options.silentUnauthorized !== true) {
      unauthorizedListeners.forEach((listener) => listener());
    }
    throw errorFromResponse(response.status, body);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw toApiError(error);
  }
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, options),
  post: <T>(path: string, options?: RequestOptions) => request<T>("POST", path, options),
  put: <T>(path: string, options?: RequestOptions) => request<T>("PUT", path, options),
  patch: <T>(path: string, options?: RequestOptions) => request<T>("PATCH", path, options),
  delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options),
};

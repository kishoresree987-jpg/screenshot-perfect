export type ApiErrorKind =
  | "not_configured"
  | "network"
  | "validation"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "session_expired"
  | "rate_limited"
  | "server"
  | "unknown";

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  not_configured:
    "This workspace isn't connected to the APPEL GROUPS server yet, so nothing can be sent.",
  network: "We couldn't reach the APPEL GROUPS server. Check your connection and try again.",
  validation: "Some details need your attention.",
  unauthenticated: "Your sign-in details were not accepted.",
  forbidden: "You don't have permission to do that.",
  not_found: "We couldn't find what you were looking for.",
  session_expired: "Your session has expired. Please try again.",
  rate_limited: "Too many attempts. Please wait a moment and try again.",
  server: "Something went wrong on the server. Please try again shortly.",
  unknown: "Something went wrong. Please try again.",
};

/** Kinds whose server-provided message is written for end users and safe to show. */
const SHOW_SERVER_MESSAGE: ReadonlySet<ApiErrorKind> = new Set([
  "validation",
  "unauthenticated",
  "forbidden",
  "rate_limited",
]);

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  /** Laravel validation errors keyed by field name. */
  readonly fieldErrors: Readonly<Record<string, string[]>>;

  constructor(
    kind: ApiErrorKind,
    message?: string,
    options: { status?: number; fieldErrors?: Record<string, string[]> } = {},
  ) {
    super(message && message.length > 0 ? message : DEFAULT_MESSAGES[kind]);
    this.name = "ApiError";
    this.kind = kind;
    this.status = options.status ?? null;
    this.fieldErrors = options.fieldErrors ?? {};
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function kindForStatus(status: number): ApiErrorKind {
  if (status === 401) return "unauthenticated";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 419) return "session_expired";
  if (status === 422) return "validation";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "server";
  return "unknown";
}

function readFieldErrors(body: unknown): Record<string, string[]> {
  if (!isRecord(body)) return {};
  const errors = body["errors"];
  if (!isRecord(errors)) return {};
  const result: Record<string, string[]> = {};
  for (const [field, value] of Object.entries(errors)) {
    const messages = (Array.isArray(value) ? value : [value]).filter(
      (item): item is string => typeof item === "string",
    );
    if (messages.length > 0) result[field] = messages;
  }
  return result;
}

/** Turns a failed Laravel response into one consistent error shape. */
export function errorFromResponse(status: number, body: unknown): ApiError {
  const kind = kindForStatus(status);
  const serverMessage =
    isRecord(body) && typeof body["message"] === "string" ? body["message"] : undefined;
  return new ApiError(kind, SHOW_SERVER_MESSAGE.has(kind) ? serverMessage : undefined, {
    status,
    fieldErrors: readFieldErrors(body),
  });
}

/** Normalises anything thrown by a request into an ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof TypeError) return new ApiError("network");
  return new ApiError("unknown");
}

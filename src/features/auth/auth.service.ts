import { z } from "zod";

import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";
import {
  USER_ROLES,
  type AdminRegistrationPayload,
  type AuthUser,
  type ForgotPasswordPayload,
  type LoginCredentials,
} from "@/types/auth";

/** Shape the Laravel API returns for the signed-in user: `{ data: {...} }`. */
const userResponseSchema = z.object({
  data: z.object({
    id: z.number(),
    name: z.string(),
    email: z.string(),
    username: z.string().nullish(),
    role: z.enum(USER_ROLES),
    employee_code: z.string().nullish(),
    designation: z.string().nullish(),
    avatar_url: z.string().nullish(),
  }),
});

function parseUser(payload: unknown): AuthUser {
  const parsed = userResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError("unknown", "The server returned an unexpected response.");
  }
  const user = parsed.data.data;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username ?? null,
    role: user.role,
    employeeCode: user.employee_code ?? null,
    designation: user.designation ?? null,
    avatarUrl: user.avatar_url ?? null,
  };
}

/** Returns the signed-in user, or null when there is no valid session. */
export async function fetchCurrentUser(signal?: AbortSignal): Promise<AuthUser | null> {
  try {
    const payload = await api.get<unknown>(endpoints.auth.me, {
      silentUnauthorized: true,
      ...(signal ? { signal } : {}),
    });
    return parseUser(payload);
  } catch (error) {
    if (error instanceof ApiError && error.kind === "unauthenticated") return null;
    throw error;
  }
}

export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  const payload = await api.post<unknown>(endpoints.auth.login, {
    body: credentials,
    silentUnauthorized: true,
  });
  return parseUser(payload);
}

export async function logout(): Promise<void> {
  await api.post<unknown>(endpoints.auth.logout, { silentUnauthorized: true });
}

export async function requestPasswordReset(payload: ForgotPasswordPayload): Promise<void> {
  await api.post<unknown>(endpoints.auth.forgotPassword, { body: payload });
}

export async function registerAdmin(payload: AdminRegistrationPayload): Promise<void> {
  await api.post<unknown>(endpoints.auth.registerAdmin, {
    body: {
      name: payload.name,
      email: payload.email,
      password: payload.password,
      password_confirmation: payload.passwordConfirmation,
    },
  });
}

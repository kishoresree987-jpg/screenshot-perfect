export const USER_ROLES = ["employee", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Which login tab the user signed in from; the API decides whether it is allowed. */
export type Portal = UserRole;

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  username: string | null;
  role: UserRole;
  employeeCode: string | null;
  designation: string | null;
  avatarUrl: string | null;
}

export interface LoginCredentials {
  login: string;
  password: string;
  remember: boolean;
  portal: Portal;
}

export interface ForgotPasswordPayload {
  login: string;
}

export interface AdminRegistrationPayload {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

export type AuthStatus =
  /** VITE_API_BASE_URL is not set, so no session can exist. */
  | "unconfigured"
  | "loading"
  | "authenticated"
  | "unauthenticated"
  /** The API could not be reached or failed while checking the session. */
  | "unavailable";

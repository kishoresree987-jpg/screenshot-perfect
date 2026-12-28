/**
 * Every Laravel route the frontend calls, in one place. Paths are relative to
 * VITE_API_BASE_URL. Add module endpoints here as each module is built.
 */
export const endpoints = {
  csrfCookie: "/sanctum/csrf-cookie",
  auth: {
    login: "/api/auth/login",
    logout: "/api/auth/logout",
    me: "/api/auth/me",
    forgotPassword: "/api/auth/forgot-password",
    registerAdmin: "/api/auth/admin/register",
  },
} as const;

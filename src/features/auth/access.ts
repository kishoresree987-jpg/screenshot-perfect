import type { UserRole } from "@/types/auth";

/**
 * Role rules for the UI. These only decide what the frontend shows: the
 * Laravel API must enforce the same rules on every request.
 */
export const PORTAL_HOME = {
  employee: "/employee",
  admin: "/admin",
} as const satisfies Record<UserRole, string>;

export function canAccess(role: UserRole, allowedRoles: readonly UserRole[]): boolean {
  return allowedRoles.includes(role);
}

export function portalHomeFor(role: UserRole): (typeof PORTAL_HOME)[UserRole] {
  return PORTAL_HOME[role];
}

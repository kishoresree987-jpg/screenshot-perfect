import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types/auth";

import { canAccess, portalHomeFor } from "../access";
import { useAuth } from "../auth-context";

interface RequireRoleProps {
  roles: readonly UserRole[];
  children: ReactNode;
}

/**
 * Hides a screen from roles that may not use it. Convenience only: the Laravel
 * API must reject the same requests on the server.
 */
export function RequireRole({ roles, children }: RequireRoleProps) {
  const { user } = useAuth();
  if (!user) return null;
  if (canAccess(user.role, roles)) return <>{children}</>;

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-10 text-center shadow-card">
        <span className="mx-auto grid size-12 place-content-center rounded-full bg-destructive/10">
          <ShieldAlert className="size-6 text-danger-text" aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-2xl font-bold">You don't have access to this area</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account is not permitted to open this part of the workspace.
        </p>
        <Button asChild variant="brand" size="xl" className="mt-8 w-full">
          <Link to={portalHomeFor(user.role)}>Back to my workspace</Link>
        </Button>
      </div>
    </div>
  );
}

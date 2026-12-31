import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";

import { FullPageLoader, FullPageMessage } from "@/components/layout/full-page-state";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";

/**
 * Gate for every signed-in page. The session is a cookie held by the Laravel
 * API, so it can only be checked from the browser: this layout waits for that
 * check, then shows the page or returns to sign-in.
 */
export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { status, refresh } = useAuth();

  if (status === "authenticated") return <Outlet />;
  if (status === "loading") return <FullPageLoader label="Checking your session…" />;
  if (status === "unavailable") {
    return (
      <FullPageMessage
        title="We couldn't reach the server"
        description="Your session could not be checked. Check your connection and try again."
        action={
          <Button variant="brand" size="xl" className="w-full" onClick={refresh}>
            Try again
          </Button>
        }
      />
    );
  }
  return <Navigate to="/login" replace />;
}

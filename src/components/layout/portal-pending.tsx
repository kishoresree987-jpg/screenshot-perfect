import { useNavigate } from "@tanstack/react-router";
import { Hammer, LoaderCircle, LogOut } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";

/**
 * Temporary landing screen for a signed-in user until the portal's own
 * dashboard is built in its milestone. Shows only real session data.
 */
export function PortalPending({ portalName }: { portalName: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
    } catch {
      // The local session is cleared either way; the guard returns to sign-in.
    }
    await navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Logo />
          <Button variant="outline" onClick={handleSignOut} disabled={signingOut}>
            {signingOut ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            Logout
          </Button>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg rounded-2xl border bg-card p-10 text-center shadow-card">
          <span className="mx-auto grid size-12 place-content-center rounded-full bg-secondary">
            <Hammer className="size-6 text-primary" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-2xl font-bold">Welcome, {user?.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You are signed in. The {portalName} is being built in the next milestone and will appear
            here.
          </p>
        </div>
      </main>
    </div>
  );
}

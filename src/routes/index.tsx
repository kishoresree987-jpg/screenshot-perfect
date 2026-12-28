import { createFileRoute, Navigate } from "@tanstack/react-router";

import { portalHomeFor } from "@/features/auth/access";
import { useAuth } from "@/features/auth/auth-context";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginCard } from "@/features/auth/components/login-card";
import type { Portal } from "@/types/auth";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { portal?: "admin" } =>
    search["portal"] === "admin" ? { portal: "admin" } : {},
  head: () => ({
    meta: [
      { title: "Sign in | GoDigital Workspace Control Center" },
      {
        name: "description",
        content:
          "Sign in to the GoDigital Workspace Control Center as an employee or administrator.",
      },
      { property: "og:title", content: "Sign in | GoDigital Workspace Control Center" },
      {
        property: "og:description",
        content:
          "Sign in to the GoDigital Workspace Control Center as an employee or administrator.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { user } = useAuth();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const portal: Portal = search.portal ?? "employee";

  if (user) return <Navigate to={portalHomeFor(user.role)} replace />;

  return (
    <AuthShell>
      <LoginCard
        portal={portal}
        onPortalChange={(next) =>
          void navigate({
            to: ".",
            search: next === "admin" ? { portal: "admin" } : {},
            replace: true,
          })
        }
      />
    </AuthShell>
  );
}

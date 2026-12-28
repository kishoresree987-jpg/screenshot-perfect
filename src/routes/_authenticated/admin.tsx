import { createFileRoute } from "@tanstack/react-router";

import { PortalPending } from "@/components/layout/portal-pending";
import { RequireRole } from "@/features/auth/components/require-role";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin HRMS | GoDigital Workspace Control Center" },
      { name: "description", content: "GoDigital HR administration workspace." },
      { property: "og:title", content: "Admin HRMS | GoDigital Workspace Control Center" },
      { property: "og:description", content: "GoDigital HR administration workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminHome,
});

function AdminHome() {
  return (
    <RequireRole roles={["admin"]}>
      <PortalPending portalName="admin HRMS dashboard" />
    </RequireRole>
  );
}

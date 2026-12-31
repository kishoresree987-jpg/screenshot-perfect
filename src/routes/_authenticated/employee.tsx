import { createFileRoute } from "@tanstack/react-router";

import { PortalPending } from "@/components/layout/portal-pending";
import { RequireRole } from "@/features/auth/components/require-role";

export const Route = createFileRoute("/_authenticated/employee")({
  head: () => ({
    meta: [
      { title: "Employee Portal | Appel Groups Workspace" },
      { name: "description", content: "Your APPEL GROUPS employee workspace." },
      { property: "og:title", content: "Employee Portal | Appel Groups Workspace" },
      { property: "og:description", content: "Your APPEL GROUPS employee workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EmployeeHome,
});

function EmployeeHome() {
  return (
    <RequireRole roles={["employee"]}>
      <PortalPending portalName="employee workspace" />
    </RequireRole>
  );
}

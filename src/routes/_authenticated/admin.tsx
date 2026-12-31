import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useState } from "react";

import { adminApi } from "@/features/admin/admin.service";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { RequireRole } from "@/features/auth/components/require-role";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Control Center | Appel Groups Workspace" },
      { name: "description", content: "APPEL GROUPS enterprise administration and command center." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <RequireRole roles={["admin"]}>
      <AdminLayoutInner />
    </RequireRole>
  );
}

function AdminLayoutInner() {
  const [searchQuery, setSearchQuery] = useState("");
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  // Pending approvals badge — keep existing behaviour
  const employeesQuery = useQuery({
    queryKey: ["admin", "employees"],
    queryFn: () => adminApi.getEmployees(),
    staleTime: 30_000,
  });

  const pendingCount = (employeesQuery.data ?? []).filter(
    (u) => u.role === "admin" && !u.is_active,
  ).length;

  return (
    <AdminShell
      onQuickAddTask={() => setTaskModalOpen(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={pendingCount}
    >
      {/*
        Each /admin/* child route renders here via <Outlet />.
        The quick-add modal state is threaded down via context in Step 2
        when individual route files are created.
        For now, taskModalOpen is declared to avoid an unused-variable warning.
      */}
      <Outlet />
      {/* suppress unused warning until Step 2 */}
      {taskModalOpen && null}
    </AdminShell>
  );
}

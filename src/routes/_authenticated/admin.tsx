import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { adminApi } from "@/features/admin/admin.service";
import { ADMIN_SECTION_LABELS, type AdminSectionId } from "@/features/admin/admin-nav";
import { AdminOverview } from "@/features/admin/components/admin-overview";
import { AdminSectionView } from "@/features/admin/components/admin-section-view";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { TaskManager } from "@/features/admin/components/task-manager";
import { RequireRole } from "@/features/auth/components/require-role";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Control Center | Appel Groups Workspace" },
      { name: "description", content: "APPEL GROUPS enterprise administration and command center." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminHome,
});

function AdminHome() {
  const [activeSection, setActiveSection] = useState<AdminSectionId>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const employeesQuery = useQuery({
    queryKey: ["admin", "employees"],
    queryFn: () => adminApi.getEmployees(),
    staleTime: 30_000,
  });

  const pendingCount = (employeesQuery.data ?? []).filter(
    (u) => u.role === "admin" && !u.is_active,
  ).length;

  return (
    <RequireRole roles={["admin"]}>
      <AdminShell
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onQuickAddTask={() => {
          setActiveSection("tasks");
          setTaskModalOpen(true);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pendingCount={pendingCount}
      >
        {activeSection !== "overview" ? (
          <div className="mb-5">
            <h1 className="font-poppins text-2xl font-bold tracking-tight text-[var(--text-main)]">
              {ADMIN_SECTION_LABELS[activeSection]}
            </h1>
          </div>
        ) : null}

        {activeSection === "overview" ? (
          <AdminOverview
            onNavigate={setActiveSection}
            onQuickAddTask={() => {
              setActiveSection("tasks");
              setTaskModalOpen(true);
            }}
          />
        ) : activeSection === "tasks" ? (
          <TaskManager
            externalSearch={searchQuery}
            createModalOpen={taskModalOpen}
            onCreateModalChange={setTaskModalOpen}
          />
        ) : (
          <AdminSectionView section={activeSection} />
        )}
      </AdminShell>
    </RequireRole>
  );
}

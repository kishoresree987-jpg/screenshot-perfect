import { createFileRoute } from "@tanstack/react-router";

import { WorkspaceModuleView } from "@/features/workspace/components/workspace-module-view";
import { WORKSPACE_MODULES } from "@/features/workspace/modules";

const moduleInfo = WORKSPACE_MODULES[2]!;

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Task Manager | Appel Groups Workspace" },
      { name: "description", content: moduleInfo.description },
    ],
  }),
  component: () => <WorkspaceModuleView module={moduleInfo} />,
});

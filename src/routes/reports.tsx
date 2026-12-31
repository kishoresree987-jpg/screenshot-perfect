import { createFileRoute } from "@tanstack/react-router";

import { WorkspaceModuleView } from "@/features/workspace/components/workspace-module-view";
import { WORKSPACE_MODULES } from "@/features/workspace/modules";

const moduleInfo = WORKSPACE_MODULES[3]!;

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports | Appel Groups Workspace" },
      { name: "description", content: moduleInfo.description },
    ],
  }),
  component: () => <WorkspaceModuleView module={moduleInfo} />,
});

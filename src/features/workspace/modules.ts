import {
  BarChart3,
  CalendarCheck2,
  ClipboardList,
  FolderKanban,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import type { UserRole } from "@/types/auth";

export interface WorkspaceModule {
  number: string;
  title: string;
  description: string;
  to: "/admin/dashboard" | "/sop-rules" | "/admin" | "/reports" | "/client-repository";
  icon: LucideIcon;
  roles?: readonly UserRole[];
}

export const WORKSPACE_MODULES: readonly WorkspaceModule[] = [
  {
    number: "01",
    title: "Attendance",
    description: "Manage attendance and employee records.",
    to: "/admin/dashboard",
    icon: CalendarCheck2,
  },
  {
    number: "02",
    title: "SOP & Rules",
    description: "View company policies and procedures.",
    to: "/sop-rules",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Task Manager",
    description: "View and manage your assigned tasks.",
    to: "/admin",
    icon: ClipboardList,
    roles: ["admin"],
  },
  {
    number: "04",
    title: "Reports",
    description: "Generate monthly performance reports and analytics.",
    to: "/reports",
    icon: BarChart3,
  },
  {
    number: "05",
    title: "Client Work Repository",
    description: "Access client projects and files.",
    to: "/client-repository",
    icon: FolderKanban,
  },
] as const;

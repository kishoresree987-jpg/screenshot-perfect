import {
  Activity,
  Briefcase,
  Building2,
  CalendarCheck2,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Receipt,
  Timer,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

// ------------------------------------------------------------------ //
//  Section IDs — one per URL segment under /admin/*
// ------------------------------------------------------------------ //
export type AdminSectionId =
  // existing
  | "overview"
  | "client-onboarding"
  | "clients"
  | "bdop-clients"
  | "client-credentials"
  | "projects"
  | "packages"
  | "quotations"
  | "invoices"
  | "software-payments"
  | "tasks"
  | "daily-planner"
  | "employee-status"
  | "chat"
  | "performance"
  | "employees"
  | "departments"
  | "attendance"
  | "time-manager"
  | "employee-workspaces"
  | "reports"
  | "announcements"
  | "approvals"
  | "audit-logs"
  | "settings"
  // new (Step 2 routes)
  | "tech-projects"
  | "task-deadline-rules"
  | "broadcast-master"
  | "employee-management";

// ------------------------------------------------------------------ //
//  Nav item — every item navigates to a real URL path
// ------------------------------------------------------------------ //
export interface AdminNavItem {
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
  /** Absolute path under /admin/… */
  path: string;
}

// ------------------------------------------------------------------ //
//  19 main nav items — exact order from brief
// ------------------------------------------------------------------ //
export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { id: "overview",             label: "Dashboard",           icon: LayoutDashboard, path: "/admin"                   },
  { id: "client-onboarding",    label: "Client Onboarding",   icon: UserPlus,        path: "/admin/client-onboarding" },
  { id: "bdop-clients",         label: "BDOP Clients",         icon: Briefcase,       path: "/admin/bdop-clients"      },
  { id: "client-credentials",   label: "Client Credentials",  icon: KeyRound,        path: "/admin/client-credentials"},
  { id: "packages",             label: "Packages",            icon: Package,         path: "/admin/packages"          },
  { id: "quotations",           label: "Quotations",          icon: FileSpreadsheet, path: "/admin/quotations"        },
  { id: "invoices",             label: "Invoice",             icon: Receipt,         path: "/admin/invoices"          },
  { id: "software-payments",    label: "Software Payments",   icon: CreditCard,      path: "/admin/software-payments" },
  { id: "tasks",                label: "Tasks Assign",        icon: ClipboardList,   path: "/admin/tasks-assign"      },
  { id: "daily-planner",        label: "Daily Planner",       icon: CalendarClock,   path: "/admin/daily-planner"     },
  { id: "employee-status",      label: "Employee Status",     icon: UserCheck,       path: "/admin/employee-status"   },
  { id: "chat",                 label: "Chat",                icon: MessageSquare,   path: "/admin/chat"              },
  { id: "performance",          label: "Performance",         icon: TrendingUp,      path: "/admin/performance"       },
  { id: "employee-management",  label: "Employee Management", icon: Users,           path: "/admin/employee-management"},
  { id: "time-manager",         label: "Time Manager",        icon: Timer,           path: "/admin/time-manager"      },
  { id: "employee-workspaces",  label: "Employee Workspace",  icon: Building2,       path: "/admin/employee-workspace" },
  { id: "tech-projects",        label: "Tech Projects",       icon: FolderKanban,    path: "/admin/tech-projects"     },
  { id: "task-deadline-rules",  label: "Task Deadline Rules", icon: CalendarCheck2,  path: "/admin/task-deadline-rules"},
  { id: "broadcast-master",     label: "Broadcast Master",    icon: Megaphone,       path: "/admin/broadcast-master"  },
];

// ------------------------------------------------------------------ //
//  Bottom pinned items — always visible at the foot of the sidebar
// ------------------------------------------------------------------ //
export interface AdminBottomItem {
  label: string;
  icon: LucideIcon;
  path?: string;         // set for Workspace link
  isLogout?: boolean;    // set for Logout
}

export const ADMIN_BOTTOM_ITEMS: readonly AdminBottomItem[] = [
  { label: "Workspace", icon: Activity, path: "/" },
  { label: "Logout",    icon: LogOut,   isLogout: true },
];

// ------------------------------------------------------------------ //
//  Human-readable labels (used in the page <h1>)
// ------------------------------------------------------------------ //
export const ADMIN_SECTION_LABELS: Record<AdminSectionId, string> = {
  overview:              "Command Center Overview",
  "client-onboarding":   "Client Onboarding",
  clients:               "Client Directory",
  "bdop-clients":        "BDOP Clients",
  "client-credentials":  "Client Credentials",
  projects:              "Client Projects",
  packages:              "Packages",
  quotations:            "Quotations",
  invoices:              "Invoice",
  "software-payments":   "Software Payments",
  tasks:                 "Tasks Assign",
  "daily-planner":       "Daily Planner",
  "employee-status":     "Employee Status",
  chat:                  "Chat",
  performance:           "Performance",
  employees:             "Employees",
  departments:           "Departments",
  attendance:            "Attendance Records",
  "time-manager":        "Time Manager",
  "employee-workspaces": "Employee Workspace",
  reports:               "Analytics & Reports",
  announcements:         "Announcements",
  approvals:             "Admin Approvals",
  "audit-logs":          "Audit Logs",
  settings:              "System & Roles",
  "tech-projects":       "Tech Projects",
  "task-deadline-rules": "Task Deadline Rules",
  "broadcast-master":    "Broadcast Master",
  "employee-management": "Employee Management",
};

// ------------------------------------------------------------------ //
//  Derive active section ID from a pathname like "/admin/tasks-assign"
// ------------------------------------------------------------------ //
export function sectionFromPath(pathname: string): AdminSectionId {
  const segment = pathname.replace(/^\/admin\/?/, "").split("/")[0] ?? "";
  const match = ADMIN_NAV_ITEMS.find((item) => item.path === `/admin/${segment}` || item.path === pathname);
  if (match) return match.id;
  if (!segment || segment === "") return "overview";
  return "overview";
}

// Re-export for any legacy import that expects this named export
export { Activity as ShieldCheck } from "lucide-react";

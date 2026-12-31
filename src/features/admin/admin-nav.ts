import {
  Activity,
  BarChart3,
  BookOpen,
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
  LayoutGrid,
  Megaphone,
  MessageSquare,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  Timer,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AdminSectionId =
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
  | "settings";

export interface AdminNavItem {
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
  externalTo?: "/sop-rules" | "/reports" | "/client-repository";
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    label: "A. Dashboard",
    items: [
      { id: "overview", label: "Dashboard", icon: LayoutDashboard },
      { id: "reports", label: "Analytics & Reports", icon: BarChart3 },
    ],
  },
  {
    label: "B. Client Management",
    items: [
      { id: "client-onboarding", label: "Client Onboarding", icon: UserPlus },
      { id: "clients", label: "Client Directory", icon: Building2 },
      { id: "bdop-clients", label: "BDOP Clients", icon: Briefcase },
      { id: "client-credentials", label: "Client Credentials", icon: KeyRound },
      { id: "projects", label: "Client Projects", icon: FolderKanban },
    ],
  },
  {
    label: "C. Billing & Finance",
    items: [
      { id: "packages", label: "Packages", icon: Package },
      { id: "quotations", label: "Quotations", icon: FileSpreadsheet },
      { id: "invoices", label: "Invoices", icon: Receipt },
      { id: "software-payments", label: "Software Payments", icon: CreditCard },
    ],
  },
  {
    label: "D. Tasks & Planning",
    items: [
      { id: "tasks", label: "Task Manager", icon: ClipboardList },
      { id: "daily-planner", label: "Daily Planner", icon: CalendarClock },
      { id: "overview", label: "SOP & Rules", icon: BookOpen, externalTo: "/sop-rules" },
    ],
  },
  {
    label: "E. Employees & Time",
    items: [
      { id: "employees", label: "Employee Management", icon: Users },
      { id: "employee-status", label: "Employee Status", icon: UserCheck },
      { id: "departments", label: "Departments", icon: Building2 },
      { id: "attendance", label: "Attendance Records", icon: CalendarCheck2 },
      { id: "time-manager", label: "Time Manager", icon: Timer },
      { id: "employee-workspaces", label: "Employee Workspaces", icon: LayoutGrid },
    ],
  },
  {
    label: "F. Communication & Performance",
    items: [
      { id: "chat", label: "Chat", icon: MessageSquare },
      { id: "performance", label: "Performance", icon: TrendingUp },
      { id: "announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    label: "G. Administration",
    items: [
      { id: "approvals", label: "Admin Approvals", icon: UserCheck },
      { id: "audit-logs", label: "Audit Logs", icon: Activity },
      { id: "settings", label: "System & Roles", icon: Settings },
    ],
  },
];

export const ADMIN_SECTION_LABELS: Record<AdminSectionId, string> = {
  overview: "Command Center Overview",
  "client-onboarding": "Client Onboarding",
  clients: "Client Directory",
  "bdop-clients": "BDOP Clients",
  "client-credentials": "Client Credentials",
  projects: "Client Projects",
  packages: "Packages",
  quotations: "Quotations",
  invoices: "Invoices",
  "software-payments": "Software Payments",
  tasks: "Task Manager",
  "daily-planner": "Daily Planner",
  "employee-status": "Employee Status",
  chat: "Internal Chat",
  performance: "Team Performance",
  employees: "Employee Management",
  departments: "Departments",
  attendance: "Attendance Records",
  "time-manager": "Time Manager",
  "employee-workspaces": "Employee Workspaces",
  reports: "Analytics & Reports",
  announcements: "Announcements",
  approvals: "Admin Approvals",
  "audit-logs": "Audit Logs",
  settings: "System & Roles",
};

export { ShieldCheck };

import { api } from "@/lib/api/client";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type TaskStatus =
  | "pending"
  | "assigned"
  | "in_progress"
  | "under_review"
  | "completed"
  | "on_hold"
  | "cancelled";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface DashboardStats {
  active_clients: number;
  total_employees: number;
  total_projects: number;
  total_tasks: number;
  pending_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  attendance_today: number;
  team_productivity: number;
  invoice_collected: number;
  invoice_pending: number;
}

export interface AdminDashboardData {
  stats: DashboardStats;
  today_day_planner: {
    submitted_count: number;
    total_hours: number;
    entries: Array<{
      id: number;
      employee_name: string;
      designation: string | null;
      summary: string;
      planned_hours: number | string;
      status: string;
      created_at: string;
    }>;
  };
  top_performers: Array<{
    id: number;
    name: string;
    role: string;
    designation: string | null;
    completed_tasks: number;
    total_tasks: number;
  }>;
  today_attendance: Array<{
    id: number;
    name: string;
    designation: string | null;
    status: string;
    check_in: string | null;
    check_out: string | null;
  }>;
  daily_planner: Array<{
    id: number;
    title: string;
    priority: TaskPriority;
    status: TaskStatus;
    due_date: string | null;
    assignee_name: string | null;
  }>;
  recent_activities: Array<{
    id: number;
    module: string;
    action: string;
    description: string;
    created_at: string;
    actor_name: string | null;
  }>;
  recent_task_updates: Array<{
    id: number;
    title: string;
    status: TaskStatus;
    progress: number;
    updated_at: string;
    assignee_name: string | null;
  }>;
  upcoming_deadlines: Array<{
    id: number;
    title: string;
    priority: TaskPriority;
    due_date: string;
    project_name: string | null;
  }>;
  project_progress: Array<{
    id: number;
    name: string;
    status: string;
    progress: number;
    due_date: string | null;
    client_company: string | null;
  }>;
  department_performance: Array<{
    id: number;
    name: string;
    total_tasks: number;
    completed_tasks: number;
    avg_progress: number;
  }>;
  monthly_analytics: Array<{
    month: string;
    ym: string;
    total: number;
    completed: number;
  }>;
}

export interface ReferenceData {
  users: Array<{
    id: number;
    name: string;
    email: string;
    role: string;
    designation: string | null;
    is_active: number | boolean;
  }>;
  departments: Array<{ id: number; name: string }>;
  clients: Array<{ id: number; name: string; company: string; status: string }>;
  projects: Array<{ id: number; name: string; client_id: number | null; status: string }>;
}

export interface TaskItem {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  category: string | null;
  assigned_to: number | null;
  assignee_name: string | null;
  department_id: number | null;
  department_name: string | null;
  project_id: number | null;
  project_name: string | null;
  start_date: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskDetailResponse {
  task: TaskItem;
  comments: Array<{
    id: number;
    comment: string;
    created_at: string;
    author_name: string | null;
    author_role: string | null;
  }>;
  activities: Array<{
    id: number;
    action: string;
    details: string | null;
    created_at: string;
    actor_name: string | null;
  }>;
}

export interface ClientItem {
  id: number;
  name: string;
  company: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  industry: string | null;
  status: "active" | "inactive" | "onboarding";
  client_type: "standard" | "bdop";
  notes: string | null;
  created_at: string;
}

export interface EmployeeItem {
  id: number;
  name: string;
  email: string;
  username: string | null;
  role: string;
  employee_code: string | null;
  designation: string | null;
  is_active: number | boolean;
  approved_at: string | null;
  created_at: string;
}

export interface DepartmentItem {
  id: number;
  name: string;
  description: string | null;
  task_count: number;
}

export interface ProjectItem {
  id: number;
  name: string;
  description: string | null;
  client_id: number | null;
  client_company: string | null;
  department_id: number | null;
  department_name: string | null;
  status: "planning" | "active" | "on_hold" | "completed";
  progress: number;
  start_date: string | null;
  due_date: string | null;
}

export interface CredentialItem {
  id: number;
  client_id: number;
  client_company: string;
  label: string;
  url: string | null;
  notes: string | null;
  created_at: string;
}

export interface CredentialRevealed {
  id: number;
  label: string;
  url: string | null;
  username: string | null;
  secret: string;
  notes: string | null;
}

export interface ClientDependants {
  projects: number;
  invoices: number;
  credentials: number;
}

export interface AttendanceItem {
  id: number;
  user_id: number;
  employee_name: string;
  designation: string | null;
  attendance_date: string;
  status: "present" | "absent" | "late" | "half_day" | "leave";
  check_in: string | null;
  check_out: string | null;
  notes: string | null;
}

export interface InvoiceItem {
  id: number;
  invoice_number: string;
  client_id: number | null;
  client_company: string | null;
  amount: string | number;
  status: "draft" | "sent" | "paid" | "overdue";
  due_date: string | null;
}

export interface AnnouncementItem {
  id: number;
  title: string;
  body: string;
  author_name: string | null;
  created_at: string;
}

export interface AuditLogItem {
  id: number;
  module: string;
  action: string;
  description: string;
  actor_name: string | null;
  created_at: string;
}

export const adminApi = {
  getDashboard: async () =>
    (await api.get<ApiResponse<AdminDashboardData>>("/api/admin/dashboard")).data,
  getReferenceData: async () =>
    (await api.get<ApiResponse<ReferenceData>>("/api/admin/reference-data")).data,

  // Tasks
  getTasks: async (query?: {
    search?: string;
    status?: string;
    priority?: string;
    department_id?: string;
    sort?: string;
  }) =>
    (
      await api.get<ApiResponse<{ items: TaskItem[]; meta: { total: number; current_page: number; last_page: number } }>>(
        "/api/admin/tasks",
        query ? { query } : undefined,
      )
    ).data,
  getTaskDetail: async (id: number) =>
    (await api.get<ApiResponse<TaskDetailResponse>>(`/api/admin/tasks/${id}`)).data,
  createTask: async (body: Record<string, unknown>) =>
    (await api.post<ApiResponse<TaskItem>>("/api/admin/tasks", { body })).data,
  updateTask: async (id: number, body: Record<string, unknown>) =>
    (await api.put<ApiResponse<TaskItem>>(`/api/admin/tasks/${id}`, { body })).data,
  deleteTask: async (id: number) =>
    api.delete<ApiResponse<unknown>>(`/api/admin/tasks/${id}`),
  addTaskComment: async (id: number, comment: string) =>
    (await api.post<ApiResponse<unknown>>(`/api/admin/tasks/${id}/comments`, { body: { comment } })).data,

  // Directories
  getClients: async (params?: { type?: string; status?: string; search?: string }) =>
    (await api.get<ApiResponse<ClientItem[]>>("/api/admin/clients", params ? { query: params } : undefined)).data,
  createClient: async (body: Record<string, unknown>) =>
    (await api.post<ApiResponse<ClientItem>>("/api/admin/clients", { body })).data,
  updateClient: async (id: number, body: Record<string, unknown>) =>
    (await api.put<ApiResponse<ClientItem>>(`/api/admin/clients/${id}`, { body })).data,
  deleteClient: async (id: number) =>
    api.delete<ApiResponse<ClientDependants>>(`/api/admin/clients/${id}`),

  getEmployees: async () => (await api.get<ApiResponse<EmployeeItem[]>>("/api/admin/employees")).data,
  approveAdmin: async (id: number) =>
    api.post<ApiResponse<unknown>>(`/api/admin/admins/${id}/approve`),
  deactivateUser: async (id: number) =>
    api.post<ApiResponse<unknown>>(`/api/admin/admins/${id}/deactivate`),

  getDepartments: async () =>
    (await api.get<ApiResponse<DepartmentItem[]>>("/api/admin/departments")).data,
  createDepartment: async (body: { name: string; description?: string }) =>
    (await api.post<ApiResponse<DepartmentItem>>("/api/admin/departments", { body })).data,

  getProjects: async (params?: { client_id?: number; status?: string; search?: string }) =>
    (await api.get<ApiResponse<ProjectItem[]>>("/api/admin/projects", params ? { query: params } : undefined)).data,
  createProject: async (body: Record<string, unknown>) =>
    (await api.post<ApiResponse<ProjectItem>>("/api/admin/projects", { body })).data,
  updateProject: async (id: number, body: Record<string, unknown>) =>
    (await api.put<ApiResponse<ProjectItem>>(`/api/admin/projects/${id}`, { body })).data,
  deleteProject: async (id: number) =>
    api.delete<ApiResponse<unknown>>(`/api/admin/projects/${id}`),

  getCredentials: async (params?: { client_id?: number; search?: string }) =>
    (await api.get<ApiResponse<CredentialItem[]>>("/api/admin/client-credentials", params ? { query: params } : undefined)).data,
  createCredential: async (body: Record<string, unknown>) =>
    (await api.post<ApiResponse<{ id: number; label: string }>>("/api/admin/client-credentials", { body })).data,
  revealCredential: async (id: number) =>
    (await api.get<ApiResponse<CredentialRevealed>>(`/api/admin/client-credentials/${id}/reveal`)).data,
  deleteCredential: async (id: number) =>
    api.delete<ApiResponse<unknown>>(`/api/admin/client-credentials/${id}`),

  getAttendance: async () =>
    (await api.get<ApiResponse<AttendanceItem[]>>("/api/admin/attendance")).data,
  recordAttendance: async (body: Record<string, unknown>) =>
    api.post<ApiResponse<unknown>>("/api/admin/attendance", { body }),

  getInvoices: async () => (await api.get<ApiResponse<InvoiceItem[]>>("/api/admin/invoices")).data,
  createInvoice: async (body: Record<string, unknown>) =>
    (await api.post<ApiResponse<InvoiceItem>>("/api/admin/invoices", { body })).data,

  getAnnouncements: async () =>
    (await api.get<ApiResponse<AnnouncementItem[]>>("/api/admin/announcements")).data,
  createAnnouncement: async (body: { title: string; body: string }) =>
    (await api.post<ApiResponse<AnnouncementItem>>("/api/admin/announcements", { body })).data,

  getAuditLogs: async () =>
    (await api.get<ApiResponse<AuditLogItem[]>>("/api/admin/audit-logs")).data,
};

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CalendarDays,
  Columns3,
  List,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  adminApi,
  type TaskItem,
  type TaskPriority,
  type TaskStatus,
} from "../admin.service";

const ALL_STATUSES: TaskStatus[] = [
  "pending",
  "assigned",
  "in_progress",
  "under_review",
  "completed",
  "on_hold",
  "cancelled",
];

const ALL_PRIORITIES: TaskPriority[] = ["low", "medium", "high", "urgent"];

const STATUS_STYLE: Record<TaskStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  assigned: "bg-[var(--brand-tint)] text-[var(--brand-primary)] ring-[var(--brand-primary)]/20",
  in_progress: "bg-[var(--brand-tint)] text-[var(--brand-primary)] ring-[var(--brand-primary)]/20",
  under_review: "bg-amber-50 text-amber-700 ring-amber-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  on_hold: "bg-[var(--page-tint)] text-[var(--text-muted)] ring-[var(--border-soft)]",
  cancelled: "bg-[#8E0A20]/10 text-[#8E0A20] ring-[#8E0A20]/25",
};

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  urgent: "bg-[#8E0A20]/10 text-[#8E0A20]",
  high: "bg-amber-50 text-amber-700",
  medium: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
  low: "bg-[var(--page-tint)] text-[var(--text-muted)]",
};

function fmtLabel(val: string): string {
  return val.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function isOverdue(task: TaskItem): boolean {
  if (!task.due_date || task.status === "completed" || task.status === "cancelled") return false;
  return new Date(task.due_date) < new Date(new Date().toISOString().slice(0, 10));
}

interface TaskManagerProps {
  externalSearch: string;
  createModalOpen: boolean;
  onCreateModalChange: (open: boolean) => void;
}

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "pending" as TaskStatus,
  priority: "medium" as TaskPriority,
  progress: 0,
  category: "",
  assigned_to: "",
  department_id: "",
  project_id: "",
  start_date: "",
  due_date: "",
};

export function TaskManager({
  externalSearch,
  createModalOpen,
  onCreateModalChange,
}: TaskManagerProps) {
  const qc = useQueryClient();
  const [view, setView] = useState<"list" | "kanban" | "calendar">("list");
  const [search, setSearch] = useState(externalSearch);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [sort, setSort] = useState("latest");

  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [detailTaskId, setDetailTaskId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);
  const [commentText, setCommentText] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    setSearch(externalSearch);
  }, [externalSearch]);

  const refQuery = useQuery({
    queryKey: ["admin", "reference-data"],
    queryFn: () => adminApi.getReferenceData(),
    staleTime: 60_000,
  });

  const tasksQuery = useQuery({
    queryKey: ["admin", "tasks", search, statusFilter, priorityFilter, sort],
    queryFn: () => {
      const q: { search?: string; status?: string; priority?: string; sort?: string } = { sort };
      if (search) q.search = search;
      if (statusFilter) q.status = statusFilter;
      if (priorityFilter) q.priority = priorityFilter;
      return adminApi.getTasks(q);
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "task-detail", detailTaskId],
    queryFn: () => adminApi.getTaskDetail(detailTaskId!),
    enabled: detailTaskId !== null,
  });

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["admin", "tasks"] });
    void qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    if (detailTaskId !== null) {
      void qc.invalidateQueries({ queryKey: ["admin", "task-detail", detailTaskId] });
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: form.title,
        description: form.description || null,
        status: form.status,
        priority: form.priority,
        progress: Number(form.progress),
        category: form.category || null,
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
        department_id: form.department_id ? Number(form.department_id) : null,
        project_id: form.project_id ? Number(form.project_id) : null,
        start_date: form.start_date || null,
        due_date: form.due_date || null,
      };
      if (editingTask) return adminApi.updateTask(editingTask.id, payload);
      return adminApi.createTask(payload);
    },
    onSuccess: () => {
      toast.success(editingTask ? "Task updated." : "Task created.");
      setEditingTask(null);
      onCreateModalChange(false);
      setForm(EMPTY_FORM);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message || "Failed to save task."),
  });

  const statusQuickMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: TaskStatus }) =>
      adminApi.updateTask(id, { status }),
    onSuccess: () => {
      toast.success("Task status updated.");
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteTask(id),
    onSuccess: () => {
      toast.success("Task deleted.");
      setDeleteTarget(null);
      invalidate();
    },
  });

  const commentMutation = useMutation({
    mutationFn: ({ id, comment }: { id: number; comment: string }) =>
      adminApi.addTaskComment(id, comment),
    onSuccess: () => {
      toast.success("Comment added.");
      setCommentText("");
      invalidate();
    },
  });

  const openEdit = (t: TaskItem) => {
    setEditingTask(t);
    setForm({
      title: t.title,
      description: t.description ?? "",
      status: t.status,
      priority: t.priority,
      progress: t.progress,
      category: t.category ?? "",
      assigned_to: t.assigned_to ? String(t.assigned_to) : "",
      department_id: t.department_id ? String(t.department_id) : "",
      project_id: t.project_id ? String(t.project_id) : "",
      start_date: t.start_date ?? "",
      due_date: t.due_date ?? "",
    });
    onCreateModalChange(true);
  };

  const tasks = tasksQuery.data?.items ?? [];

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)] lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tasks..."
              className="h-9 w-48 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] pl-9 pr-3 text-xs text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-hidden"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] px-3 text-xs font-medium text-[var(--text-main)]"
          >
            <option value="">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{fmtLabel(s)}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] px-3 text-xs font-medium text-[var(--text-main)]"
          >
            <option value="">All Priorities</option>
            {ALL_PRIORITIES.map((p) => (
              <option key={p} value={p}>{fmtLabel(p)}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] px-3 text-xs font-medium text-[var(--text-main)]"
          >
            <option value="latest">Newest First</option>
            <option value="due_asc">Due Date (Soonest)</option>
            <option value="priority">Priority (Highest)</option>
            <option value="progress">Progress (Highest)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-[var(--page-tint)] p-1">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${view === "list" ? "bg-white text-[var(--brand-primary)] shadow-xs" : "text-[var(--text-muted)]"}`}
            >
              <List className="size-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${view === "kanban" ? "bg-white text-[var(--brand-primary)] shadow-xs" : "text-[var(--text-muted)]"}`}
            >
              <Columns3 className="size-3.5" /> Kanban
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${view === "calendar" ? "bg-white text-[var(--brand-primary)] shadow-xs" : "text-[var(--text-muted)]"}`}
            >
              <CalendarDays className="size-3.5" /> Calendar
            </button>
          </div>

          <Button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setForm(EMPTY_FORM);
              onCreateModalChange(true);
            }}
            className="h-9 rounded-full bg-[var(--brand-primary)] text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
          >
            <Plus className="size-4" /> New Task
          </Button>
        </div>
      </div>

      {/* View 1: List Table */}
      {view === "list" ? (
        <div className="overflow-x-auto rounded-2xl bg-[var(--surface-bg)] shadow-[var(--shadow-card-soft)]">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[var(--text-muted)]">
                    {tasksQuery.isPending ? "Loading tasks..." : "No tasks match your filters."}
                  </td>
                </tr>
              ) : (
                tasks.map((t) => (
                  <tr key={t.id} className="hover:bg-[var(--brand-tint)]/40">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setDetailTaskId(t.id)}
                        className="cursor-pointer text-left font-bold text-[var(--text-main)] hover:text-[var(--brand-primary)]"
                      >
                        {t.title}
                      </button>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {t.project_name ?? t.category ?? "General"} · {t.department_name ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--text-main)]">
                      {t.assignee_name ?? "Unassigned"}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={t.status}
                        onChange={(e) =>
                          statusQuickMutation.mutate({
                            id: t.id,
                            status: e.target.value as TaskStatus,
                          })
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${STATUS_STYLE[t.status]}`}
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>{fmtLabel(s)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_STYLE[t.priority]}`}>
                        {t.priority === "urgent" ? <AlertTriangle className="size-3" /> : null}
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--brand-tint)]">
                          <div className="h-full bg-[var(--brand-primary)]" style={{ width: `${t.progress}%` }} />
                        </div>
                        <span className="text-[11px] font-semibold text-[var(--text-muted)]">{t.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={isOverdue(t) ? "inline-flex items-center gap-1 font-bold text-[var(--status-urgent)]" : "text-[var(--text-muted)]"}>
                        {isOverdue(t) ? <AlertTriangle className="size-3.5" /> : null}
                        {t.due_date ?? "—"} {isOverdue(t) ? "(Overdue)" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailTaskId(t.id)}
                          title="Comments & Activity"
                          className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
                        >
                          <MessageSquare className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          title="Edit"
                          className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          title="Delete"
                          className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[#8E0A20]/10 hover:text-[var(--status-urgent)]"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* View 2: Kanban Board */}
      {view === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {ALL_STATUSES.map((status) => {
            const colTasks = tasks.filter((t) => t.status === status);
            return (
              <div
                key={status}
                className="w-72 shrink-0 rounded-2xl bg-[var(--page-tint)] p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="font-poppins text-xs font-bold uppercase tracking-wider text-[var(--text-main)]">
                    {fmtLabel(status)}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[var(--text-muted)] shadow-xs">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colTasks.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-center text-[11px] text-[var(--text-muted)]">
                      Empty
                    </p>
                  ) : (
                    colTasks.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl bg-white p-3.5 shadow-[var(--shadow-card-soft)]"
                      >
                        <button
                          type="button"
                          onClick={() => setDetailTaskId(t.id)}
                          className="cursor-pointer text-left text-xs font-bold text-[var(--text-main)] hover:text-[var(--brand-primary)]"
                        >
                          {t.title}
                        </button>
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                          {t.assignee_name ?? "Unassigned"} · {t.due_date ?? "No due date"}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_STYLE[t.priority]}`}>
                            {t.priority === "urgent" ? <AlertTriangle className="size-3" /> : null}
                            {t.priority}
                          </span>
                          <span className="text-[11px] font-semibold text-[var(--text-muted)]">{t.progress}%</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* View 3: Calendar (grouped by due date) */}
      {view === "calendar" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(
            tasks.reduce<Record<string, TaskItem[]>>((acc, t) => {
              const key = t.due_date ?? "No Due Date";
              (acc[key] ??= []).push(t);
              return acc;
            }, {}),
          )
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([dateKey, items]) => (
              <div key={dateKey} className="rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)]">
                <p className="mb-3 border-b border-[var(--border-soft)] pb-2 text-xs font-extrabold text-[var(--brand-primary)]">
                  {dateKey}
                </p>
                <ul className="space-y-2">
                  {items.map((t) => (
                    <li key={t.id} className="rounded-xl bg-[var(--page-tint)] p-2.5">
                      <button
                        type="button"
                        onClick={() => setDetailTaskId(t.id)}
                        className="cursor-pointer text-left text-xs font-bold text-[var(--text-main)] hover:text-[var(--brand-primary)]"
                      >
                        {t.title}
                      </button>
                      <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                        {fmtLabel(t.status)} · {t.assignee_name ?? "Unassigned"}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      ) : null}

      {/* Create / Edit Modal */}
      <Dialog
        open={createModalOpen}
        onOpenChange={(open) => {
          onCreateModalChange(open);
          if (!open) setEditingTask(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--text-main)]">
              {editingTask ? "Edit Task" : "Create New Task"}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm focus:border-[var(--brand-primary)] focus:outline-hidden"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm focus:border-[var(--brand-primary)] focus:outline-hidden"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{fmtLabel(s)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm"
              >
                {ALL_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{fmtLabel(p)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Assign Employee</label>
              <select
                value={form.assigned_to}
                onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm"
              >
                <option value="">Unassigned</option>
                {(refQuery.data?.users ?? []).map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Department</label>
              <select
                value={form.department_id}
                onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm"
              >
                <option value="">None</option>
                {(refQuery.data?.departments ?? []).map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Project</label>
              <select
                value={form.project_id}
                onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm"
              >
                <option value="">None</option>
                {(refQuery.data?.projects ?? []).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Progress ({form.progress}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
                className="mt-2 w-full accent-[var(--brand-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Start Date</label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Due Date</label>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onCreateModalChange(false)}
                className="rounded-full border-[var(--border-soft)] bg-white text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]"
              >
                {saveMutation.isPending ? "Saving..." : editingTask ? "Save Changes" : "Create Task"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Task Detail Modal (Comments + Activity History) */}
      <Dialog open={detailTaskId !== null} onOpenChange={(open) => (!open ? setDetailTaskId(null) : null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          {detailQuery.data ? (
            <div className="space-y-5">
              <DialogHeader>
                <DialogTitle className="font-poppins text-[var(--text-main)]">
                  {detailQuery.data.task.title}
                </DialogTitle>
                <p className="text-xs text-[var(--text-muted)]">
                  {detailQuery.data.task.description ?? "No description provided."}
                </p>
              </DialogHeader>
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Comments ({detailQuery.data.comments.length})
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!commentText.trim() || !detailTaskId) return;
                    commentMutation.mutate({ id: detailTaskId, comment: commentText });
                  }}
                  className="mb-3 flex gap-2"
                >
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="h-9 flex-1 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden"
                  />
                  <Button type="submit" size="sm" className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
                    Post
                  </Button>
                </form>
                <ul className="space-y-2">
                  {detailQuery.data.comments.map((c) => (
                    <li key={c.id} className="rounded-xl bg-[var(--page-tint)] p-3 text-xs">
                      <p className="font-bold text-[var(--text-main)]">{c.author_name ?? "User"}</p>
                      <p className="mt-1 text-[var(--text-muted)]">{c.comment}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Activity History
                </h3>
                <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                  {detailQuery.data.activities.map((a) => (
                    <li key={a.id} className="border-l-2 border-[var(--brand-primary)]/30 pl-2.5">
                      <span className="font-semibold text-[var(--text-main)]">{a.actor_name ?? "System"}</span>{" "}
                      — {a.details}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-[var(--text-muted)]">Loading task details...</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteTarget !== null} onOpenChange={(open) => (!open ? setDeleteTarget(null) : null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-poppins text-[var(--status-urgent)]">
              <AlertTriangle className="size-5" />
              Delete task?
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[var(--text-muted)]">
            This will permanently delete <strong>{deleteTarget?.title}</strong>.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="rounded-full border-[var(--border-soft)] bg-white text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              className="rounded-full bg-[var(--status-urgent)] text-white hover:bg-[#700718]"
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderKanban, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { adminApi, type ProjectItem } from "../admin.service";

const STATUS_BADGE: Record<string, string> = {
  planning:  "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
  active:    "bg-emerald-50 text-emerald-700",
  on_hold:   "bg-amber-50 text-amber-700",
  completed: "bg-[var(--page-tint)] text-[var(--text-muted)]",
};

const EMPTY_FORM = {
  name: "", description: "",
  client_id: "", department_id: "",
  status: "active" as "planning" | "active" | "on_hold" | "completed",
  progress: 0, start_date: "", due_date: "",
};

export function ProjectsView() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  type ProjectFormErrors = {
    name?: string;
  };
  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const q = useQuery({
    queryKey: ["admin", "projects", search, statusFilter, clientFilter],
    queryFn: () => adminApi.getProjects({
      ...(search ? { search } : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(clientFilter ? { client_id: Number(clientFilter) } : {}),
    }),
  });

  const refQ = useQuery({
    queryKey: ["admin", "reference-data"],
    queryFn: () => adminApi.getReferenceData(),
    staleTime: 60_000,
  });

  const clientsQ = useQuery({
    queryKey: ["admin", "clients", "", "", ""],
    queryFn: () => adminApi.getClients(),
  });

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["admin", "projects"] });
    void qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const save = useMutation({
    mutationFn: () => {
      const payload = {
        name: form.name, description: form.description || null,
        client_id: form.client_id ? Number(form.client_id) : null,
        department_id: form.department_id ? Number(form.department_id) : null,
        status: form.status, progress: Number(form.progress),
        start_date: form.start_date || null, due_date: form.due_date || null,
      };
      return editing
        ? adminApi.updateProject(editing.id, payload)
        : adminApi.createProject(payload);
    },
    onSuccess: () => { toast.success(editing ? "Project updated." : "Project created."); closeModal(); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: number) => adminApi.deleteProject(id),
    onSuccess: () => { toast.success("Project deleted."); setDeleteTarget(null); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  function openAdd() { setEditing(null); setForm(EMPTY_FORM); setErrors({}); setModalOpen(true); }

  function openEdit(p: ProjectItem) {
    setEditing(p);
    setForm({
      name: p.name, description: p.description ?? "",
      client_id: p.client_id ? String(p.client_id) : "",
      department_id: p.department_id ? String(p.department_id) : "",
      status: p.status, progress: p.progress,
      start_date: p.start_date ?? "", due_date: p.due_date ?? "",
    });
    setErrors({}); setModalOpen(true);
  }

  function closeModal() { setModalOpen(false); setEditing(null); setErrors({}); }

  function setF(field: string, value: string | number) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field as keyof ProjectFormErrors]; return n; });
  }

  function validate() {
    const e: ProjectFormErrors = {};
    if (!form.name.trim()) e.name = "Project name is required.";
    return e;
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    save.mutate();
  }

  const rows = q.data ?? [];
  const allClients = clientsQ.data ?? [];
  const departments = refQ.data?.departments ?? [];

  const inputCls = (id: keyof ProjectFormErrors | string) =>
    `h-10 w-full rounded-xl border px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20 ${
      errors[id as keyof ProjectFormErrors] ? "border-[var(--status-urgent)]" : "border-[var(--border-soft)] focus:border-[var(--brand-primary)]"
    }`;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              className="h-9 w-48 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] pl-9 pr-3 text-xs focus:border-[var(--brand-primary)] focus:bg-white focus:outline-hidden" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] px-3 text-xs font-medium text-[var(--text-main)]">
            <option value="">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
          </select>
          <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] px-3 text-xs font-medium text-[var(--text-main)]">
            <option value="">All Clients</option>
            {allClients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
          </select>
          {(search || statusFilter || clientFilter) ? (
            <button type="button" onClick={() => { setSearch(""); setStatusFilter(""); setClientFilter(""); }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]">
              <X className="size-3" /> Clear
            </button>
          ) : null}
        </div>
        <Button onClick={openAdd}
          className="h-9 rounded-full bg-[var(--brand-primary)] text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)]">
          <Plus className="size-4" /> New Project
        </Button>
      </div>

      {/* Grid / empty */}
      {q.isPending ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-[var(--surface-bg)]" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl bg-[var(--surface-bg)] p-12 text-center shadow-[var(--shadow-card-soft)]">
          <FolderKanban className="mx-auto size-10 text-[var(--text-muted)]/40" />
          <p className="mt-3 font-poppins text-sm font-bold text-[var(--text-main)]">No projects yet. Create the first one.</p>
          <Button onClick={openAdd} className="mt-4 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
            <Plus className="size-4" /> New Project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => (
            <div key={p.id} className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-poppins text-sm font-bold text-[var(--text-main)]">{p.name}</h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {p.client_company ?? "No client"} · {p.department_name ?? "No dept"}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[p.status] ?? ""}`}>
                  {p.status.replace("_", " ")}
                </span>
              </div>
              {p.description ? (
                <p className="mt-2 line-clamp-2 text-xs text-[var(--text-muted)]">{p.description}</p>
              ) : null}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="text-[var(--text-muted)]">Progress</span>
                  <span className="font-bold text-[var(--brand-primary)]">{p.progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--brand-tint)]">
                  <div className="h-full rounded-full bg-[var(--brand-primary)] transition-all" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
              {(p.start_date ?? p.due_date) ? (
                <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                  {p.start_date ?? "—"} → {p.due_date ?? "—"}
                </p>
              ) : null}
              <div className="mt-4 flex justify-end gap-1">
                <button type="button" onClick={() => openEdit(p)} title="Edit"
                  className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]">
                  <Pencil className="size-3.5" />
                </button>
                <button type="button" onClick={() => setDeleteTarget(p)} title="Delete"
                  className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[#8E0A20]/10 hover:text-[var(--status-urgent)]">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit modal */}
      <Dialog open={modalOpen} onOpenChange={(o) => { if (!o) closeModal(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--text-main)]">
              {editing ? `Edit — ${editing.name}` : "New Project"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Project Name<span className="ml-0.5 text-[var(--status-urgent)]">*</span></label>
              <input value={form.name} onChange={(e) => setF("name", e.target.value)} placeholder="e.g. Website Redesign" className={inputCls("name")} />
              {errors.name ? <p className="mt-1 text-[11px] text-[var(--status-urgent)]">{errors.name}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Description</label>
              <textarea rows={2} value={form.description} onChange={(e) => setF("description", e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm focus:border-[var(--brand-primary)] focus:outline-hidden"
                placeholder="Project overview…" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Client</label>
              <select value={form.client_id} onChange={(e) => setF("client_id", e.target.value)} className={`${inputCls("client_id")} bg-white`}>
                <option value="">No client</option>
                {allClients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Department</label>
              <select value={form.department_id} onChange={(e) => setF("department_id", e.target.value)} className={`${inputCls("department_id")} bg-white`}>
                <option value="">No department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Status<span className="ml-0.5 text-[var(--status-urgent)]">*</span></label>
              <select value={form.status} onChange={(e) => setF("status", e.target.value)} className={`${inputCls("status")} bg-white`}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Progress ({form.progress}%)</label>
              <input type="range" min={0} max={100} value={form.progress}
                onChange={(e) => setF("progress", Number(e.target.value))}
                className="mt-2 w-full accent-[var(--brand-primary)]" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Start Date</label>
              <input type="date" value={form.start_date} onChange={(e) => setF("start_date", e.target.value)} className={inputCls("start_date")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Due Date</label>
              <input type="date" value={form.due_date} onChange={(e) => setF("due_date", e.target.value)} className={inputCls("due_date")} />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={closeModal}
                className="rounded-full border-[var(--border-soft)] text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]">Cancel</Button>
              <Button type="submit" disabled={save.isPending}
                className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
                {save.isPending ? "Saving…" : editing ? "Save Changes" : "Create Project"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteTarget !== null} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--text-main)]">Delete Project</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[var(--text-muted)]">
            Delete <strong className="text-[var(--text-main)]">{deleteTarget?.name}</strong>?
            Any tasks linked to this project will be unlinked but not deleted.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}
              className="rounded-full border-[var(--border-soft)] hover:bg-[var(--brand-tint)]">Cancel</Button>
            <Button disabled={del.isPending} onClick={() => deleteTarget && del.mutate(deleteTarget.id)}
              className="rounded-full bg-[#8E0A20] text-white hover:bg-[var(--brand-primary)]">
              {del.isPending ? "Deleting…" : "Delete Project"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

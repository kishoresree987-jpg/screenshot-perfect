import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Plus, ShieldCheck, Trash2, UserX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { adminApi } from "../admin.service";
import type { AdminSectionId } from "../admin-nav";

interface AdminSectionViewProps {
  section: Exclude<AdminSectionId, "overview" | "tasks">;
}

export function AdminSectionView({ section }: AdminSectionViewProps) {
  const qc = useQueryClient();

  if (section === "clients") return <ClientsView onChanged={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />;
  if (section === "employees" || section === "approvals") {
    return <EmployeesView onlyPending={section === "approvals"} onChanged={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />;
  }
  if (section === "departments") return <DepartmentsView onChanged={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />;
  if (section === "projects") return <ProjectsView onChanged={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />;
  if (section === "attendance") return <AttendanceView onChanged={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />;
  if (section === "invoices") return <InvoicesView onChanged={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />;
  if (section === "announcements") return <AnnouncementsView onChanged={() => void qc.invalidateQueries({ queryKey: ["admin"] })} />;
  if (section === "audit-logs") return <AuditLogsView />;
  if (section === "reports") return <ReportsSummaryView />;
  if (section === "settings") return <SettingsRolesView />;

  return (
    <div className="rounded-2xl bg-[var(--surface-bg)] p-10 text-center shadow-[var(--shadow-card-soft)]">
      <h2 className="font-poppins text-lg font-bold text-[var(--text-main)]">
        Module ready for next phase
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-xs text-[var(--text-muted)]">
        Full MySQL CRUD for this section will be connected in Phases 3–6 after your approval.
      </p>
    </div>
  );
}

function ClientsView({ onChanged }: { onChanged: () => void }) {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", status: "active" });
  const q = useQuery({ queryKey: ["admin", "clients"], queryFn: () => adminApi.getClients() });
  const add = useMutation({
    mutationFn: () => adminApi.createClient(form),
    onSuccess: () => {
      toast.success("Client added.");
      setForm({ name: "", company: "", email: "", phone: "", status: "active" });
      onChanged();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: number) => adminApi.deleteClient(id),
    onSuccess: () => {
      toast.success("Client removed.");
      onChanged();
    },
  });

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => { e.preventDefault(); add.mutate(); }}
        className="grid grid-cols-1 gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)] sm:grid-cols-5"
      >
        <input required placeholder="Contact name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <input required placeholder="Company name" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs">
          <option value="active">Active</option>
          <option value="onboarding">Onboarding</option>
          <option value="inactive">Inactive</option>
        </select>
        <Button type="submit" size="sm" className="h-9 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]"><Plus className="size-4" /> Add Client</Button>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-[var(--surface-bg)] shadow-[var(--shadow-card-soft)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
            <tr><th className="px-4 py-3">Company</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-soft)]">
            {(q.data ?? []).map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-bold text-[var(--text-main)]">{c.company}</td>
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3 text-[var(--text-muted)]">{c.email ?? "—"}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[var(--brand-tint)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--brand-primary)]">{c.status}</span></td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => del.mutate(c.id)} className="cursor-pointer rounded p-1.5 text-[var(--text-muted)] hover:bg-[#8E0A20]/10 hover:text-[var(--status-urgent)]"><Trash2 className="size-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmployeesView({ onlyPending, onChanged }: { onlyPending: boolean; onChanged: () => void }) {
  const q = useQuery({ queryKey: ["admin", "employees"], queryFn: () => adminApi.getEmployees() });
  const approve = useMutation({
    mutationFn: (id: number) => adminApi.approveAdmin(id),
    onSuccess: () => { toast.success("Admin approved and activated."); onChanged(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const deactivate = useMutation({
    mutationFn: (id: number) => adminApi.deactivateUser(id),
    onSuccess: () => { toast.success("Account deactivated."); onChanged(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = (q.data ?? []).filter((u) => (onlyPending ? u.role === "admin" && !u.is_active : true));

  return (
    <div className="overflow-x-auto rounded-2xl bg-[var(--surface-bg)] shadow-[var(--shadow-card-soft)]">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
          <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-soft)]">
          {rows.length === 0 ? (
            <tr><td colSpan={5} className="px-4 py-8 text-center text-[var(--text-muted)]">No matching accounts.</td></tr>
          ) : rows.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3 font-bold text-[var(--text-main)]">{u.name}</td>
              <td className="px-4 py-3 text-[var(--text-muted)]">{u.email}</td>
              <td className="px-4 py-3 uppercase text-[var(--text-muted)]">{u.role}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${u.is_active ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  {u.is_active ? "Active" : "Pending / Inactive"}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex gap-1.5">
                  {!u.is_active && u.role === "admin" ? (
                    <Button size="sm" onClick={() => approve.mutate(u.id)} className="h-7 rounded-full bg-emerald-600 px-2.5 text-[11px] text-white hover:bg-emerald-700">
                      <CheckCircle2 className="size-3" /> Approve
                    </Button>
                  ) : null}
                  {u.is_active ? (
                    <Button size="sm" variant="outline" onClick={() => deactivate.mutate(u.id)} className="h-7 rounded-full border-[var(--border-soft)] px-2.5 text-[11px] text-[var(--status-urgent)] hover:bg-[#8E0A20]/10">
                      <UserX className="size-3" /> Deactivate
                    </Button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DepartmentsView({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const q = useQuery({ queryKey: ["admin", "departments"], queryFn: () => adminApi.getDepartments() });
  const add = useMutation({
    mutationFn: () => adminApi.createDepartment({ name, description }),
    onSuccess: () => { toast.success("Department added."); setName(""); setDescription(""); onChanged(); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="flex flex-wrap gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)]">
        <input required placeholder="Department name" value={name} onChange={(e) => setName(e.target.value)} className="h-9 flex-1 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="h-9 flex-1 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <Button type="submit" size="sm" className="h-9 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]"><Plus className="size-4" /> Add</Button>
      </form>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(q.data ?? []).map((d) => (
          <div key={d.id} className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
            <h3 className="font-poppins text-sm font-bold text-[var(--text-main)]">{d.name}</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{d.description ?? "—"}</p>
            <p className="mt-3 text-xs font-semibold text-[var(--brand-primary)]">{d.task_count} tasks</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectsView({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [progress, setProgress] = useState(0);
  const q = useQuery({ queryKey: ["admin", "projects"], queryFn: () => adminApi.getProjects() });
  const add = useMutation({
    mutationFn: () => adminApi.createProject({ name, status: "active", progress }),
    onSuccess: () => { toast.success("Project created."); setName(""); setProgress(0); onChanged(); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)]">
        <input required placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} className="h-9 flex-1 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <label className="text-xs font-semibold text-[var(--text-muted)]">Progress {progress}%</label>
        <input type="range" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="accent-[var(--brand-primary)]" />
        <Button type="submit" size="sm" className="h-9 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]"><Plus className="size-4" /> Add Project</Button>
      </form>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(q.data ?? []).map((p) => (
          <div key={p.id} className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
            <h3 className="font-poppins text-sm font-bold text-[var(--text-main)]">{p.name}</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{p.client_company ?? "Internal"} · {p.department_name ?? "General"}</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--brand-tint)]">
              <div className="h-full bg-[var(--brand-primary)]" style={{ width: `${p.progress}%` }} />
            </div>
            <p className="mt-1.5 text-[11px] font-semibold text-[var(--brand-primary)]">{p.progress}% · {p.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AttendanceView({ onChanged }: { onChanged: () => void }) {
  const refQ = useQuery({ queryKey: ["admin", "reference-data"], queryFn: () => adminApi.getReferenceData() });
  const q = useQuery({ queryKey: ["admin", "attendance"], queryFn: () => adminApi.getAttendance() });
  const [userId, setUserId] = useState("");
  const [status, setStatus] = useState("present");
  const mark = useMutation({
    mutationFn: () => adminApi.recordAttendance({
      user_id: Number(userId),
      attendance_date: new Date().toISOString().slice(0, 10),
      status,
      check_in: new Date().toTimeString().slice(0, 8),
    }),
    onSuccess: () => { toast.success("Attendance marked."); onChanged(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); if (userId) mark.mutate(); }} className="flex flex-wrap gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)]">
        <select required value={userId} onChange={(e) => setUserId(e.target.value)} className="h-9 flex-1 rounded-xl border border-[var(--border-soft)] px-3 text-xs">
          <option value="">Select employee...</option>
          {(refQ.data?.users ?? []).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs">
          <option value="present">Present</option>
          <option value="late">Late</option>
          <option value="half_day">Half Day</option>
          <option value="leave">Leave</option>
          <option value="absent">Absent</option>
        </select>
        <Button type="submit" size="sm" className="h-9 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">Mark Today</Button>
      </form>
      <div className="overflow-x-auto rounded-2xl bg-[var(--surface-bg)] shadow-[var(--shadow-card-soft)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
            <tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Check In</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-soft)]">
            {(q.data ?? []).map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-bold text-[var(--text-main)]">{a.employee_name}</td>
                <td className="px-4 py-3">{a.attendance_date}</td>
                <td className="px-4 py-3 font-semibold uppercase text-emerald-700">{a.status}</td>
                <td className="px-4 py-3">{a.check_in ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InvoicesView({ onChanged }: { onChanged: () => void }) {
  const [num, setNum] = useState("");
  const [amount, setAmount] = useState("");
  const q = useQuery({ queryKey: ["admin", "invoices"], queryFn: () => adminApi.getInvoices() });
  const add = useMutation({
    mutationFn: () => adminApi.createInvoice({ invoice_number: num, amount: Number(amount), status: "draft" }),
    onSuccess: () => { toast.success("Invoice created."); setNum(""); setAmount(""); onChanged(); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="flex flex-wrap gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)]">
        <input required placeholder="Invoice # (e.g. INV-2026-004)" value={num} onChange={(e) => setNum(e.target.value)} className="h-9 flex-1 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <input required type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-9 w-40 rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <Button type="submit" size="sm" className="h-9 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]"><Plus className="size-4" /> Create</Button>
      </form>
      <div className="overflow-x-auto rounded-2xl bg-[var(--surface-bg)] shadow-[var(--shadow-card-soft)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
            <tr><th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Client</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Due</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-soft)]">
            {(q.data ?? []).map((inv) => (
              <tr key={inv.id}>
                <td className="px-4 py-3 font-bold text-[var(--text-main)]">{inv.invoice_number}</td>
                <td className="px-4 py-3">{inv.client_company ?? "—"}</td>
                <td className="px-4 py-3 font-semibold">₹{Number(inv.amount).toLocaleString()}</td>
                <td className="px-4 py-3 text-xs font-bold uppercase text-[var(--brand-primary)]">{inv.status}</td>
                <td className="px-4 py-3">{inv.due_date ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnnouncementsView({ onChanged }: { onChanged: () => void }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const q = useQuery({ queryKey: ["admin", "announcements"], queryFn: () => adminApi.getAnnouncements() });
  const add = useMutation({
    mutationFn: () => adminApi.createAnnouncement({ title, body }),
    onSuccess: () => { toast.success("Announcement published."); setTitle(""); setBody(""); onChanged(); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="space-y-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)]">
        <input required placeholder="Announcement title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border-soft)] px-3 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <textarea required rows={3} placeholder="Write announcement..." value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded-xl border border-[var(--border-soft)] px-3 py-2 text-xs focus:border-[var(--brand-primary)] focus:outline-hidden" />
        <Button type="submit" size="sm" className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">Publish Announcement</Button>
      </form>
      <div className="space-y-3">
        {(q.data ?? []).map((a) => (
          <div key={a.id} className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
            <h3 className="font-poppins text-sm font-bold text-[var(--text-main)]">{a.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">{a.body}</p>
            <p className="mt-2 text-[11px] text-[var(--text-muted)]">Posted by {a.author_name ?? "Admin"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AuditLogsView() {
  const q = useQuery({ queryKey: ["admin", "audit-logs"], queryFn: () => adminApi.getAuditLogs() });
  return (
    <div className="overflow-x-auto rounded-2xl bg-[var(--surface-bg)] shadow-[var(--shadow-card-soft)]">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
          <tr><th className="px-4 py-3">Module</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Time</th></tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-soft)]">
          {(q.data ?? []).map((l) => (
            <tr key={l.id}>
              <td className="px-4 py-3 font-bold text-[var(--text-main)]">{l.module}</td>
              <td className="px-4 py-3 text-[10px] font-bold uppercase text-[var(--brand-primary)]">{l.action}</td>
              <td className="px-4 py-3 text-[var(--text-main)]">{l.description}</td>
              <td className="px-4 py-3">{l.actor_name ?? "System"}</td>
              <td className="px-4 py-3 text-[var(--text-muted)]">{l.created_at}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReportsSummaryView() {
  const q = useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => adminApi.getDashboard() });
  if (!q.data) return <p className="text-sm text-[var(--text-muted)]">Loading analytics...</p>;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        ["Active Clients", q.data.stats.active_clients],
        ["Total Projects", q.data.stats.total_projects],
        ["Completed Tasks", q.data.stats.completed_tasks],
        ["Overdue Tasks", q.data.stats.overdue_tasks],
        ["Team Productivity", `${q.data.stats.team_productivity}%`],
        ["Attendance Today", q.data.stats.attendance_today],
      ].map(([label, val]) => (
        <div key={String(label)} className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <p className="text-xs font-semibold text-[var(--text-muted)]">{label}</p>
          <p className="mt-1 font-poppins text-2xl font-bold text-[var(--text-main)]">{val}</p>
        </div>
      ))}
    </div>
  );
}

function SettingsRolesView() {
  const roles = [
    ["Super Admin", "Full system control, billing, security, and role management."],
    ["Admin", "Manage clients, employees, projects, tasks, approvals, and reports."],
    ["HR Manager", "Manage employee directory, attendance, leave, and onboarding."],
    ["Project Manager", "Manage client projects, deadlines, and task assignments."],
    ["Team Leader", "Review assigned tasks, comments, and daily progress."],
    ["Employee", "View assigned tasks, SOPs, and mark attendance."],
  ];
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {roles.map(([role, desc]) => (
        <div key={role} className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <div className="flex items-center gap-2 text-[var(--brand-primary)]">
            <ShieldCheck className="size-4" />
            <h3 className="font-poppins text-sm font-bold text-[var(--text-main)]">{role}</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{desc}</p>
        </div>
      ))}
    </div>
  );
}

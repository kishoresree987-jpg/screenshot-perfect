import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  ArrowLeft,
  Bell,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Download,
  LogOut,
  Settings,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";
import { RequireRole } from "@/features/auth/components/require-role";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/_authenticated/admin_/dashboard")({
  head: () => ({
    meta: [
      { title: "Attendance HRMS | Appel Groups" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AttendanceHrmsRoute,
});

type TabId = "dashboard" | "employees" | "clock-logs" | "approvals" | "payroll" | "tracking" | "settings";

interface DashboardData {
  year: number;
  month: number;
  kpis: {
    total_employees: number;
    working_days: number;
    present_today: number;
    absent_today: number;
    late_today: number;
    pending_approvals: number;
  };
  dates: Array<{ day: number; date: string; weekday: string; is_off: boolean; is_holiday: boolean; holiday_name: string | null }>;
  employees: Array<{
    id: number;
    name: string;
    employee_code: string;
    designation: string;
    department_name: string;
    daily: Record<string, string>;
    counts: {
      present: number;
      absent: number;
      late: number;
      leave: number;
      half_day: number;
      earned_leave: number;
      holiday: number;
      off: number;
    };
    monthly_salary: number;
    per_day_salary: number;
    deductions: number;
    updated_salary: number;
  }>;
  departments: Array<{ id: number; name: string }>;
  designations: string[];
}

const CELL_STYLE: Record<string, string> = {
  P: "bg-emerald-50 text-emerald-700",
  A: "bg-[#8E0A20]/10 text-[#8E0A20]",
  LT: "bg-amber-50 text-amber-700",
  L: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
  HL: "bg-amber-50 text-amber-700",
  EL: "bg-emerald-50 text-emerald-700",
  H: "bg-[var(--page-tint)] text-[var(--text-muted)]",
  OFF: "bg-[var(--page-tint)] text-[var(--text-muted)]/70",
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function RedLogoMark() {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)]">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M5.5 18.5 11.2 5.8a.9.9 0 0 1 1.6 0l5.7 12.7"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function AttendanceHrmsRoute() {
  return (
    <RequireRole roles={["admin"]}>
      <AttendanceHrmsPage />
    </RequireRole>
  );
}

function AttendanceHrmsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const now = new Date();
  const [tab, setTab] = useState<TabId>("dashboard");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [hideSummary, setHideSummary] = useState(false);

  const dashQuery = useQuery({
    queryKey: ["attendance", "dashboard", year, month, search, deptFilter, statusFilter],
    queryFn: async () => {
      const query: Record<string, string | number> = { year, month };
      if (search) query["search"] = search;
      if (deptFilter) query["department_id"] = deptFilter;
      if (statusFilter) query["status"] = statusFilter;
      return (await api.get<{ success: boolean; data: DashboardData }>("/api/attendance/dashboard", { query })).data;
    },
  });

  const logsQuery = useQuery({
    queryKey: ["attendance", "clock-logs"],
    queryFn: async () =>
      (await api.get<{ data: Array<{ id: number; employee_name: string; log_date: string; clock_in: string; clock_out: string | null; worked_minutes: number; overtime_minutes: number; is_late: number; status: string }> }>("/api/attendance/clock-logs")).data,
    enabled: tab === "clock-logs" || tab === "tracking",
  });

  const approvalsQuery = useQuery({
    queryKey: ["attendance", "approvals"],
    queryFn: async () =>
      (await api.get<{ data: { leaves: Array<{ id: number; employee_name: string; leave_type_name: string; start_date: string; end_date: string; days: number; reason: string; status: string }> } }>("/api/attendance/approvals")).data,
    enabled: tab === "approvals",
  });

  const settingsQuery = useQuery({
    queryKey: ["attendance", "settings"],
    queryFn: async () =>
      (await api.get<{ data: { settings: Array<{ setting_key: string; setting_value: string }>; holidays: Array<{ id: number; holiday_date: string; name: string }> } }>("/api/attendance/settings")).data,
    enabled: tab === "settings",
  });

  const clockInMut = useMutation({
    mutationFn: () => api.post("/api/attendance/clock-in"),
    onSuccess: () => {
      toast.success("Clocked in.");
      void qc.invalidateQueries({ queryKey: ["attendance"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const clockOutMut = useMutation({
    mutationFn: () => api.post("/api/attendance/clock-out"),
    onSuccess: () => {
      toast.success("Clocked out.");
      void qc.invalidateQueries({ queryKey: ["attendance"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const reviewMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: "approved" | "rejected" }) =>
      api.post(`/api/attendance/leaves/${id}/review`, { body: { status } }),
    onSuccess: () => {
      toast.success("Leave request updated.");
      void qc.invalidateQueries({ queryKey: ["attendance"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const handleLogout = async () => {
    await logout();
    await navigate({ to: "/login" });
  };

  const navItems: Array<{ id: TabId; label: string; icon: typeof Calendar }> = [
    { id: "dashboard", label: "Dashboard", icon: CalendarCheck2 },
    { id: "employees", label: "Employees", icon: Users },
    { id: "clock-logs", label: "Clock Logs", icon: Clock },
    { id: "approvals", label: "Approvals", icon: CheckCircle2 },
    { id: "payroll", label: "Payroll", icon: Wallet },
    { id: "tracking", label: "Tracking", icon: Activity },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const d = dashQuery.data;

  return (
    <div className="min-h-screen bg-[var(--page-tint)] font-sans text-[var(--text-main)]">
      {/* Top Corporate HRMS Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-white">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" title="Back to Portal" className="flex items-center gap-2.5">
              <RedLogoMark />
              <div className="hidden leading-tight sm:block">
                <p className="font-poppins text-sm tracking-[0.06em] text-[var(--text-main)]">
                  <span className="font-bold">APPEL</span>{" "}
                  <span className="font-normal text-[var(--brand-primary)]">GROUPS</span>
                </p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  ATTENDANCE HRMS
                </p>
              </div>
            </Link>
          </div>

          <nav className="hidden items-center gap-1 overflow-x-auto lg:flex" aria-label="HRMS Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[var(--brand-primary)] text-white"
                      : "text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("approvals")}
              className="relative rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
              title="Pending approvals"
            >
              <Bell className="size-[18px]" />
              {(d?.kpis.pending_approvals ?? 0) > 0 ? (
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[9px] font-bold text-white">
                  {d?.kpis.pending_approvals}
                </span>
              ) : null}
            </button>

            <Avatar className="size-8 bg-[var(--brand-primary)] text-white">
              <AvatarFallback className="bg-[var(--brand-primary)] text-xs font-bold text-white">
                {(user?.name ?? "AD").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => void handleLogout()}
              title="Logout"
              className="size-9 rounded-full text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>

        {/* Mobile sub-nav */}
        <div className="flex gap-1 overflow-x-auto border-t border-[var(--border-soft)] px-4 py-2 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                tab === item.id ? "bg-[var(--brand-primary)] text-white" : "text-[var(--text-muted)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6">
        {/* Top banner */}
        <div className="flex flex-col justify-between gap-3 rounded-3xl bg-[var(--brand-primary)] p-5 text-white shadow-[0_14px_34px_-18px_rgba(209,15,47,0.55)] sm:flex-row sm:items-center sm:p-6">
          <div>
            <Link to="/" className="mb-1 inline-flex items-center gap-1 text-xs text-white/80 hover:text-white">
              <ArrowLeft className="size-3.5" /> Back to Control Center
            </Link>
            <h1 className="font-poppins text-2xl font-bold tracking-tight">
              APPEL GROUPS Attendance Dashboard
            </h1>
            <p className="text-xs text-white/85">
              {MONTHS[month - 1]} {year} · Real-time MySQL attendance matrix &amp; payroll tracking
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => clockInMut.mutate()}
              className="rounded-full bg-white font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]"
            >
              Clock In
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => clockOutMut.mutate()}
              className="rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              Clock Out
            </Button>
            <a
              href={`/api/attendance/export?year=${year}&month=${month}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Download className="size-3.5" /> Export CSV
            </a>
          </div>
        </div>

        {/* 5 Live KPI Cards */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            { label: "Total Employees", value: d?.kpis.total_employees ?? "—", icon: Users, color: "bg-[var(--brand-tint)] text-[var(--brand-primary)]" },
            { label: "Working Days", value: d?.kpis.working_days ?? "—", icon: Calendar, color: "bg-[var(--brand-tint)] text-[var(--brand-primary)]" },
            { label: "Present Today", value: d?.kpis.present_today ?? "—", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600" },
            { label: "Absent Today", value: d?.kpis.absent_today ?? "—", icon: XCircle, color: "bg-[#8E0A20]/10 text-[#8E0A20]" },
            { label: "Late Today", value: d?.kpis.late_today ?? "—", icon: Clock, color: "bg-amber-50 text-amber-600" },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-[var(--shadow-card-soft)]">
                <div>
                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">{k.label}</p>
                  <p className="mt-1 font-poppins text-2xl font-bold text-[var(--text-main)]">{k.value}</p>
                </div>
                <span className={`flex size-10 items-center justify-center rounded-xl ${k.color}`}>
                  <Icon className="size-5" />
                </span>
              </div>
            );
          })}
        </section>

        {/* TAB 1: Monthly Attendance Calendar Matrix */}
        {tab === "dashboard" ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card-soft)]">
              <div className="flex flex-wrap items-center gap-2">
                <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs font-medium">
                  {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
                <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs font-medium">
                  {[2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employee or ID..."
                  className="h-9 w-48 rounded-xl border border-[var(--border-soft)] px-3 text-xs"
                />
                <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs">
                  <option value="">All Departments</option>
                  {(d?.departments ?? []).map((dep) => <option key={dep.id} value={dep.id}>{dep.name}</option>)}
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-xl border border-[var(--border-soft)] px-3 text-xs">
                  <option value="">All Statuses</option>
                  <option value="present">Present (P)</option>
                  <option value="absent">Absent (A)</option>
                  <option value="late">Late (LT)</option>
                  <option value="leave">Leave (L)</option>
                </select>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => setHideSummary((s) => !s)} className="rounded-full border-[var(--border-soft)] text-xs text-[var(--brand-primary)]">
                {hideSummary ? "Show Summary" : "Hide Summary"}
              </Button>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
              {[
                ["P", "Present"], ["A", "Absent"], ["LT", "Late"], ["L", "Leave"],
                ["HL", "Half Day"], ["EL", "Earned Leave"], ["H", "Holiday"], ["OFF", "Weekly Off"],
              ].map(([code, label]) => (
                <span key={code} className={`rounded-full px-2.5 py-0.5 ${CELL_STYLE[code!]}`}>
                  {code} = {label}
                </span>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl bg-white shadow-[var(--shadow-card-soft)]">
              <table className="w-full text-left text-[11px]">
                <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] font-bold uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="sticky left-0 z-10 min-w-[200px] bg-[var(--page-tint)] px-3 py-3">Employee</th>
                    {(d?.dates ?? []).map((dt) => (
                      <th key={dt.date} className={`min-w-[34px] px-1 py-2 text-center ${dt.is_off ? "opacity-60" : ""}`}>
                        <div>{dt.day}</div>
                        <div className="text-[9px] font-normal">{dt.weekday[0]}</div>
                      </th>
                    ))}
                    {!hideSummary ? (
                      <>
                        <th className="px-2 text-center">P</th>
                        <th className="px-2 text-center">A</th>
                        <th className="px-2 text-center">LT</th>
                        <th className="px-2 text-center">L</th>
                        <th className="px-2 text-right">Salary</th>
                        <th className="px-2 text-right">Ded.</th>
                        <th className="px-3 text-right">Net</th>
                      </>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-soft)]">
                  {(d?.employees ?? []).map((emp) => (
                    <tr key={emp.id} className="hover:bg-[var(--brand-tint)]/25">
                      <td className="sticky left-0 z-10 bg-white px-3 py-2.5">
                        <p className="font-bold text-[var(--text-main)]">{emp.name}</p>
                        <p className="text-[10px] text-[var(--text-muted)]">
                          {emp.employee_code} · {emp.designation} · {emp.department_name}
                        </p>
                      </td>
                      {(d?.dates ?? []).map((dt) => {
                        const code = emp.daily[dt.date] ?? "";
                        return (
                          <td key={dt.date} className="px-0.5 py-1.5 text-center">
                            {code ? (
                              <span className={`inline-block min-w-[24px] rounded px-1 py-0.5 text-[10px] font-bold ${CELL_STYLE[code] ?? ""}`}>
                                {code}
                              </span>
                            ) : (
                              <span className="text-[var(--text-muted)]/30">·</span>
                            )}
                          </td>
                        );
                      })}
                      {!hideSummary ? (
                        <>
                          <td className="px-2 text-center font-bold text-emerald-700">{emp.counts.present}</td>
                          <td className="px-2 text-center font-bold text-[#8E0A20]">{emp.counts.absent}</td>
                          <td className="px-2 text-center font-bold text-amber-700">{emp.counts.late}</td>
                          <td className="px-2 text-center font-bold text-[var(--brand-primary)]">{emp.counts.leave}</td>
                          <td className="px-2 text-right">₹{emp.monthly_salary.toLocaleString()}</td>
                          <td className="px-2 text-right text-[#8E0A20]">₹{emp.deductions.toLocaleString()}</td>
                          <td className="px-3 text-right font-bold text-[var(--text-main)]">₹{emp.updated_salary.toLocaleString()}</td>
                        </>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {/* TAB 2: Employees */}
        {tab === "employees" ? (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-[var(--shadow-card-soft)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
                <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Designation</th><th className="px-4 py-3">Department</th><th className="px-4 py-3 text-right">Monthly Salary</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {(d?.employees ?? []).map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3 font-semibold text-[var(--brand-primary)]">{e.employee_code}</td>
                    <td className="px-4 py-3 font-bold text-[var(--text-main)]">{e.name}</td>
                    <td className="px-4 py-3">{e.designation}</td>
                    <td className="px-4 py-3">{e.department_name}</td>
                    <td className="px-4 py-3 text-right font-semibold">₹{e.monthly_salary.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* TAB 3 & 6: Clock Logs / Tracking */}
        {tab === "clock-logs" || tab === "tracking" ? (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-[var(--shadow-card-soft)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
                <tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Clock In</th><th className="px-4 py-3">Clock Out</th><th className="px-4 py-3">Worked (min)</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {(logsQuery.data ?? []).length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">No clock logs yet. Click Clock In above to record one.</td></tr>
                ) : (logsQuery.data ?? []).map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-bold">{l.employee_name}</td>
                    <td className="px-4 py-3">{l.log_date}</td>
                    <td className="px-4 py-3">{l.clock_in}</td>
                    <td className="px-4 py-3">{l.clock_out ?? "Open"}</td>
                    <td className="px-4 py-3">{l.worked_minutes}</td>
                    <td className="px-4 py-3 uppercase font-semibold text-emerald-700">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* TAB 4: Approvals */}
        {tab === "approvals" ? (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-[var(--shadow-card-soft)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
                <tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Leave Type</th><th className="px-4 py-3">Dates</th><th className="px-4 py-3">Days</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {(approvalsQuery.data?.leaves ?? []).length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">No leave requests pending.</td></tr>
                ) : (approvalsQuery.data?.leaves ?? []).map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-bold">{l.employee_name}</td>
                    <td className="px-4 py-3">{l.leave_type_name}</td>
                    <td className="px-4 py-3">{l.start_date} → {l.end_date}</td>
                    <td className="px-4 py-3">{l.days}</td>
                    <td className="px-4 py-3 uppercase font-semibold">{l.status}</td>
                    <td className="px-4 py-3 text-right">
                      {l.status === "pending" ? (
                        <div className="inline-flex gap-1.5">
                          <Button size="sm" onClick={() => reviewMut.mutate({ id: l.id, status: "approved" })} className="h-7 rounded-full bg-emerald-600 px-3 text-[11px] text-white">Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => reviewMut.mutate({ id: l.id, status: "rejected" })} className="h-7 rounded-full px-3 text-[11px] text-[#8E0A20]">Reject</Button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* TAB 5: Payroll */}
        {tab === "payroll" ? (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-[var(--shadow-card-soft)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-[var(--page-tint)] text-[11px] font-bold uppercase text-[var(--text-muted)]">
                <tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3 text-right">Monthly Salary</th><th className="px-4 py-3 text-right">Per-Day</th><th className="px-4 py-3 text-right">Deductions</th><th className="px-4 py-3 text-right">Net Payable</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {(d?.employees ?? []).map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3 font-bold">{e.name}</td>
                    <td className="px-4 py-3 text-right">₹{e.monthly_salary.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">₹{e.per_day_salary.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-[#8E0A20]">₹{e.deductions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700">₹{e.updated_salary.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* TAB 7: Settings */}
        {tab === "settings" ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-5 shadow-[var(--shadow-card-soft)]">
              <h2 className="mb-3 font-poppins text-sm font-bold text-[var(--text-main)]">Attendance Settings (MySQL)</h2>
              <ul className="space-y-2 text-xs">
                {(settingsQuery.data?.settings ?? []).map((s) => (
                  <li key={s.setting_key} className="flex justify-between rounded-xl bg-[var(--page-tint)] px-3 py-2">
                    <span className="font-semibold text-[var(--text-muted)]">{s.setting_key}</span>
                    <span className="font-bold text-[var(--text-main)]">{s.setting_value}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-[var(--shadow-card-soft)]">
              <h2 className="mb-3 font-poppins text-sm font-bold text-[var(--text-main)]">Holiday Calendar ({year})</h2>
              <ul className="space-y-2 text-xs">
                {(settingsQuery.data?.holidays ?? []).map((h) => (
                  <li key={h.id} className="flex justify-between rounded-xl bg-[var(--page-tint)] px-3 py-2">
                    <span className="font-bold text-[var(--text-main)]">{h.name}</span>
                    <span className="text-[var(--brand-primary)]">{h.holiday_date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}

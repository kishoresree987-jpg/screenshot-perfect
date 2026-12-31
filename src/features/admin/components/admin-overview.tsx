import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  RefreshCw,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";

import { adminApi } from "../admin.service";
import { ADMIN_NAV_ITEMS } from "../admin-nav";

// AdminOverview is now self-contained — navigation uses the router directly.
// Props kept for backward-compat but no longer required from parent.
interface AdminOverviewProps {
  onNavigate?: (section: string) => void;
  onQuickAddTask?: () => void;
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  assigned: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
  in_progress: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
  under_review: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  on_hold: "bg-[#FAF7F7] text-[var(--text-muted)]",
  cancelled: "bg-[#8E0A20]/10 text-[#8E0A20]",
};

function labelOf(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatInr(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function AdminOverview({ onQuickAddTask }: AdminOverviewProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  function goTo(sectionId: string) {
    const item = ADMIN_NAV_ITEMS.find((i) => i.id === sectionId);
    if (item) void navigate({ to: item.path as any });
  }

  function handleQuickAdd() {
    if (onQuickAddTask) onQuickAddTask();
    else goTo("tasks");
  }
  const query = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminApi.getDashboard(),
    staleTime: 30_000,
  });

  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  if (query.isPending) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl bg-[var(--brand-tint)]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-[var(--shadow-card-soft)]">
        <AlertTriangle className="mx-auto size-10 text-[var(--status-urgent)]" />
        <h2 className="mt-3 font-poppins text-lg font-bold text-[var(--text-main)]">
          Couldn&apos;t load dashboard stats
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Make sure the PHP backend and MySQL database are running.
        </p>
        <Button
          onClick={() => void query.refetch()}
          className="mt-4 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]"
        >
          <RefreshCw className="size-4" /> Retry
        </Button>
      </div>
    );
  }

  const d = query.data;
  const kpis = [
    {
      label: "Active Clients",
      value: d.stats.active_clients,
      sub: "Currently active",
      icon: Building2,
      tint: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
      section: "clients" as const,
    },
    {
      label: "Total Employees",
      value: d.stats.total_employees,
      sub: "Active team members",
      icon: Users,
      tint: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
      section: "employees" as const,
    },
    {
      label: "Invoice Collected",
      value: formatInr(d.stats.invoice_collected),
      sub: "Recorded payments",
      icon: CheckCircle2,
      tint: "bg-emerald-50 text-emerald-600",
      section: "invoices" as const,
    },
    {
      label: "Invoice Pending",
      value: formatInr(d.stats.invoice_pending),
      sub: "Sent & overdue balance",
      icon: Wallet,
      tint: "bg-amber-50 text-amber-600",
      section: "invoices" as const,
    },
    {
      label: "Pending Tasks",
      value: d.stats.pending_tasks,
      sub: "Needs attention",
      icon: Clock,
      tint: "bg-amber-50 text-amber-600",
      section: "tasks" as const,
    },
    {
      label: "Team Productivity",
      value: `${d.stats.team_productivity}%`,
      sub: `${d.stats.completed_tasks}/${d.stats.total_tasks} tasks completed`,
      icon: TrendingUp,
      tint: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
      section: "performance" as const,
    },
  ];

  const planner = d.today_day_planner ?? { submitted_count: 0, total_hours: 0, entries: [] };

  return (
    <div className="space-y-6">
      {/* Clean Red Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[var(--brand-primary)] p-6 text-white shadow-[0_18px_40px_-20px_rgba(209,15,47,0.55)] sm:p-8">
        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              <span className="size-1.5 rounded-full bg-emerald-300" />
              APPEL GROUPS COMMAND CENTER · ONLINE
            </p>
            <h1 className="mt-3 font-poppins text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {user?.name ?? "Administrator"}
            </h1>
            <p className="mt-1 text-sm text-white/90">
              {todayFormatted} — live overview of clients, employees, billing, tasks and productivity.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              type="button"
              onClick={handleQuickAdd}
              className="rounded-full bg-white font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]"
            >
              + Create Task
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => goTo("tasks")}
              className="rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              Open Task Manager <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 6 Clickable KPI Cards (3x2 grid) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => goTo(kpi.section)}
              className="group flex cursor-pointer items-center justify-between rounded-2xl bg-[var(--surface-bg)] p-5 text-left shadow-[var(--shadow-card-soft)] transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-muted)]">{kpi.label}</p>
                <p className="mt-1.5 truncate font-poppins text-2xl font-bold text-[var(--text-main)]">
                  {kpi.value}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{kpi.sub}</p>
              </div>
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${kpi.tint}`}>
                <Icon className="size-5" />
              </span>
            </button>
          );
        })}
      </section>

      {/* Today's Top Performers (with progress bars) & Today's Day Planner (submitted members & hours) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-poppins text-sm font-bold text-[var(--text-main)]">
              <Award className="size-4 text-amber-500" /> Today&apos;s Top Performers
            </h2>
            <button
              type="button"
              onClick={() => goTo("performance")}
              className="cursor-pointer text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
            >
              View all
            </button>
          </div>
          {d.top_performers.length === 0 ? (
            <p className="rounded-xl bg-[var(--page-tint)] p-6 text-center text-xs text-[var(--text-muted)]">
              No active employees with task records yet.
            </p>
          ) : (
            <ul className="space-y-3.5">
              {d.top_performers.map((p, idx) => {
                const pct =
                  p.total_tasks > 0 ? Math.round((p.completed_tasks / p.total_tasks) * 100) : 0;
                return (
                  <li key={p.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-tint)] text-[11px] font-bold text-[var(--brand-primary)]">
                          {idx + 1}
                        </span>
                        <span className="truncate font-bold text-[var(--text-main)]">{p.name}</span>
                        <span className="hidden truncate text-[11px] text-[var(--text-muted)] sm:inline">
                          · {p.designation ?? p.role}
                        </span>
                      </div>
                      <span className="shrink-0 font-bold text-emerald-700">
                        {pct}% ({p.completed_tasks}/{p.total_tasks})
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--brand-tint)]">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 font-poppins text-sm font-bold text-[var(--text-main)]">
                <CalendarCheck2 className="size-4 text-[var(--brand-primary)]" /> Today&apos;s Day Planner
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {planner.submitted_count} member{planner.submitted_count === 1 ? "" : "s"} submitted
                {planner.total_hours > 0 ? ` · ${planner.total_hours}h total` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => goTo("daily-planner")}
              className="cursor-pointer text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Manage
            </button>
          </div>
          {planner.entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--page-tint)] p-6 text-center">
              <p className="text-xs font-semibold text-[var(--text-main)]">
                No day plans submitted today
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Submitted member plans and hours from MySQL will appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {planner.entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[var(--page-tint)] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--text-main)]">
                      {entry.employee_name}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">{entry.summary}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand-primary)] shadow-xs">
                    {Number(entry.planned_hours)}h
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Recent Activities, Recent Task Updates, Upcoming Deadlines */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-poppins text-sm font-bold text-[var(--text-main)]">
              Recent Activities
            </h2>
            <button
              type="button"
              onClick={() => goTo("audit-logs")}
              className="cursor-pointer text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Audit log
            </button>
          </div>
          <ul className="space-y-3">
            {d.recent_activities.length === 0 ? (
              <li className="text-xs text-[var(--text-muted)]">No recent activities yet.</li>
            ) : (
              d.recent_activities.map((act) => (
                <li key={act.id} className="border-l-2 border-[var(--brand-primary)]/30 pl-3">
                  <p className="text-xs font-semibold text-[var(--text-main)]">{act.description}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">
                    {act.module} · {act.actor_name ?? "System"}
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <h2 className="mb-4 font-poppins text-sm font-bold text-[var(--text-main)]">
            Recent Task Updates
          </h2>
          <ul className="space-y-3">
            {d.recent_task_updates.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--page-tint)] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[var(--text-main)]">{t.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{t.progress}% complete</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[t.status] ?? ""}`}
                >
                  {labelOf(t.status)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <h2 className="mb-4 font-poppins text-sm font-bold text-[var(--text-main)]">
            Upcoming Deadlines
          </h2>
          <ul className="space-y-3">
            {d.upcoming_deadlines.length === 0 ? (
              <li className="text-xs text-[var(--text-muted)]">No upcoming deadlines.</li>
            ) : (
              d.upcoming_deadlines.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[var(--page-tint)] px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--text-main)]">{t.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {t.project_name ?? "General"}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--text-muted)]">
                    {t.due_date}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      {/* Project Progress, Department Performance, Monthly Analytics Chart */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <h2 className="mb-4 font-poppins text-sm font-bold text-[var(--text-main)]">
            Project Progress
          </h2>
          <div className="space-y-4">
            {d.project_progress.map((p) => (
              <div key={p.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="truncate font-bold text-[var(--text-main)]">{p.name}</span>
                  <span className="font-semibold text-[var(--brand-primary)]">{p.progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--brand-tint)]">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)]"
                    style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }}
                  />
                </div>
                <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                  {p.client_company ?? "Internal"}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <h2 className="mb-4 font-poppins text-sm font-bold text-[var(--text-main)]">
            Department Performance
          </h2>
          <div className="space-y-3.5">
            {d.department_performance.map((dept) => (
              <div key={dept.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-main)]">{dept.name}</span>
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">
                    {dept.avg_progress}% ({dept.completed_tasks}/{dept.total_tasks})
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--brand-tint)]">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)]"
                    style={{ width: `${Math.min(100, Math.max(0, Number(dept.avg_progress)))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)]">
          <h2 className="mb-4 font-poppins text-sm font-bold text-[var(--text-main)]">
            Monthly Analytics
          </h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.monthly_analytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe6e8" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6f5f62" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6f5f62" }} />
                <Tooltip />
                <Bar dataKey="total" name="Total Tasks" fill="#D10F2F" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#16A36A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}

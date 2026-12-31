import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bell,
  HelpCircle,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";
import { cn } from "@/lib/utils";

import {
  ADMIN_BOTTOM_ITEMS,
  ADMIN_NAV_ITEMS,
  sectionFromPath,
} from "../admin-nav";

interface AdminShellProps {
  onQuickAddTask: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  pendingCount?: number;
  children: ReactNode;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AG";
  if (parts.length === 1) return (parts[0]?.slice(0, 2) ?? "AG").toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

function RedLogoMark() {
  return (
    <span
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-5">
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

export function AdminShell({
  onQuickAddTask,
  searchQuery,
  onSearchChange,
  pendingCount = 0,
  children,
}: AdminShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const activeSection = sectionFromPath(pathname);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    await navigate({ to: "/login" });
  };

  // ---------------------------------------------------------------- //
  //  Sidebar content — shared between desktop and mobile drawer
  // ---------------------------------------------------------------- //
  const SidebarContent = (
    <div className="flex h-full flex-col border-r border-[var(--border-soft)] bg-[var(--surface-bg)] text-[var(--text-main)]">

      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-soft)] px-4">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <RedLogoMark />
          {!collapsed ? (
            <div className="min-w-0 leading-tight">
              <p className="truncate font-poppins text-sm tracking-[0.06em] text-[var(--text-main)]">
                <span className="font-bold">APPEL</span>{" "}
                <span className="font-normal text-[var(--brand-primary)]">GROUPS</span>
              </p>
              <p className="truncate text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                COMMAND CENTER
              </p>
            </div>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Scrollable nav — 19 items */}
      <nav
        className="flex-1 overflow-y-auto px-2.5 py-3"
        aria-label="Admin navigation"
      >
        <ul className="space-y-0.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const showBadge = item.id === "approvals" && pendingCount > 0;

            return (
              <li key={item.id}>
                <Link
                  to={item.path as any}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all",
                    isActive
                      ? "bg-[var(--brand-primary)] text-white shadow-[0_4px_14px_-4px_rgba(209,15,47,0.5)]"
                      : "text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-[17px] shrink-0",
                      isActive ? "text-white" : "text-[var(--text-muted)]",
                    )}
                  />
                  {!collapsed ? (
                    <span className="flex flex-1 items-center justify-between truncate">
                      <span className="truncate">{item.label}</span>
                      {showBadge ? (
                        <span className="ml-2 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-[#1C0A0D]">
                          {pendingCount}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Pinned bottom — Workspace + Logout */}
      <div className="shrink-0 border-t border-[var(--border-soft)] px-2.5 py-2.5">
        {/* Collapse toggle — desktop only */}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="mb-2 hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] lg:flex"
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <>
              <PanelLeftClose className="size-4" />
              <span>Collapse</span>
            </>
          )}
        </button>

        <ul className="space-y-0.5">
          {ADMIN_BOTTOM_ITEMS.map((item) => {
            const Icon = item.icon;

            if (item.isLogout) {
              return (
                <li key="logout">
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    title={collapsed ? "Logout" : undefined}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-[var(--status-urgent)] transition-all hover:bg-[#8E0A20]/10"
                  >
                    <Icon className="size-[17px] shrink-0" />
                    {!collapsed ? <span className="truncate">Logout</span> : null}
                  </button>
                </li>
              );
            }

            return (
              <li key="workspace">
                <Link
                  to={(item.path ?? "/") as any}
                  title={collapsed ? item.label : undefined}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-[var(--text-main)] transition-all hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
                >
                  <Icon className="size-[17px] shrink-0 text-[var(--text-muted)]" />
                  {!collapsed ? <span className="truncate">{item.label}</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--page-tint)] font-sans text-[var(--text-main)]">

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 lg:block",
          collapsed ? "w-[68px]" : "w-60",
        )}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-60 shrink-0 shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      ) : null}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--surface-bg)] px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {/* Hamburger — mobile */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            {/* Back to workspace link */}
            <Link
              to="/"
              title="Back to Workspace"
              className="hidden items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-tint)] sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" />
              Portal
            </Link>

            {/* Global search */}
            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search… (Ctrl+K)"
                className="h-9 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] pl-9 pr-3 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              onClick={onQuickAddTask}
              size="sm"
              className="h-9 rounded-full bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--brand-primary-hover)]"
            >
              <Plus className="size-4" />
              <span className="hidden sm:inline">Quick Add</span>
            </Button>

            {/* Bell */}
            <Link
              to={"/admin/broadcast-master" as any}
              title="Notifications"
              className="relative rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
            >
              <Bell className="size-[18px]" />
              {pendingCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-amber-500" />
              ) : null}
            </Link>

            <Link
              to="/sop-rules"
              title="SOP & Help"
              className="hidden rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] sm:inline-flex"
            >
              <HelpCircle className="size-[18px]" />
            </Link>

            <Link
              to={"/admin/task-deadline-rules" as any}
              title="Security & Rules"
              className="hidden rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] sm:inline-flex"
            >
              <ShieldCheck className="size-[18px]" />
            </Link>

            <Link
              to={"/admin/employee-management" as any}
              title="Settings"
              className="hidden rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] sm:inline-flex"
            >
              <Settings className="size-[18px]" />
            </Link>

            <div className="mx-1 hidden h-6 w-px bg-[var(--border-soft)] sm:block" />

            <div className="hidden items-center gap-2 sm:flex">
              <Avatar className="size-8 bg-[var(--brand-primary)] text-white">
                <AvatarFallback className="bg-[var(--brand-primary)] text-xs font-bold text-white">
                  {getInitials(user?.name ?? "Admin")}
                </AvatarFallback>
              </Avatar>
              <div className="max-w-[120px] leading-tight">
                <p className="truncate text-xs font-bold text-[var(--text-main)]">{user?.name}</p>
                <p className="truncate text-[10px] font-medium capitalize text-[var(--text-muted)]">
                  {user?.role}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => void handleLogout()}
              title="Logout"
              aria-label="Logout"
              className="size-9 rounded-full text-[var(--brand-primary)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary-hover)]"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        {/* Page body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

import { Link, useNavigate } from "@tanstack/react-router";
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

import { ADMIN_NAV_GROUPS, type AdminSectionId } from "../admin-nav";

interface AdminShellProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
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
  activeSection,
  onSelectSection,
  onQuickAddTask,
  searchQuery,
  onSearchChange,
  pendingCount = 0,
  children,
}: AdminShellProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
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

  const handleLogout = async () => {
    await logout();
    await navigate({ to: "/login" });
  };

  const SidebarContent = (
    <div className="flex h-full flex-col border-r border-[var(--border-soft)] bg-[var(--surface-bg)] text-[var(--text-main)]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[var(--border-soft)] px-4">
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

      {/* Navigation groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin sidebar">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed ? (
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {group.label}
              </p>
            ) : null}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = !item.externalTo && activeSection === item.id;
                const showBadge = item.id === "approvals" && pendingCount > 0;

                if (item.externalTo) {
                  return (
                    <li key={`${group.label}-${item.label}`}>
                      <Link
                        to={item.externalTo}
                        onClick={() => setMobileOpen(false)}
                        title={item.label}
                        className="flex items-center gap-3 rounded-full px-3 py-2 text-[13px] font-medium text-[var(--text-main)] transition-all hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
                      >
                        <Icon className="size-[17px] shrink-0 text-[var(--text-muted)]" />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={`${group.label}-${item.id}`}>
                    <button
                      type="button"
                      title={item.label}
                      onClick={() => {
                        onSelectSection(item.id);
                        setMobileOpen(false);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-full px-3 py-2 text-[13px] font-medium transition-all",
                        isActive
                          ? "bg-[var(--brand-primary)] text-white shadow-[0_6px_16px_-6px_rgba(209,15,47,0.6)]"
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
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="hidden border-t border-[var(--border-soft)] p-3 lg:block">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          {!collapsed ? <span>Collapse Sidebar</span> : null}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--page-tint)] font-sans text-[var(--text-main)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 lg:block",
          collapsed ? "w-[74px]" : "w-64",
        )}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0 shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--surface-bg)] px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <Link
              to="/"
              title="Back to Workspace Control Center"
              className="hidden items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-tint)] sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" />
              Portal
            </Link>

            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (activeSection !== "tasks" && e.target.value.trim().length > 0) {
                    onSelectSection("tasks");
                  }
                }}
                placeholder="Search tasks, workspace... (Ctrl+K)"
                className="h-9 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] pl-9 pr-3 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20"
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              onClick={onQuickAddTask}
              size="sm"
              className="h-9 rounded-full bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--brand-primary-hover)]"
            >
              <Plus className="size-4" />
              <span className="hidden sm:inline">Quick Add Task</span>
            </Button>

            <button
              type="button"
              onClick={() => onSelectSection("announcements")}
              title="Notifications & Announcements"
              className="relative rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
            >
              <Bell className="size-[18px]" />
              {pendingCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-amber-500" />
              ) : null}
            </button>

            <Link
              to="/sop-rules"
              title="SOP & Help"
              className="hidden rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] sm:inline-flex"
            >
              <HelpCircle className="size-[18px]" />
            </Link>

            <button
              type="button"
              onClick={() => onSelectSection("approvals")}
              title="Security & Approvals"
              className="hidden rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] sm:inline-flex"
            >
              <ShieldCheck className="size-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => onSelectSection("settings")}
              title="Settings"
              className="hidden rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] sm:inline-flex"
            >
              <Settings className="size-[18px]" />
            </button>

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

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

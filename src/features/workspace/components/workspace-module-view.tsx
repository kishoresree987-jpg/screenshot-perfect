import { Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";

import { WorkspaceHeader } from "./workspace-header";
import type { WorkspaceModule } from "../modules";

interface WorkspaceModuleViewProps {
  module: WorkspaceModule;
}

export function WorkspaceModuleView({ module }: WorkspaceModuleViewProps) {
  const { user } = useAuth();
  const Icon = module.icon;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[var(--page-tint)] font-sans text-[var(--text-main)]">
      <WorkspaceHeader />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-3xl bg-[var(--surface-bg)] p-8 text-center shadow-[var(--shadow-card-soft)] sm:p-12">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[var(--brand-tint)]">
              <Icon className="size-8 text-[var(--brand-primary)]" strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--brand-primary)]">
            Module {module.number}
          </p>
          <h1 className="mt-2 font-poppins text-3xl font-bold tracking-tight text-[var(--text-main)] sm:text-4xl">
            {module.title}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {module.description}
          </p>

          <div className="mx-auto mt-8 max-w-md rounded-2xl bg-[var(--brand-tint)] p-4 text-left">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-[var(--text-main)] sm:text-sm">
                {user
                  ? `Signed in as ${user.name} (${user.role}). This module workspace is ready to connect to its backend data endpoints.`
                  : "Sign in to access your role-specific records and actions in this module."}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-full border-[var(--border-soft)] bg-white px-6 text-[var(--brand-primary)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]"
            >
              <Link to="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to Control Center
              </Link>
            </Button>
            {!user ? (
              <Button
                asChild
                className="h-11 rounded-full bg-[var(--brand-primary)] px-6 text-white hover:bg-[var(--brand-primary-hover)]"
              >
                <Link to="/login">Sign In to Continue</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}

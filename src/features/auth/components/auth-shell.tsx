import { Clock3, FolderKanban, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/logo";
import { appConfig } from "@/config/app";

import { SupportDialog } from "./support-dialog";

const HIGHLIGHTS = [
  { icon: Clock3, title: "Attendance and payroll", text: "Clock logs, leave and salary in sync." },
  {
    icon: FolderKanban,
    title: "Tasks and client work",
    text: "Every project, file and SOP in reach.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    text: "Each person sees only what they should.",
  },
] as const;

/** Decorative rings and grid for the brand panel. */
function BrandBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-24 -top-24 size-96 rounded-full bg-primary/30 blur-3xl" />
      <div className="absolute -bottom-32 right-0 size-80 rounded-full bg-teal/20 blur-3xl" />
      <svg
        className="absolute inset-0 size-full text-navy-foreground"
        preserveAspectRatio="xMaxYMax slice"
        viewBox="0 0 800 900"
      >
        <defs>
          <pattern id="auth-dots" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="currentColor" opacity="0.14" />
          </pattern>
          <linearGradient id="auth-dots-fade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id="auth-dots-mask">
            <rect width="800" height="900" fill="url(#auth-dots-fade)" />
          </mask>
        </defs>
        <rect width="800" height="900" fill="url(#auth-dots)" mask="url(#auth-dots-mask)" />
        <g fill="none" stroke="currentColor">
          <circle cx="760" cy="860" r="180" opacity="0.14" />
          <circle cx="760" cy="860" r="300" opacity="0.1" />
          <circle cx="760" cy="860" r="430" opacity="0.07" />
          <circle cx="760" cy="860" r="570" opacity="0.05" />
        </g>
      </svg>
    </div>
  );
}

interface AuthShellProps {
  children: ReactNode;
}

/** Split-screen layout shared by sign-in, password reset and admin sign-up. */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden flex-col justify-between bg-navy-gradient p-12 text-navy-foreground lg:flex xl:p-16">
        <BrandBackdrop />
        <Logo tone="light" className="relative" />

        <div className="relative max-w-lg space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/15 bg-navy-foreground/5 px-3 py-1 text-xs font-medium tracking-wide text-navy-foreground/80">
            <span className="size-1.5 rounded-full bg-teal" />
            {appConfig.product}
          </p>
          <h2 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
            One workspace for
            <br />
            every working day.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-navy-foreground/70">
            {appConfig.description}
          </p>
          <ul className="space-y-4 pt-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4">
                <span className="grid size-10 shrink-0 place-content-center rounded-lg border border-navy-foreground/15 bg-navy-foreground/5">
                  <Icon className="size-5 text-teal" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-sm text-navy-foreground/60">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-navy-foreground/50">
          © 2026 {appConfig.company}. Authorised personnel only.
        </p>
      </aside>

      <main className="flex min-h-screen min-w-0 flex-col px-4 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-4">
          <Logo className="lg:invisible" />
          <SupportDialog />
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-card animate-in fade-in slide-in-from-bottom-2 duration-500 sm:p-10">
            {children}
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground lg:hidden">
          © 2026 {appConfig.company}. Authorised personnel only.
        </p>
      </main>
    </div>
  );
}

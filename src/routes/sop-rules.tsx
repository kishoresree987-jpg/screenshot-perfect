import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Eye, FileText } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SOP_PROCEDURES, type SopProcedure } from "@/features/workspace/sop-procedures";

export const Route = createFileRoute("/sop-rules")({
  head: () => ({
    meta: [
      { title: "SOP & Rules | Appel Groups Workspace" },
      { name: "description", content: "Standard procedures for your assigned roles." },
    ],
  }),
  component: SopRulesPage,
});

function SopRulesPage() {
  const [selected, setSelected] = useState<SopProcedure | null>(null);

  return (
    <div className="min-h-screen bg-[var(--page-tint)] font-sans text-[var(--text-main)]">
      {/* Red Header Banner */}
      <header className="sticky top-0 z-20 bg-[var(--brand-primary)] text-white shadow-[0_6px_24px_-8px_rgba(209,15,47,0.45)]">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-6">
          <Link
            to="/"
            aria-label="Back to Workspace Control Center"
            title="Back to Workspace Control Center"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 transition-colors hover:bg-white/25 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>

          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/20 ring-1 ring-white/25">
            <BookOpen className="size-5 text-white" aria-hidden="true" />
          </div>

          <div className="min-w-0 leading-tight">
            <h1 className="truncate font-poppins text-lg font-bold tracking-tight sm:text-xl">
              SOP &amp; Rules
            </h1>
            <p className="truncate text-xs text-white/85 sm:text-[13px]">
              Standard procedures for your assigned roles.
            </p>
          </div>
        </div>
      </header>

      {/* Procedures Grid */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <p className="mb-5 text-sm font-medium text-[var(--text-muted)]">
          {SOP_PROCEDURES.length} procedures available
        </p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SOP_PROCEDURES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl bg-[var(--surface-bg)] p-5 shadow-[var(--shadow-card-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-16px_rgba(209,15,47,0.22)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white shadow-[0_8px_18px_-8px_rgba(209,15,47,0.55)]">
                    <Icon className="size-6" strokeWidth={1.9} aria-hidden="true" />
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-tint)] px-2.5 py-1 text-[11px] font-semibold text-[var(--brand-primary)]">
                    <FileText className="size-3" aria-hidden="true" />
                    PDF
                  </span>
                </div>

                <div className="mt-4 flex-1">
                  <h2 className="font-poppins text-[17px] font-bold tracking-tight text-[var(--text-main)]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[var(--brand-primary)]">
                    Role: {item.role}
                  </p>
                  <p className="mt-1 truncate text-xs text-[var(--text-muted)]" title={item.fileName}>
                    {item.fileName}
                  </p>
                </div>

                <Button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="mt-5 h-10 w-full rounded-full bg-[var(--brand-primary)] text-sm font-semibold text-white shadow-[0_6px_16px_-8px_rgba(209,15,47,0.65)] transition-colors hover:bg-[var(--brand-primary-hover)]"
                >
                  <Eye className="size-4" aria-hidden="true" />
                  View PDF
                </Button>
              </article>
            );
          })}
        </div>
      </main>

      {/* PDF Preview Modal */}
      <Dialog open={selected !== null} onOpenChange={(open) => (!open ? setSelected(null) : null)}>
        <DialogContent className="sm:max-w-lg">
          {selected ? (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white">
                    <selected.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 text-left">
                    <DialogTitle className="font-poppins text-lg text-[var(--text-main)]">
                      {selected.title}
                    </DialogTitle>
                    <DialogDescription className="text-xs font-medium text-[var(--brand-primary)]">
                      Role: {selected.role}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="mt-2 rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--page-tint)] p-6 text-center">
                <FileText className="mx-auto size-10 text-[var(--brand-primary)]" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-[var(--text-main)]">{selected.fileName}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  Place this PDF file in{" "}
                  <code className="rounded bg-white px-1.5 py-0.5 text-[11px] ring-1 ring-[var(--border-soft)]">
                    public/sops/{selected.fileName}
                  </code>{" "}
                  to preview and download it here.
                </p>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

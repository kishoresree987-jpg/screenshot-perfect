import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, KeyRound, Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { adminApi, type CredentialItem, type CredentialRevealed } from "../admin.service";

export function CredentialsView() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CredentialItem | null>(null);
  const [revealed, setRevealed] = useState<Record<number, CredentialRevealed>>({});
  const [showSecret, setShowSecret] = useState<Record<number, boolean>>({});
  const [form, setForm] = useState({ client_id: "", label: "", url: "", username: "", secret: "", notes: "" });

  type CredentialFormErrors = {
    client_id?: string;
    label?: string;
    secret?: string;
  };
  const [errors, setErrors] = useState<CredentialFormErrors>({});

  const q = useQuery({
    queryKey: ["admin", "credentials", search, clientFilter],
    queryFn: () => adminApi.getCredentials({
      ...(search ? { search } : {}),
      ...(clientFilter ? { client_id: Number(clientFilter) } : {}),
    }),
  });

  const clientsQ = useQuery({
    queryKey: ["admin", "clients", "standard", "", ""],
    queryFn: () => adminApi.getClients(),
  });

  const invalidate = () => void qc.invalidateQueries({ queryKey: ["admin", "credentials"] });

  const create = useMutation({
    mutationFn: () => adminApi.createCredential({ ...form, client_id: Number(form.client_id) }),
    onSuccess: () => { toast.success("Credential stored (encrypted)."); setModalOpen(false); resetForm(); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: number) => adminApi.deleteCredential(id),
    onSuccess: () => { toast.success("Credential deleted."); setDeleteTarget(null); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const reveal = useMutation({
    mutationFn: (id: number) => adminApi.revealCredential(id),
    onSuccess: (data, id) => {
      setRevealed((prev) => ({ ...prev, [id]: data }));
      toast("Credential revealed. This action has been logged.", { icon: "🔍" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function resetForm() {
    setForm({ client_id: "", label: "", url: "", username: "", secret: "", notes: "" });
    setErrors({});
  }

  function setF(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field as keyof CredentialFormErrors]; return n; });
  }

  function validate() {
    const e: CredentialFormErrors = {};
    if (!form.client_id) e.client_id = "Select a client.";
    if (!form.label.trim()) e.label = "Label is required.";
    if (!form.secret.trim()) e.secret = "Secret / password is required.";
    return e;
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    create.mutate();
  }

  const rows = q.data ?? [];
  const allClients = clientsQ.data ?? [];

  const inputCls = (id: keyof CredentialFormErrors | string) =>
    `h-10 w-full rounded-xl border px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20 ${
      errors[id as keyof CredentialFormErrors] ? "border-[var(--status-urgent)]" : "border-[var(--border-soft)] focus:border-[var(--brand-primary)]"
    }`;

  return (
    <div className="space-y-5">
      {/* Admin-only banner */}
      <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <KeyRound className="size-5 shrink-0 text-amber-600" />
        <p className="text-xs font-semibold text-amber-800">
          Admin only. All secrets are AES-256 encrypted at rest. Every reveal is logged with timestamp and IP address.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search label or company…"
              className="h-9 w-52 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] pl-9 pr-3 text-xs focus:border-[var(--brand-primary)] focus:bg-white focus:outline-hidden" />
          </div>
          <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] px-3 text-xs font-medium text-[var(--text-main)]">
            <option value="">All Clients</option>
            {allClients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
          </select>
          {(search || clientFilter) ? (
            <button type="button" onClick={() => { setSearch(""); setClientFilter(""); }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]">
              <X className="size-3" /> Clear
            </button>
          ) : null}
        </div>
        <Button onClick={() => { resetForm(); setModalOpen(true); }}
          className="h-9 rounded-full bg-[var(--brand-primary)] text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)]">
          <Plus className="size-4" /> Add Credential
        </Button>
      </div>

      {/* Table */}
      {q.isPending ? (
        <div className="space-y-2.5">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-[var(--surface-bg)]" />)}</div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl bg-[var(--surface-bg)] p-12 text-center shadow-[var(--shadow-card-soft)]">
          <KeyRound className="mx-auto size-10 text-[var(--text-muted)]/40" />
          <p className="mt-3 font-poppins text-sm font-bold text-[var(--text-main)]">No credentials stored yet.</p>
          <Button onClick={() => { resetForm(); setModalOpen(true); }}
            className="mt-4 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
            <Plus className="size-4" /> Add Credential
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((cred) => {
            const rev = revealed[cred.id];
            return (
              <div key={cred.id} className="rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-poppins text-sm font-bold text-[var(--text-main)]">{cred.label}</p>
                    <p className="text-xs text-[var(--text-muted)]">{cred.client_company}</p>
                    {cred.url ? (
                      <a href={cred.url} target="_blank" rel="noopener noreferrer"
                        className="text-[11px] text-[var(--brand-primary)] hover:underline">
                        {cred.url}
                      </a>
                    ) : null}
                    {cred.notes ? <p className="mt-1 text-[11px] text-[var(--text-muted)]">{cred.notes}</p> : null}
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    {!rev ? (
                      <Button size="sm" variant="outline"
                        onClick={() => reveal.mutate(cred.id)}
                        disabled={reveal.isPending}
                        className="h-8 rounded-full border-[var(--border-soft)] px-3 text-[11px] text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]">
                        <Eye className="size-3.5" /> Reveal
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline"
                        onClick={() => setRevealed((prev) => { const n = { ...prev }; delete n[cred.id]; return n; })}
                        className="h-8 rounded-full border-[var(--border-soft)] px-3 text-[11px] text-[var(--text-muted)] hover:bg-[var(--page-tint)]">
                        <EyeOff className="size-3.5" /> Hide
                      </Button>
                    )}
                    <button type="button" onClick={() => setDeleteTarget(cred)}
                      className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[#8E0A20]/10 hover:text-[var(--status-urgent)]">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                {/* Revealed secrets */}
                {rev ? (
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 sm:grid-cols-2">
                    {rev.username ? (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700">Username</p>
                        <p className="mt-0.5 break-all font-mono text-xs text-[var(--text-main)]">{rev.username}</p>
                      </div>
                    ) : null}
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700">Secret / Password</p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <p className="break-all font-mono text-xs text-[var(--text-main)]">
                          {showSecret[cred.id] ? rev.secret : "••••••••••••"}
                        </p>
                        <button type="button"
                          onClick={() => setShowSecret((s) => ({ ...s, [cred.id]: !s[cred.id] }))}
                          className="shrink-0 text-amber-600 hover:text-amber-800">
                          {showSecret[cred.id] ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] italic text-amber-600 sm:col-span-2">
                      This reveal has been logged.
                    </p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {/* Add modal */}
      <Dialog open={modalOpen} onOpenChange={(o) => { if (!o) { setModalOpen(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--text-main)]">Store Client Credential</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Client<span className="ml-0.5 text-[var(--status-urgent)]">*</span></label>
              <select value={form.client_id} onChange={(e) => setF("client_id", e.target.value)} className={`${inputCls("client_id")} bg-white`}>
                <option value="">Select client…</option>
                {allClients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
              </select>
              {errors.client_id ? <p className="mt-1 text-[11px] text-[var(--status-urgent)]">{errors.client_id}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Label<span className="ml-0.5 text-[var(--status-urgent)]">*</span></label>
              <input value={form.label} onChange={(e) => setF("label", e.target.value)} placeholder="e.g. cPanel, Google Workspace, Database" className={inputCls("label")} />
              {errors.label ? <p className="mt-1 text-[11px] text-[var(--status-urgent)]">{errors.label}</p> : null}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">URL</label>
              <input value={form.url} onChange={(e) => setF("url", e.target.value)} placeholder="https://…" className={inputCls("url")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Username</label>
              <input value={form.username} onChange={(e) => setF("username", e.target.value)} placeholder="admin@example.com" className={inputCls("username")} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Secret / Password<span className="ml-0.5 text-[var(--status-urgent)]">*</span></label>
              <input type="password" value={form.secret} onChange={(e) => setF("secret", e.target.value)} placeholder="Stored encrypted (AES-256)" className={inputCls("secret")} />
              {errors.secret ? <p className="mt-1 text-[11px] text-[var(--status-urgent)]">{errors.secret}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Notes</label>
              <textarea rows={2} value={form.notes} onChange={(e) => setF("notes", e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm focus:border-[var(--brand-primary)] focus:outline-hidden"
                placeholder="Optional notes…" />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => { setModalOpen(false); resetForm(); }}
                className="rounded-full border-[var(--border-soft)] text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]">Cancel</Button>
              <Button type="submit" disabled={create.isPending}
                className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
                {create.isPending ? "Encrypting…" : "Store Credential"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteTarget !== null} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--text-main)]">Delete Credential</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[var(--text-muted)]">
            Delete <strong className="text-[var(--text-main)]">{deleteTarget?.label}</strong>?
            Reveal logs for this credential are retained for audit purposes.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}
              className="rounded-full border-[var(--border-soft)] hover:bg-[var(--brand-tint)]">Cancel</Button>
            <Button disabled={del.isPending} onClick={() => deleteTarget && del.mutate(deleteTarget.id)}
              className="rounded-full bg-[#8E0A20] text-white hover:bg-[var(--brand-primary)]">
              {del.isPending ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError } from "@/lib/api/errors";

import { adminApi, type ClientItem } from "../admin.service";

const STATUS_BADGE: Record<string, string> = {
  active:     "bg-emerald-50 text-emerald-700",
  onboarding: "bg-[var(--brand-tint)] text-[var(--brand-primary)]",
  inactive:   "bg-[var(--page-tint)] text-[var(--text-muted)]",
};

type ClientForm = {
  name: string; company: string; email: string; phone: string; website: string;
  address: string; industry: string; notes: string;
  status: "active" | "inactive" | "onboarding";
  client_type: "standard" | "bdop";
};

const EMPTY_FORM: ClientForm = {
  name: "", company: "", email: "", phone: "", website: "",
  address: "", industry: "", notes: "",
  status: "active",
  client_type: "standard",
};

/** clientType prop: "standard" shows Client Directory, "bdop" shows BDOP Clients */
export function ClientsView({ clientType }: { clientType: "standard" | "bdop" }) {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientItem | null>(null);
  const [form, setForm] = useState<ClientForm>(EMPTY_FORM);

  type ClientFormErrors = {
    name?: string;
    company?: string;
    email?: string;
    phone?: string;
    website?: string;
    industry?: string;
    status?: string;
  };
  const [errors, setErrors] = useState<ClientFormErrors>({});
  const [deleteTarget, setDeleteTarget] = useState<ClientItem | null>(null);
  const [blockInfo, setBlockInfo] = useState<{ projects: number; invoices: number; credentials: number } | null>(null);

  const q = useQuery({
    queryKey: ["admin", "clients", clientType, search, statusFilter],
    queryFn: () => adminApi.getClients({
      type: clientType,
      ...(search ? { search } : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
    }),
  });

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["admin", "clients"] });
    void qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const save = useMutation({
    mutationFn: () =>
      editing
        ? adminApi.updateClient(editing.id, { ...form, client_type: clientType })
        : adminApi.createClient({ ...form, client_type: clientType }),
    onSuccess: () => {
      toast.success(editing ? "Client updated." : "Client added.");
      closeModal();
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: number) => adminApi.deleteClient(id),
    onSuccess: () => { toast.success("Client deleted."); setDeleteTarget(null); invalidate(); },
    onError: (e: unknown) => {
      if (e instanceof ApiError && e.kind === "validation") {
        // Backend returns counts in fieldErrors when deletion is blocked
        const fe = e.fieldErrors;
        setBlockInfo({
          projects:    Number(fe["projects"]?.[0]    ?? 0),
          invoices:    Number(fe["invoices"]?.[0]    ?? 0),
          credentials: Number(fe["credentials"]?.[0] ?? 0),
        });
      } else {
        toast.error(e instanceof Error ? e.message : "Failed to delete client.");
        setDeleteTarget(null);
      }
    },
  });

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, client_type: clientType });
    setErrors({});
    setModalOpen(true);
  }

  function openEdit(c: ClientItem) {
    setEditing(c);
    setForm({
      name: c.name, company: c.company, email: c.email ?? "", phone: c.phone ?? "",
      website: c.website ?? "", address: c.address ?? "", industry: c.industry ?? "",
      notes: c.notes ?? "", status: c.status, client_type: c.client_type,
    });
    setErrors({});
    setModalOpen(true);
  }

  function closeModal() { setModalOpen(false); setEditing(null); setErrors({}); }

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((prev) => { const n = { ...prev }; delete n[field as keyof ClientFormErrors]; return n; });
  }

  function validate() {
    const e: ClientFormErrors = {};
    if (!form.name.trim())    e.name    = "Contact name is required.";
    if (!form.company.trim()) e.company = "Company name is required.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email.";
    if (form.website && !/^https?:\/\/.+/.test(form.website)) e.website = "URL must start with http:// or https://";
    return e;
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    save.mutate();
  }

  const rows = q.data ?? [];
  const title = clientType === "bdop" ? "BDOP Clients" : "Client Directory";
  const emptyMsg = clientType === "bdop"
    ? "No BDOP clients yet. Add the first one."
    : "No clients found. Add your first client.";

  const inputCls = (id: keyof ClientFormErrors | string) =>
    `h-10 w-full rounded-xl border px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20 ${
      errors[id as keyof ClientFormErrors] ? "border-[var(--status-urgent)]" : "border-[var(--border-soft)] focus:border-[var(--brand-primary)]"
    }`;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[var(--surface-bg)] p-4 shadow-[var(--shadow-card-soft)] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}…`}
              className="h-9 w-52 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] pl-9 pr-3 text-xs focus:border-[var(--brand-primary)] focus:bg-white focus:outline-hidden"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-soft)] bg-[var(--page-tint)] px-3 text-xs font-medium text-[var(--text-main)]">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="onboarding">Onboarding</option>
            <option value="inactive">Inactive</option>
          </select>
          {(search || statusFilter) ? (
            <button type="button" onClick={() => { setSearch(""); setStatusFilter(""); }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]">
              <X className="size-3" /> Clear
            </button>
          ) : null}
        </div>
        <Button onClick={openAdd}
          className="h-9 rounded-full bg-[var(--brand-primary)] text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)]">
          <Plus className="size-4" /> Add Client
        </Button>
      </div>

      {/* Table */}
      {q.isPending ? (
        <div className="space-y-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-[var(--surface-bg)]" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl bg-[var(--surface-bg)] p-12 text-center shadow-[var(--shadow-card-soft)]">
          <Building2 className="mx-auto size-10 text-[var(--text-muted)]/40" />
          <p className="mt-3 font-poppins text-sm font-bold text-[var(--text-main)]">{emptyMsg}</p>
          <Button onClick={openAdd} className="mt-4 rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
            <Plus className="size-4" /> Add Client
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-[var(--surface-bg)] shadow-[var(--shadow-card-soft)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-soft)] bg-[var(--page-tint)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Industry</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--brand-tint)]/30">
                  <td className="px-4 py-3">
                    <p className="font-bold text-[var(--text-main)]">{c.company}</p>
                    {c.website ? (
                      <a href={c.website} target="_blank" rel="noopener noreferrer"
                        className="text-[11px] text-[var(--brand-primary)] hover:underline">
                        {c.website.replace(/^https?:\/\//, "")}
                      </a>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--text-main)]">{c.name}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{c.email ?? "—"}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{c.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{c.industry ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[c.status] ?? ""}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(c)} title="Edit"
                        className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)]">
                        <Pencil className="size-3.5" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(c)} title="Delete"
                        className="cursor-pointer rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[#8E0A20]/10 hover:text-[var(--status-urgent)]">
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit modal */}
      <Dialog open={modalOpen} onOpenChange={(o) => { if (!o) closeModal(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--text-main)]">
              {editing ? `Edit — ${editing.company}` : `Add ${clientType === "bdop" ? "BDOP" : ""} Client`}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {([
              { id: "name" as keyof ClientFormErrors, label: "Contact Name", required: true, placeholder: "John Doe" },
              { id: "company" as keyof ClientFormErrors, label: "Company Name", required: true, placeholder: "Acme Corp" },
              { id: "email" as keyof ClientFormErrors, label: "Email", placeholder: "contact@acme.com" },
              { id: "phone" as keyof ClientFormErrors, label: "Phone", placeholder: "+91 98765 43210" },
              { id: "website" as keyof ClientFormErrors, label: "Website", placeholder: "https://acme.com" },
              { id: "industry" as keyof ClientFormErrors, label: "Industry", placeholder: "e.g. Technology" },
            ] as Array<{ id: keyof ClientFormErrors; label: string; required?: boolean; placeholder: string }>).map(({ id, label, required, placeholder }) => (
              <div key={id}>
                <label htmlFor={id} className="mb-1 block text-xs font-semibold text-[var(--text-main)]">
                  {label}{required ? <span className="ml-0.5 text-[var(--status-urgent)]">*</span> : null}
                </label>
                <input id={id} value={(form as Record<string, string>)[id]}
                  onChange={(e) => set(id, e.target.value)}
                  placeholder={placeholder}
                  className={inputCls(id)} />
                {errors[id] ? <p className="mt-1 text-[11px] text-[var(--status-urgent)]">{errors[id]}</p> : null}
              </div>
            ))}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Status<span className="ml-0.5 text-[var(--status-urgent)]">*</span></label>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as "active" | "inactive" | "onboarding" }))} className={`${inputCls("status")} bg-white`}>
                <option value="active">Active</option>
                <option value="onboarding">Onboarding</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Address</label>
              <textarea rows={2} value={form.address} onChange={(e) => set("address", e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm focus:border-[var(--brand-primary)] focus:outline-hidden"
                placeholder="Office address…" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-main)]">Notes</label>
              <textarea rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm focus:border-[var(--brand-primary)] focus:outline-hidden"
                placeholder="Internal notes…" />
            </div>

            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={closeModal}
                className="rounded-full border-[var(--border-soft)] text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]">
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}
                className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
                {save.isPending ? "Saving…" : editing ? "Save Changes" : "Add Client"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteTarget !== null && blockInfo === null} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--text-main)]">Delete Client</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[var(--text-muted)]">
            Are you sure you want to delete <strong className="text-[var(--text-main)]">{deleteTarget?.company}</strong>?
            This cannot be undone.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}
              className="rounded-full border-[var(--border-soft)] hover:bg-[var(--brand-tint)]">
              Cancel
            </Button>
            <Button disabled={del.isPending}
              onClick={() => deleteTarget && del.mutate(deleteTarget.id)}
              className="rounded-full bg-[#8E0A20] text-white hover:bg-[var(--brand-primary)]">
              {del.isPending ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Blocked deletion dialog */}
      <Dialog open={blockInfo !== null} onOpenChange={(o) => { if (!o) { setBlockInfo(null); setDeleteTarget(null); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-poppins text-[var(--status-urgent)]">Cannot Delete Client</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[var(--text-muted)]">
            <strong className="text-[var(--text-main)]">{deleteTarget?.company}</strong> has linked records that must be removed first:
          </p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {blockInfo && blockInfo.projects > 0 ? (
              <li className="flex items-center gap-2 text-[var(--text-main)]">
                <span className="size-2 rounded-full bg-[var(--brand-primary)]" />
                {blockInfo.projects} project{blockInfo.projects !== 1 ? "s" : ""}
              </li>
            ) : null}
            {blockInfo && blockInfo.invoices > 0 ? (
              <li className="flex items-center gap-2 text-[var(--text-main)]">
                <span className="size-2 rounded-full bg-amber-500" />
                {blockInfo.invoices} invoice{blockInfo.invoices !== 1 ? "s" : ""}
              </li>
            ) : null}
            {blockInfo && blockInfo.credentials > 0 ? (
              <li className="flex items-center gap-2 text-[var(--text-main)]">
                <span className="size-2 rounded-full bg-emerald-600" />
                {blockInfo.credentials} credential{blockInfo.credentials !== 1 ? "s" : ""}
              </li>
            ) : null}
          </ul>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => { setBlockInfo(null); setDeleteTarget(null); }}
              className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
              OK, got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

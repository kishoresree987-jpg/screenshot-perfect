import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { adminApi } from "../admin.service";

type ClientOnboardingForm = {
  name: string; company: string; email: string; phone: string; website: string;
  address: string; industry: string; notes: string;
  status: "active" | "inactive" | "onboarding";
  client_type: "standard" | "bdop";
};

const EMPTY: ClientOnboardingForm = {
  name: "", company: "", email: "", phone: "", website: "",
  address: "", industry: "", notes: "",
  status: "onboarding",
  client_type: "standard",
};

export function ClientOnboardingView() {
  const qc = useQueryClient();
  const [form, setForm] = useState<ClientOnboardingForm>(EMPTY);

  type OnboardingFormErrors = {
    name?: string;
    company?: string;
    email?: string;
    phone?: string;
    website?: string;
    industry?: string;
    client_type?: string;
    status?: string;
    address?: string;
    notes?: string;
  };
  const [errors, setErrors] = useState<OnboardingFormErrors>({});

  const create = useMutation({
    mutationFn: () => adminApi.createClient({ ...form }),
    onSuccess: () => {
      toast.success(`Client "${form.company}" onboarded successfully.`);
      setForm(EMPTY);
      setErrors({});
      void qc.invalidateQueries({ queryKey: ["admin", "clients"] });
      void qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field as keyof OnboardingFormErrors]; return n; });
  }

  function validate() {
    const e: OnboardingFormErrors = {};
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
    create.mutate();
  }

  const F = ({ label, id, required, children }: { label: string; id: keyof OnboardingFormErrors; required?: boolean; children: React.ReactNode }) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-[var(--text-main)]">
        {label}{required ? <span className="ml-0.5 text-[var(--status-urgent)]">*</span> : null}
      </label>
      {children}
      {errors[id] ? <p className="mt-1 text-[11px] text-[var(--status-urgent)]">{errors[id]}</p> : null}
    </div>
  );

  const inputCls = (id: keyof OnboardingFormErrors | string) =>
    `h-10 w-full rounded-xl border px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20 ${
      errors[id as keyof OnboardingFormErrors] ? "border-[var(--status-urgent)]" : "border-[var(--border-soft)] focus:border-[var(--brand-primary)]"
    }`;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header card */}
      <div className="flex items-center gap-4 rounded-2xl bg-[var(--brand-primary)] p-5 text-white shadow-[0_14px_32px_-16px_rgba(209,15,47,0.5)]">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
          <UserPlus className="size-6" />
        </span>
        <div>
          <h2 className="font-poppins text-lg font-bold">New Client Onboarding</h2>
          <p className="text-sm text-white/85">Fill the form to register a new client in the directory.</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-5 rounded-2xl bg-[var(--surface-bg)] p-6 shadow-[var(--shadow-card-soft)]">
        {/* Section: Identity */}
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Client Identity</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <F label="Contact Name" id="name" required>
            <input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls("name")} placeholder="John Doe" />
          </F>
          <F label="Company Name" id="company" required>
            <input id="company" value={form.company} onChange={(e) => set("company", e.target.value)} className={inputCls("company")} placeholder="Acme Corp" />
          </F>
          <F label="Email" id="email">
            <input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls("email")} placeholder="contact@acme.com" />
          </F>
          <F label="Phone" id="phone">
            <input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls("phone")} placeholder="+91 98765 43210" />
          </F>
          <F label="Website" id="website">
            <input id="website" value={form.website} onChange={(e) => set("website", e.target.value)} className={inputCls("website")} placeholder="https://acme.com" />
          </F>
          <F label="Industry" id="industry">
            <input id="industry" value={form.industry} onChange={(e) => set("industry", e.target.value)} className={inputCls("industry")} placeholder="e.g. Technology" />
          </F>
        </div>

        {/* Section: Classification */}
        <p className="mt-2 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Classification</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <F label="Client Type" id="client_type" required>
            <select id="client_type" value={form.client_type} onChange={(e) => setForm((f) => ({ ...f, client_type: e.target.value as "standard" | "bdop" }))} className={`${inputCls("client_type")} bg-white`}>
              <option value="standard">Standard Client</option>
              <option value="bdop">BDOP Client</option>
            </select>
          </F>
          <F label="Status" id="status" required>
            <select id="status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as "active" | "inactive" | "onboarding" }))} className={`${inputCls("status")} bg-white`}>
              <option value="onboarding">Onboarding</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </F>
        </div>

        {/* Section: Details */}
        <p className="mt-2 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Additional Details</p>
        <F label="Address" id="address">
          <textarea id="address" rows={2} value={form.address} onChange={(e) => set("address", e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20 ${errors.address ? "border-[var(--status-urgent)]" : "border-[var(--border-soft)] focus:border-[var(--brand-primary)]"}`}
            placeholder="Office address..."
          />
        </F>
        <F label="Notes" id="notes">
          <textarea id="notes" rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)}
            className="w-full rounded-xl border border-[var(--border-soft)] px-3 py-2 text-sm focus:border-[var(--brand-primary)] focus:outline-hidden focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            placeholder="Onboarding notes, requirements..."
          />
        </F>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => { setForm(EMPTY); setErrors({}); }}
            className="rounded-full border-[var(--border-soft)] text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]">
            Reset
          </Button>
          <Button type="submit" disabled={create.isPending}
            className="rounded-full bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]">
            {create.isPending ? "Saving…" : "Onboard Client"}
          </Button>
        </div>
      </form>
    </div>
  );
}

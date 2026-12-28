import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormAlert } from "@/components/form/form-alert";
import { PasswordField } from "@/components/form/password-field";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { registerAdmin } from "@/features/auth/auth.service";
import { toApiError } from "@/lib/api/errors";

const TITLE = "Create admin account | GoDigital Workspace Control Center";
const DESCRIPTION = "Request an administrator account for the GoDigital Workspace Control Center.";

export const Route = createFileRoute("/admin-register")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminRegisterPage,
});

const schema = z
  .object({
    name: z.string().trim().min(1, "Enter your full name.").max(120, "That name is too long."),
    email: z
      .string()
      .trim()
      .min(1, "Enter your work email.")
      .email("Enter a valid email address.")
      .max(255),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(255, "That password is too long."),
    passwordConfirmation: z.string().min(1, "Re-enter your password."),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: "The two passwords don't match.",
  });
type Values = z.infer<typeof schema>;

const SERVER_FIELDS: Record<string, keyof Values> = {
  name: "name",
  email: "email",
  password: "password",
  password_confirmation: "passwordConfirmation",
};

function AdminRegisterPage() {
  const [result, setResult] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", passwordConfirmation: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setResult(null);
    try {
      await registerAdmin(values);
      reset();
      setResult({
        tone: "success",
        message: "Your admin account request was received. You can sign in once it is approved.",
      });
    } catch (caught) {
      const error = toApiError(caught);
      let shownOnField = false;
      for (const [field, messages] of Object.entries(error.fieldErrors)) {
        const target = SERVER_FIELDS[field];
        const message = messages[0];
        if (target && message) {
          setError(target, { message });
          shownOnField = true;
        }
      }
      if (!shownOnField) setResult({ tone: "error", message: error.message });
    }
  });

  return (
    <AuthShell>
      <div className="space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-extrabold text-navy">Create Admin Account</h1>
          <p className="text-sm text-muted-foreground">
            For HR and management staff who run the GoDigital workspace.
          </p>
        </header>
        <form onSubmit={onSubmit} noValidate className="space-y-6">
          {result ? (
            <FormAlert
              tone={result.tone}
              title={result.tone === "success" ? "Request received" : "Account not created"}
            >
              {result.message}
            </FormAlert>
          ) : null}
          <TextField
            id="admin-name"
            label="Full Name"
            icon={UserRound}
            placeholder="Your full name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
          <TextField
            id="admin-email"
            label="Work Email"
            icon={Mail}
            type="email"
            placeholder="you@godigital.com"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            error={errors.email?.message}
            {...register("email")}
          />
          <PasswordField
            id="admin-password"
            label="Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordField
            id="admin-password-confirmation"
            label="Confirm Password"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            error={errors.passwordConfirmation?.message}
            {...register("passwordConfirmation")}
          />
          <Button
            type="submit"
            variant="brand"
            size="xl"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Creating…" : "Create Admin Account"}
          </Button>
        </form>
        <Link
          to="/"
          search={{ portal: "admin" }}
          className="flex items-center justify-center gap-2 border-t pt-6 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Sign In
        </Link>
      </div>
    </AuthShell>
  );
}

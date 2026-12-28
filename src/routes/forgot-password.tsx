import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormAlert } from "@/components/form/form-alert";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { requestPasswordReset } from "@/features/auth/auth.service";
import { toApiError } from "@/lib/api/errors";

const TITLE = "Reset password | GoDigital Workspace Control Center";
const DESCRIPTION = "Request a password reset link for your GoDigital workspace account.";

export const Route = createFileRoute("/forgot-password")({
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
  component: ForgotPasswordPage,
});

const schema = z.object({
  login: z.string().trim().min(1, "Enter your email or username.").max(255, "That looks too long."),
});
type Values = z.infer<typeof schema>;

function ForgotPasswordPage() {
  const [result, setResult] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { login: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setResult(null);
    try {
      await requestPasswordReset(values);
      setResult({
        tone: "success",
        message: "If an account matches, a reset link is on its way to its email address.",
      });
    } catch (caught) {
      const error = toApiError(caught);
      const fieldMessage = (error.fieldErrors["login"] ?? error.fieldErrors["email"])?.[0];
      if (fieldMessage) setError("login", { message: fieldMessage });
      else setResult({ tone: "error", message: error.message });
    }
  });

  return (
    <AuthShell>
      <div className="space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-extrabold text-navy">Reset your password</h1>
          <p className="text-sm text-muted-foreground">
            Enter your email or username and we'll send a reset link.
          </p>
        </header>
        <form onSubmit={onSubmit} noValidate className="space-y-6">
          {result ? (
            <FormAlert
              tone={result.tone}
              title={result.tone === "success" ? "Check your inbox" : "Request not sent"}
            >
              {result.message}
            </FormAlert>
          ) : null}
          <TextField
            id="reset-login"
            label="Email or Username"
            icon={UserRound}
            placeholder="you@godigital.com"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            error={errors.login?.message}
            {...register("login")}
          />
          <Button
            type="submit"
            variant="brand"
            size="xl"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Sending…" : "Send Reset Link"}
          </Button>
        </form>
        <Link
          to="/"
          className="flex items-center justify-center gap-2 border-t pt-6 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Sign In
        </Link>
      </div>
    </AuthShell>
  );
}

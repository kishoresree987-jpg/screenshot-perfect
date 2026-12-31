import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle, UserRound } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { CheckboxField } from "@/components/form/checkbox-field";
import { FormAlert } from "@/components/form/form-alert";
import { PasswordField } from "@/components/form/password-field";
import { TextField } from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { toApiError } from "@/lib/api/errors";
import type { Portal } from "@/types/auth";

import { portalHomeFor } from "../access";
import { useAuth } from "../auth-context";

const loginSchema = z.object({
  login: z
    .string()
    .trim()
    .min(1, "Enter your email or username.")
    .max(255, "That looks too long. Check your email or username."),
  password: z.string().min(1, "Enter your password.").max(255, "That password is too long."),
  remember: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;

/** Server field names that belong to the "Email or Username" input. */
const LOGIN_FIELD_ALIASES = new Set(["login", "email", "username"]);

export function LoginForm({ portal }: { portal: Portal }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { login: "", password: "", remember: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const user = await auth.login({ ...values, portal });
      await navigate({ to: portalHomeFor(user.role) });
    } catch (caught) {
      const error = toApiError(caught);
      let shownOnField = false;
      for (const [field, messages] of Object.entries(error.fieldErrors)) {
        const message = messages[0];
        if (!message) continue;
        if (field === "password") {
          setError("password", { message });
          shownOnField = true;
        } else if (LOGIN_FIELD_ALIASES.has(field)) {
          setError("login", { message });
          shownOnField = true;
        }
      }
      if (!shownOnField) setFormError(error.message);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {formError ? (
        <FormAlert tone="error" title="We couldn't sign you in">
          {formError}
        </FormAlert>
      ) : null}

      <TextField
        id={`${portal}-login`}
        label="Email or Username"
        icon={UserRound}
        placeholder={portal === "admin" ? "admin@appelgroups.com" : "you@appelgroups.com"}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.login?.message}
        {...register("login")}
      />

      <PasswordField
        id={`${portal}-password`}
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        error={errors.password?.message}
        labelAction={
          <Link
            to="/forgot-password"
            className="rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            Forgot Password?
          </Link>
        }
        {...register("password")}
      />

      <CheckboxField
        id={`${portal}-remember`}
        label="Remember this device"
        {...register("remember")}
      />

      <Button type="submit" variant="brand" size="xl" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <LoaderCircle className="animate-spin" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          <>
            Sign In
            <ArrowRight aria-hidden="true" />
          </>
        )}
      </Button>
    </form>
  );
}

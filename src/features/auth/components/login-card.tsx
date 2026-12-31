import { Link } from "@tanstack/react-router";
import { ShieldCheck, UserRound } from "lucide-react";

import { FormAlert } from "@/components/form/form-alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { appConfig } from "@/config/app";
import type { Portal } from "@/types/auth";

import { useAuth } from "../auth-context";
import { LoginForm } from "./login-form";

const TAB_CLASS =
  "h-10 min-w-0 flex-1 gap-2 rounded-md px-2 text-sm font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-navy data-[state=active]:shadow-card";

interface LoginCardProps {
  portal: Portal;
  onPortalChange: (portal: Portal) => void;
}

export function LoginCard({ portal, onPortalChange }: LoginCardProps) {
  const { status, refresh } = useAuth();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold text-navy">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to your {appConfig.product} to continue.
        </p>
      </header>

      {status === "unconfigured" ? (
        <FormAlert tone="info" title="Server not connected yet">
          Sign-in will work once this app is pointed at the APPEL GROUPS server.
        </FormAlert>
      ) : null}
      {status === "unavailable" ? (
        <FormAlert tone="error" title="Server unreachable">
          We couldn't check your session.{" "}
          <button
            type="button"
            onClick={refresh}
            className="cursor-pointer font-medium text-primary underline-offset-4 hover:underline"
          >
            Try again
          </button>
        </FormAlert>
      ) : null}

      <Tabs
        value={portal}
        onValueChange={(value) => onPortalChange(value === "admin" ? "admin" : "employee")}
        className="space-y-6"
      >
        <TabsList className="flex h-12 w-full rounded-lg bg-muted p-1">
          <TabsTrigger value="employee" className={TAB_CLASS}>
            <UserRound className="hidden size-4 shrink-0 sm:block" aria-hidden="true" />
            Employee Login
          </TabsTrigger>
          <TabsTrigger value="admin" className={TAB_CLASS}>
            <ShieldCheck className="hidden size-4 shrink-0 sm:block" aria-hidden="true" />
            Admin Login
          </TabsTrigger>
        </TabsList>
        <TabsContent value="employee" className="mt-0">
          <LoginForm portal="employee" />
        </TabsContent>
        <TabsContent value="admin" className="mt-0">
          <LoginForm portal="admin" />
        </TabsContent>
      </Tabs>

      <p className="border-t pt-6 text-center text-sm text-muted-foreground">
        Setting up APPEL GROUPS for the first time?{" "}
        <Link
          to="/admin-register"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create Admin Account
        </Link>
      </p>
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import { KeyRound, LifeBuoy, Mail, UserRoundCog } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { appConfig } from "@/config/app";

export function SupportDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-10 rounded-full bg-card px-4 shadow-none">
          <LifeBuoy aria-hidden="true" />
          Support
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Need help signing in?</DialogTitle>
          <DialogDescription>Pick the option that matches your situation.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-2">
          <li className="flex gap-4 rounded-lg border p-4">
            <KeyRound className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold">Forgot your password</p>
              <p className="text-sm text-muted-foreground">
                <Link
                  to="/forgot-password"
                  onClick={() => setOpen(false)}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Request a reset link
                </Link>{" "}
                and follow the email instructions.
              </p>
            </div>
          </li>
          <li className="flex gap-4 rounded-lg border p-4">
            <UserRoundCog className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold">New joiner or locked account</p>
              <p className="text-sm text-muted-foreground">
                Your HR administrator creates and unlocks employee accounts.
              </p>
            </div>
          </li>
          <li className="flex gap-4 rounded-lg border p-4">
            <Mail className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold">Something else</p>
              <p className="text-sm text-muted-foreground">
                Email{" "}
                <a
                  href={`mailto:${appConfig.support.email}`}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {appConfig.support.email}
                </a>
              </p>
            </div>
          </li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}

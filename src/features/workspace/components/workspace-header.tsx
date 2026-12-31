import { Link, useNavigate } from "@tanstack/react-router";
import { HelpCircle, KeyRound, LogIn, LogOut, Mail, UserRoundCog } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { useAuth } from "@/features/auth/auth-context";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AG";
  if (parts.length === 1) return (parts[0]?.slice(0, 2) ?? "AG").toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

function RedLogoMark() {
  return (
    <span
      className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-[#D10F2F]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-6">
        <path
          d="M5.5 18.5 11.2 5.8a.9.9 0 0 1 1.6 0l5.7 12.7"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function HelpButton() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Help and support"
          title="Help and support"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[#8D7A7D] transition-colors hover:text-[#D10F2F] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#D10F2F]"
        >
          <HelpCircle className="size-5" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Need help?</DialogTitle>
          <DialogDescription>
            Support options for the APPEL GROUPS Workspace Control Center.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-2">
          <li className="flex gap-4 rounded-lg border p-4">
            <KeyRound className="mt-0.5 size-5 shrink-0 text-[#D10F2F]" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold">Forgot your password</p>
              <p className="text-sm text-muted-foreground">
                <Link
                  to="/forgot-password"
                  onClick={() => setOpen(false)}
                  className="font-medium text-[#D10F2F] underline-offset-4 hover:underline"
                >
                  Request a reset link
                </Link>{" "}
                and follow the instructions.
              </p>
            </div>
          </li>
          <li className="flex gap-4 rounded-lg border p-4">
            <UserRoundCog className="mt-0.5 size-5 shrink-0 text-[#D10F2F]" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold">Account access &amp; approvals</p>
              <p className="text-sm text-muted-foreground">
                Your HR administrator activates and manages workspace accounts.
              </p>
            </div>
          </li>
          <li className="flex gap-4 rounded-lg border p-4">
            <Mail className="mt-0.5 size-5 shrink-0 text-[#D10F2F]" aria-hidden="true" />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold">Contact support</p>
              <p className="text-sm text-muted-foreground">
                Email{" "}
                <a
                  href={`mailto:${appConfig.support.email}`}
                  className="font-medium text-[#D10F2F] underline-offset-4 hover:underline"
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

interface WorkspaceHeaderProps {
  compactApple?: ReactNode;
}

export function WorkspaceHeader({ compactApple }: WorkspaceHeaderProps = {}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      await navigate({ to: "/login" });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="relative z-20 w-full px-5 pt-5 min-[900px]:px-16 min-[900px]:pt-[34px]">
      <nav
        aria-label="Workspace navigation"
        className="flex items-center justify-between gap-4"
      >
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#D10F2F]"
          >
            <RedLogoMark />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-poppins text-[18px] tracking-[0.04em] text-[#1C0A0D]">
                <span className="font-bold">APPEL</span>{" "}
                <span className="font-normal text-[#D10F2F]">GROUPS</span>
              </p>
              <p className="truncate text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#8D7A7D]">
                WORKSPACE CONTROL CENTER
              </p>
            </div>
          </Link>
          {compactApple ? (
            <div className="shrink-0 min-[900px]:hidden">{compactApple}</div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-4 sm:gap-6">
          <HelpButton />

          {user ? (
            <>
              <div className="flex items-center gap-2.5">
                <Avatar className="size-9 bg-[#D10F2F] text-white">
                  {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} /> : null}
                  <AvatarFallback className="bg-[#D10F2F] text-xs font-semibold text-white">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden max-w-[160px] leading-tight sm:block">
                  <p className="truncate text-[13px] font-semibold text-[#1C0A0D]">{user.name}</p>
                  <p className="truncate text-[11px] capitalize text-[#8D7A7D]">{user.role}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleLogout()}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-[#D10F2F] transition-opacity hover:opacity-80 disabled:opacity-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#D10F2F]"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">{signingOut ? "Signing out…" : "Logout"}</span>
              </button>
            </>
          ) : (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-[13px] font-semibold text-[#D10F2F] hover:bg-transparent hover:text-[#D10F2F]/80"
            >
              <Link to="/login">
                <LogIn className="size-4" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}

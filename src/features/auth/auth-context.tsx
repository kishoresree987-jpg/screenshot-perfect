import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";

import { isApiConfigured } from "@/config/env";
import { onUnauthorized } from "@/lib/api/client";
import type { AuthStatus, AuthUser, LoginCredentials } from "@/types/auth";

import * as authService from "./auth.service";

const SESSION_QUERY_KEY = ["auth", "session"] as const;

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: () => Promise<void>;
  /** Re-checks the session with the server. */
  refresh: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Holds the signed-in user in memory only. The session itself lives in an
 * HttpOnly cookie owned by the Laravel API, so a reload re-asks the server.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const session = useQuery({
    queryKey: SESSION_QUERY_KEY,
    queryFn: ({ signal }) => authService.fetchCurrentUser(signal),
    enabled: isApiConfigured,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(
    () =>
      onUnauthorized(() => {
        // Session expired on the server: drop the user and everything cached for them.
        queryClient.setQueryData(SESSION_QUERY_KEY, null);
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
      }),
    [queryClient],
  );

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const user = await authService.login(credentials);
      queryClient.setQueryData(SESSION_QUERY_KEY, user);
      return user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      queryClient.setQueryData(SESSION_QUERY_KEY, null);
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
    }
  }, [queryClient]);

  const { refetch } = session;
  const refresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const user = session.data ?? null;
  let status: AuthStatus;
  if (!isApiConfigured) status = "unconfigured";
  else if (user) status = "authenticated";
  else if (session.isPending || session.isFetching) status = "loading";
  else if (session.isError) status = "unavailable";
  else status = "unauthenticated";

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, logout, refresh }),
    [status, user, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}

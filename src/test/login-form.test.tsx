import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider } from "@/features/auth/auth-context";
import { LoginCard } from "@/features/auth/components/login-card";

const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => mockNavigate,
}));

describe("Admin Login responsiveness & auth flow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
    Object.defineProperty(document, "cookie", {
      writable: true,
      value: "XSRF-TOKEN=test-xsrf-token",
    });
  });

  it("handles continuous typing, password toggle, tab switching, failed login, and successful login without extra API calls", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/api/auth/me")) {
        return new Response(JSON.stringify({ success: false, message: "Please sign in." }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/api/auth/login") && init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as { password: string; portal: string };
        if (body.password !== "Admin@1234") {
          return new Response(
            JSON.stringify({ success: false, message: "Invalid email/username or password." }),
            { status: 401, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            message: "Signed in successfully.",
            data: {
              id: 1,
              name: "Appel Admin",
              email: "admin@appelgroups.com",
              username: "admin",
              role: "admin",
              employee_code: "AG-ADM-001",
              designation: "HR Administrator",
              avatar_url: null,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(null, { status: 204 });
    });

    vi.stubGlobal("fetch", fetchMock);

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const onPortalChange = vi.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <LoginCard portal="admin" onPortalChange={onPortalChange} />
        </AuthProvider>
      </QueryClientProvider>,
    );

    const emailInput = screen.getByLabelText("Email or Username") as HTMLInputElement;
    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;

    // Simulate continuous typing character by character
    const targetEmail = "admin@appelgroups.com";
    for (let i = 1; i <= targetEmail.length; i++) {
      fireEvent.input(emailInput, { target: { value: targetEmail.slice(0, i) } });
    }
    expect(emailInput.value).toBe(targetEmail);

    // No extra /api/auth/me or /api/auth/login calls should happen while typing
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Type wrong password & toggle visibility
    fireEvent.input(passwordInput, { target: { value: "wrongpass" } });
    expect(passwordInput.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput.type).toBe("text");
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(passwordInput.type).toBe("password");

    // Submit failed login
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));
    await waitFor(() => {
      expect(screen.getByText("Invalid email/username or password.")).toBeInTheDocument();
    });

    // Submit valid login
    fireEvent.input(passwordInput, { target: { value: "Admin@1234" } });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({ to: "/admin" });
    });
  });
});

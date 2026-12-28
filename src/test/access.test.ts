import { describe, expect, it } from "vitest";

import { canAccess, portalHomeFor } from "@/features/auth/access";
import { errorFromResponse } from "@/lib/api/errors";

describe("role access", () => {
  it("keeps employees out of admin-only screens", () => {
    expect(canAccess("employee", ["admin"])).toBe(false);
    expect(canAccess("admin", ["admin"])).toBe(true);
  });

  it("sends each role to its own portal after sign-in", () => {
    expect(portalHomeFor("employee")).toBe("/employee");
    expect(portalHomeFor("admin")).toBe("/admin");
  });
});

describe("API error handling", () => {
  it("keeps Laravel validation messages per field", () => {
    const error = errorFromResponse(422, {
      message: "The login field is required.",
      errors: { login: ["The login field is required."] },
    });
    expect(error.kind).toBe("validation");
    expect(error.fieldErrors["login"]).toEqual(["The login field is required."]);
  });

  it("never shows raw server failure details to the user", () => {
    const error = errorFromResponse(500, { message: "SQLSTATE[HY000] connection refused" });
    expect(error.kind).toBe("server");
    expect(error.message).not.toContain("SQLSTATE");
  });
});

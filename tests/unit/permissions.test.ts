import { describe, expect, it } from "vitest";
import { canManage } from "@/lib/security/permissions";
describe("CMS authorization", () => {
  it("prevents editors from changing sensitive configuration and identities", () => {
    for (const resource of ["users", "settings", "seo", "permissions", "unknown"])
      expect(canManage("EDITOR", resource)).toBe(false);
  });
  it("allows editors to manage the approved content resources", () => {
    for (const resource of [
      "portfolio",
      "categories",
      "media",
      "enquiries",
      "services",
      "testimonials",
      "team",
    ])
      expect(canManage("EDITOR", resource)).toBe(true);
  });
  it("allows a super admin to administer the system", () => {
    expect(canManage("SUPER_ADMIN", "users")).toBe(true);
  });
});

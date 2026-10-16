import { describe, expect, it } from "vitest";
import { ADMIN_HOME, adminDestination } from "./login";

describe("adminDestination", () => {
  it("defaults to the overview", () => {
    expect(adminDestination(undefined)).toBe(ADMIN_HOME);
    expect(adminDestination(null)).toBe(ADMIN_HOME);
    expect(adminDestination("")).toBe(ADMIN_HOME);
  });

  it("keeps a same-site ?next=, query included, in this zone or another", () => {
    expect(adminDestination("/admin/customers")).toBe("/admin/customers");
    expect(adminDestination("/admin/products?q=lamp")).toBe("/admin/products?q=lamp");
    expect(adminDestination("/account")).toBe("/account");
    expect(adminDestination(["/admin/orders", "/elsewhere"])).toBe("/admin/orders");
  });

  it("refuses open redirects", () => {
    for (const next of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "admin"]) {
      expect(adminDestination(next)).toBe(ADMIN_HOME);
    }
  });

  it("never returns to the sign-in page", () => {
    expect(adminDestination("/admin/login")).toBe(ADMIN_HOME);
    expect(adminDestination("/admin/login?next=%2Fadmin")).toBe(ADMIN_HOME);
    expect(adminDestination("/admin/login/anything")).toBe(ADMIN_HOME);
    expect(adminDestination("/admin/loginx")).toBe("/admin/loginx");
  });
});

import { describe, expect, it } from "vitest";
import { customerCount, failureForStatus, initials, parseUserList, roleNames, type AdminUser } from "./users";

const user = (overrides: Partial<AdminUser> = {}): AdminUser => ({
  id: "u1",
  name: "Priya Nair",
  email: "priya@example.com",
  role: "user",
  emailVerified: true,
  banned: false,
  banExpires: null,
  createdAt: "2026-10-01T09:30:00.000Z",
  ...overrides,
});

describe("parseUserList", () => {
  it("reads Better Auth's list-users body", () => {
    const body = {
      users: [
        {
          id: "a1",
          name: "Shop Admin",
          email: "admin@example.com",
          emailVerified: false,
          image: null,
          createdAt: "2026-10-16T10:00:00.000Z",
          updatedAt: "2026-10-16T10:00:00.000Z",
          role: "admin",
          banned: null,
          banReason: null,
          banExpires: null,
        },
      ],
      total: 1,
      limit: 100,
    };
    expect(parseUserList(body)).toEqual({
      users: [
        {
          id: "a1",
          name: "Shop Admin",
          email: "admin@example.com",
          role: "admin",
          emailVerified: false,
          banned: false,
          banExpires: null,
          createdAt: "2026-10-16T10:00:00.000Z",
        },
      ],
      total: 1,
    });
  });

  it("rejects bodies that aren't a user list", () => {
    for (const body of [undefined, null, "users", [], { users: "nope" }, { total: 3 }]) {
      expect(parseUserList(body)).toBeUndefined();
    }
  });

  it("drops entries without an id or email and blanks fields it can't trust", () => {
    const list = parseUserList({
      users: [
        { id: "ok", email: "ok@example.com", role: "  ", banned: "yes", createdAt: "not a date", name: 42 },
        { id: "no-email" },
        { email: "no-id@example.com" },
        "junk",
      ],
      total: 4,
    });
    expect(list).toEqual({
      users: [
        {
          id: "ok",
          name: "",
          email: "ok@example.com",
          role: null,
          emailVerified: false,
          banned: false,
          banExpires: null,
          createdAt: null,
        },
      ],
      total: 4,
    });
  });

  it("never reports fewer accounts than it holds", () => {
    expect(parseUserList({ users: [{ id: "1", email: "a@b.c" }], total: 0 })?.total).toBe(1);
    expect(parseUserList({ users: [{ id: "1", email: "a@b.c" }], total: "9" })?.total).toBe(1);
    expect(parseUserList({ users: [], total: 2.5 })?.total).toBe(0);
  });
});

describe("customerCount", () => {
  it("counts accounts without the admin role when the list is complete", () => {
    const list = { users: [user(), user({ id: "a", role: "admin,user" }), user({ id: "n", role: null })], total: 3 };
    expect(customerCount(list)).toEqual({ count: 2, exact: true });
  });

  it("falls back to total, flagged as inexact, when the list is a page", () => {
    expect(customerCount({ users: [user({ role: "admin" }), user({ id: "2" })], total: 150 })).toEqual({
      count: 149,
      exact: false,
    });
  });
});

describe("roleNames", () => {
  it("splits comma-separated roles", () => {
    expect(roleNames("admin, user")).toEqual(["admin", "user"]);
    expect(roleNames("user")).toEqual(["user"]);
    expect(roleNames(null)).toEqual([]);
  });
});

describe("initials", () => {
  it("uses the first and last names, else the start of the name or email", () => {
    expect(initials({ name: "Priya Nair", email: "p@example.com" })).toBe("PN");
    expect(initials({ name: "Ana María López", email: "a@example.com" })).toBe("AL");
    expect(initials({ name: "Cher", email: "c@example.com" })).toBe("CH");
    expect(initials({ name: "", email: "admin@example.com" })).toBe("AD");
  });
});

describe("failureForStatus", () => {
  it("maps statuses to the messages the page shows", () => {
    expect(failureForStatus(401)).toBe("unauthorized");
    expect(failureForStatus(403)).toBe("forbidden");
    expect(failureForStatus(429)).toBe("rate-limited");
    expect(failureForStatus(500)).toBe("unavailable");
    expect(failureForStatus(503)).toBe("unavailable");
    expect(failureForStatus(404)).toBe("unexpected");
    expect(failureForStatus(400)).toBe("unexpected");
  });
});

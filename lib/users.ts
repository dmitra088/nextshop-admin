// Accounts as Better Auth's admin plugin lists them (GET /api/auth/admin/list-users). Pure and client-safe: fetching
// lives in customers.ts. The body comes from another service, so it is re-validated here before any page renders it.

import { hasAdminRole } from "@dmitra088/nextshop-web-kit/auth/roles";
import { isFiniteNumber, isRecord, isString } from "@dmitra088/nextshop-web-kit/commerce/guards";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  /** The admin plugin's role string, comma-separated ("user", "admin", "admin,user"); null when unset. */
  role: string | null;
  emailVerified: boolean;
  banned: boolean;
  /** ISO dates; null when auth-service sent none or one that doesn't parse (formatting it would throw). */
  banExpires: string | null;
  createdAt: string | null;
};

export type UserList = {
  /** Newest first, as requested. */
  users: AdminUser[];
  /** Every account auth-service has, which may be more than `users` holds. */
  total: number;
};

const isoDate = (value: unknown): string | null =>
  isString(value) && value.length <= 40 && !Number.isNaN(Date.parse(value)) ? value : null;

function parseUser(value: unknown): AdminUser | undefined {
  if (!isRecord(value) || !isString(value.id) || !isString(value.email)) return undefined;
  return {
    id: value.id,
    name: isString(value.name) ? value.name.trim() : "",
    email: value.email,
    role: isString(value.role) && value.role.trim() !== "" ? value.role.trim() : null,
    emailVerified: value.emailVerified === true,
    banned: value.banned === true,
    banExpires: isoDate(value.banExpires),
    createdAt: isoDate(value.createdAt),
  };
}

/** Validates list-users' `{ users, total }`. Undefined unless it's that shape; entries without an id or email are dropped. */
export function parseUserList(value: unknown): UserList | undefined {
  if (!isRecord(value) || !Array.isArray(value.users)) return undefined;
  const users = value.users.map(parseUser).filter((user): user is AdminUser => user !== undefined);
  const total =
    isFiniteNumber(value.total) && Number.isInteger(value.total) && value.total >= users.length
      ? value.total
      : users.length;
  return { users, total };
}

export const isAdminUser = (user: Pick<AdminUser, "role">) => hasAdminRole(user.role);

/** The roles to show as badges, e.g. ["admin", "user"]; empty when none is set. */
export const roleNames = (role: string | null) =>
  (role ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

/**
 * Accounts that aren't admins. Exact when the list holds every account; otherwise counted from `total`, which can only
 * overcount (an unseen account might be an admin), so `exact` says which it is.
 */
export function customerCount(list: UserList): { count: number; exact: boolean } {
  const admins = list.users.filter(isAdminUser).length;
  const exact = list.total <= list.users.length;
  return { count: (exact ? list.users.length : list.total) - admins, exact };
}

/** Two letters for the avatar: first and last name initials, else the start of the name or email. */
export function initials(user: Pick<AdminUser, "name" | "email">) {
  const words = user.name.split(/\s+/).filter(Boolean);
  const firstChar = (word: string) => Array.from(word)[0] ?? "";
  const letters =
    words.length > 1
      ? firstChar(words[0]) + firstChar(words[words.length - 1])
      : Array.from(words[0] ?? user.email)
          .slice(0, 2)
          .join("");
  return letters.toUpperCase();
}

/** Why the list couldn't be shown. */
export type UsersFailure = "unauthorized" | "forbidden" | "rate-limited" | "unavailable" | "unexpected";

/** Maps a list-users HTTP status to a failure. Anything else unexpected (400, a disabled endpoint's 404) is "unexpected". */
export function failureForStatus(status: number): UsersFailure {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 429) return "rate-limited";
  if (status >= 500) return "unavailable";
  return "unexpected";
}

/** What the page says for each failure; it adds the HTTP status when there was one. */
export const USERS_FAILURE_COPY: Record<UsersFailure, { title: string; detail: string }> = {
  unauthorized: {
    title: "Your admin session has ended.",
    detail: "auth-service no longer recognises this session. Sign in again to see customers.",
  },
  forbidden: {
    title: "This account isn't allowed to list customers.",
    detail: "auth-service refused the request: listing users needs the admin role, which only the shop owner can grant.",
  },
  "rate-limited": {
    title: "auth-service is busy.",
    detail: "It's rate-limiting requests right now. Wait a few seconds, then try again.",
  },
  unavailable: {
    title: "Customers are unavailable right now.",
    detail: "auth-service didn't answer, so the live list can't be loaded. Try again in a minute.",
  },
  unexpected: {
    title: "Customers couldn't be loaded.",
    detail: "auth-service sent a response this page doesn't understand. Check its logs, then try again.",
  },
};

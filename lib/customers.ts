import "server-only";
import { authFetch } from "@dmitra088/nextshop-web-kit/auth/server";
import { failureForStatus, parseUserList, type UserList, type UsersFailure } from "./users";

export type UsersResult = { ok: true; list: UserList } | { ok: false; failure: UsersFailure; status?: number };

/** Better Auth's admin plugin returns at most this many accounts per call here; Phase 1 has a handful. */
export const USERS_PAGE_SIZE = 100;

/**
 * Real accounts from auth-service, newest first: Better Auth's admin `listUsers` (GET /api/auth/admin/list-users)
 * called with the signed-in admin's own forwarded cookie. auth-service re-checks the admin role itself, so this can't
 * widen anyone's access; callers still run requireAdmin() first. Never throws: failures come back as a reason to show.
 */
export async function listUsers(limit = USERS_PAGE_SIZE): Promise<UsersResult> {
  const query = new URLSearchParams({ limit: String(limit), sortBy: "createdAt", sortDirection: "desc" });

  let response: Response;
  try {
    response = await authFetch(`/api/auth/admin/list-users?${query}`);
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown error";
    console.warn(`[admin] list-users: auth-service unreachable (${reason})`);
    return { ok: false, failure: "unavailable" };
  }

  if (!response.ok) {
    console.warn(`[admin] list-users: auth-service responded ${response.status}`);
    return { ok: false, failure: failureForStatus(response.status), status: response.status };
  }

  const list = parseUserList(await response.json().catch(() => undefined));
  if (!list) {
    console.warn("[admin] list-users: unexpected response body");
    return { ok: false, failure: "unexpected", status: response.status };
  }
  return { ok: true, list };
}

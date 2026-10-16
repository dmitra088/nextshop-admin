import { safeNext, underPrefix } from "@dmitra088/nextshop-web-kit/zones";

/** Where the dashboard starts. */
export const ADMIN_HOME = "/admin";

const pathOf = (href: string) => href.split(/[?#]/)[0];

/**
 * Where a signed-in admin goes from /admin/login: the validated ?next= (any same-site path, since it may belong to
 * another zone), or the overview. Never the sign-in page itself, so a stale ?next= can't send anyone round in a circle.
 */
export function adminDestination(next: string | string[] | null | undefined): string {
  const target = safeNext(next, "");
  return !target || underPrefix(pathOf(target), "/admin/login") ? ADMIN_HOME : target;
}

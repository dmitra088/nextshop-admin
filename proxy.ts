import { createZoneProxy } from "@dmitra088/nextshop-web-kit/proxy";

// In order: /admin-static/healthz passes; paths another app owns get a plain 404 ("Not served by the admin zone.");
// /admin/** except /admin/login, without a Better Auth session cookie, gets a 307 to /admin/login?next=<path>. It only
// checks that a cookie exists, so every dashboard page still calls requireAdmin().
export const proxy = createZoneProxy("admin");

export const config = {
  // Next only reads a matcher written out literally in this file. Everything except Next's own assets (served under
  // /_next or this zone's /admin-static/_next), the dev overlay's /__nextjs_* endpoints and the favicon.
  matcher: ["/((?!_next/|__nextjs|favicon\\.ico|admin-static/_next/).*)"],
};

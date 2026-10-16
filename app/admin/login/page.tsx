import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasAdminRole } from "@dmitra088/nextshop-web-kit/auth/roles";
import { adminLoginHref, safeNext } from "@dmitra088/nextshop-web-kit/zones";
import { adminDestination } from "@/lib/login";
import { readSession } from "@/lib/session";
import AdminLoginForm from "./login-form";
import NoAdminAccess from "./no-admin-access";

export const metadata: Metadata = { title: "Sign in" };

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

// The admin sign-in (docs/contracts.md §6). Only a session auth-service vouches for moves anyone on, and only an admin
// one: a stale or junk cookie renders the form, and a signed-in customer gets the "no admin access" state right here,
// never a redirect, so there's no loop between this page and requireAdmin().
export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const next = safeNext(params.next, "");
  const { session, unavailable } = await readSession();
  if (session && hasAdminRole(session.user.role)) redirect(adminDestination(next));

  // requireAdmin() adds ?error=forbidden when it turns a signed-in customer away. With no session any more (signed out
  // in another tab, say) there's nobody to sign out, so the form explains instead.
  const forbidden = first(params.error) === "forbidden";

  return (
    <div className="page pt-6 pb-10">
      <div className="mx-auto my-3 flex w-full max-w-[420px] flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="label-mono">Staff only</p>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-pretty">Sign in to NextShop Admin</h1>
          <p className="text-muted text-sm leading-[1.65]">
            The back office for the catalog, orders and customers.
          </p>
        </div>

        <div className="card flex min-w-0 flex-col gap-[15px] rounded-lg p-7">
          {session ? (
            // Signing out returns here, signed out, so the next step is signing in with an admin account.
            <NoAdminAccess email={session.user.email} signOutTo={adminLoginHref(next || undefined)} />
          ) : (
            <AdminLoginForm next={next} forbidden={forbidden} unavailable={unavailable} />
          )}
        </div>
      </div>
    </div>
  );
}

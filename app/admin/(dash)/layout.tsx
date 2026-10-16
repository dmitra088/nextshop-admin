import type { ReactNode } from "react";
import { hasAdminRole } from "@dmitra088/nextshop-web-kit/auth/roles";
import SessionKeepAlive from "@dmitra088/nextshop-web-kit/ui/session-keepalive";
import SiteFooter from "@dmitra088/nextshop-web-kit/ui/site-footer";
import ThemeToggle from "@dmitra088/nextshop-web-kit/ui/theme-toggle";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import AdminNav from "@/components/admin-nav";
import SignOutButton from "@/components/sign-out-button";
import Wordmark from "@/components/wordmark";
import { readSession } from "@/lib/session";

// The admin shell: a top bar, the 232px sidebar (a chip row below md, like the design's account tabs) and the page.
// This layout is chrome, not a guard. Every page calls requireAdmin() itself with its own path for ?next=, and this
// layout never redirects: layouts and pages render in parallel, and a redirect from here would lose that path. It reads
// the same cached session the page's guard does, and shows the admin's email only once that session is an admin's.
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { session } = await readSession();
  const admin = session && hasAdminRole(session.user.role) ? session.user : null;

  return (
    <>
      <header className="border-line-1 bg-card border-b">
        <div className="mx-auto flex h-[66px] w-full max-w-[1440px] items-center gap-3 px-4 md:gap-4 md:px-8">
          <Wordmark href="/admin" className="mr-auto" />
          {admin && (
            <span className="text-muted hidden max-w-[32ch] truncate text-[13px] md:block" title={admin.email}>
              {admin.email}
            </span>
          )}
          <ZoneLink href="/" className="btn btn-secondary btn-sm hidden sm:inline-flex">
            View store
          </ZoneLink>
          {admin && <SignOutButton className="btn btn-secondary btn-sm whitespace-nowrap disabled:opacity-70" />}
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-start">
        <aside className="border-line-1 hidden w-[232px] flex-none self-stretch border-r px-5 py-6 md:block">
          <AdminNav />
        </aside>
        <div className="min-w-0 flex-1 px-4 pt-6 pb-10 md:px-8">
          <div className="md:hidden">
            {admin && (
              <div className="text-muted mb-3 flex items-center gap-3 text-[13px]">
                <span className="min-w-0 truncate">
                  Signed in as <span className="text-ink font-medium">{admin.email}</span>
                </span>
                <ZoneLink href="/" className="text-accent ml-auto flex-none underline sm:hidden">
                  View store
                </ZoneLink>
              </div>
            )}
            <AdminNav compact />
          </div>
          <main id="main">{children}</main>
        </div>
      </div>

      <SiteFooter variant="reduced" />
      {/* Server reads use disableRefresh, so the browser's own get-session is what keeps the admin's session alive. */}
      {admin && <SessionKeepAlive />}
    </>
  );
}

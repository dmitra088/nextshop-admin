import type { ReactNode } from "react";
import SiteFooter from "@dmitra088/nextshop-web-kit/ui/site-footer";
import ThemeToggle from "@dmitra088/nextshop-web-kit/ui/theme-toggle";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import Wordmark from "@/components/wordmark";

// The admin gate, built like the storefront's access bar (design lines 113-120): wordmark, theme toggle, reduced footer,
// no shop navigation. The page is public (the proxy lets /admin/login through) and sets its own width.
export default function AdminLoginLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-line-1 bg-card border-b">
        <div className="page flex h-[66px] items-center gap-4">
          <Wordmark className="mr-auto" />
          <ZoneLink href="/" className="text-muted hover:text-ink text-[13px] hover:underline">
            View store
          </ZoneLink>
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter variant="reduced" />
    </>
  );
}

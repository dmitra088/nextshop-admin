import type { Metadata } from "next";
import NotFoundContent from "@dmitra088/nextshop-web-kit/ui/not-found-content";

export const metadata: Metadata = { title: "Not found" };

// Unmatched URLs this zone still owns outside /admin (under /admin-static) render here, inside the root layout only, so
// the page brings its own logo and theme toggle. Unknown pages under /admin keep the admin shell
// (app/admin/(dash)/not-found.tsx).
export default function NotFound() {
  return <NotFoundContent standalone />;
}

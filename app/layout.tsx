import type { Metadata } from "next";
import type { ReactNode } from "react";
import RootDocument from "@dmitra088/nextshop-web-kit/ui/root-document";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { template: "%s | NextShop Admin", default: "NextShop Admin" },
  description: "Back office for NextShop: catalog, orders and customers.",
  // Staff-only pages: keep them out of search results.
  robots: { index: false, follow: false },
};

// The <html>/<body>, theme script and skip link come from web-kit, so every zone's document is identical.
export default function RootLayout({ children }: { children: ReactNode }) {
  return <RootDocument fontClassName={fontVariables}>{children}</RootDocument>;
}

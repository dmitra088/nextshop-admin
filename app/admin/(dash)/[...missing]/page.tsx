import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@dmitra088/nextshop-web-kit/auth/server";

export const metadata: Metadata = { title: "Not found" };

// Any other /admin/* path: admins get the 404 inside the shell (app/admin/(dash)/not-found.tsx); everyone else is sent
// to sign in first, so the dashboard's page list can't be probed signed out.
export default async function MissingAdminPage({ params }: { params: Promise<{ missing: string[] }> }) {
  const { missing } = await params;
  await requireAdmin(`/admin/${missing.map(encodeURIComponent).join("/")}`);
  notFound();
}

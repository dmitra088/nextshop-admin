"use client";

import { useState, type ReactNode } from "react";
import { authClient } from "@dmitra088/nextshop-web-kit/auth/client";
import { clearCheckoutProgress } from "@/lib/actions";

type SignOutButtonProps = {
  className?: string;
  /** Where the full page load goes once signed out: the home page (docs/contracts.md §6) unless a caller says otherwise. */
  redirectTo?: string;
  children?: ReactNode;
};

/**
 * Sign-out (docs/contracts.md §6): clear this device's checkout progress with a Server Action, end the Better Auth
 * session from the browser (which sends the Origin Better Auth checks), then a full page load, since the destination
 * usually belongs to another zone and every zone has to re-render signed out anyway.
 */
export default function SignOutButton({ className, redirectTo = "/", children = "Sign out" }: SignOutButtonProps) {
  const [state, setState] = useState<"idle" | "pending" | "failed">("idle");

  async function signOut() {
    setState("pending");
    try {
      await clearCheckoutProgress();
    } catch {
      // Stale checkout progress is a smaller problem than a session left behind, so sign out regardless.
    }
    const result = await authClient.signOut().catch(() => null);
    if (!result || result.error) {
      // auth-service didn't end the session; reloading would show the same signed-in page, so say so instead.
      setState("failed");
      return;
    }
    window.location.assign(redirectTo);
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={state === "pending"}
      aria-busy={state === "pending"}
      className={className}
    >
      {state === "pending" ? "Signing out…" : state === "failed" ? "Sign-out failed — retry" : children}
    </button>
  );
}

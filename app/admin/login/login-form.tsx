"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@dmitra088/nextshop-web-kit/auth/client";
import { hasAdminRole } from "@dmitra088/nextshop-web-kit/auth/roles";
import { adminLoginHref } from "@dmitra088/nextshop-web-kit/zones";
import { adminSignInError, UNREACHABLE } from "@/lib/auth-errors";
import { adminDestination } from "@/lib/login";
import { useHydrated } from "@/lib/use-hydrated";
import NoAdminAccess from "./no-admin-access";

type AdminLoginFormProps = {
  /** The validated ?next= ("" when absent). */
  next: string;
  /** requireAdmin() turned an account away (?error=forbidden) but no session is left to show. */
  forbidden: boolean;
  /** The server couldn't ask auth-service whether this browser is signed in. */
  unavailable: boolean;
};

/**
 * Email and password only: admins come from `admin:create`, never sign-up or Google. Sign-in runs in the browser through
 * Better Auth's client, which sends the Origin auth-service checks. Then the role decides: an admin gets a full page load
 * to ?next= (it may be in another zone), anyone else the "no admin access" state with a way to sign out.
 */
export default function AdminLoginForm({ next, forbidden, unavailable }: AdminLoginFormProps) {
  const hydrated = useHydrated();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [nonAdminEmail, setNonAdminEmail] = useState<string | null>(null);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");

    try {
      const { error } = await authClient.signIn.email({
        email: String(form.get("email") ?? "").trim(),
        password: String(form.get("password") ?? ""),
      });
      if (error) {
        setError(adminSignInError(error));
        setPending(false);
        return;
      }
    } catch {
      setError(UNREACHABLE);
      setPending(false);
      return;
    }

    // Signed in. Ask auth-service for the role rather than trusting anything in the browser. If that call fails, go on:
    // the destination's requireAdmin() checks again and sends a non-admin back here with ?error=forbidden.
    try {
      const { data } = await authClient.getSession();
      if (data?.user && !hasAdminRole(data.user.role)) {
        setNonAdminEmail(data.user.email);
        setPending(false);
        return;
      }
    } catch {
      // Fall through to the destination.
    }
    window.location.assign(adminDestination(next));
  }

  if (nonAdminEmail) {
    return <NoAdminAccess email={nonAdminEmail} signOutTo={adminLoginHref(next || undefined)} focusOnMount />;
  }

  const busy = !hydrated || pending;

  return (
    <>
      <div className="flex flex-col gap-[5px]">
        <h2 className="text-[19px] font-semibold tracking-[-0.01em]">Sign in</h2>
        <p className="text-muted text-[13px]">Use the admin account the shop owner set up for you.</p>
      </div>

      {forbidden && (
        <p role="alert" className="bg-deal-soft text-deal rounded-md p-3 text-[13px] leading-relaxed">
          The account you were signed in with isn&apos;t an admin. Sign in with an admin account.
        </p>
      )}

      {unavailable && (
        <p role="status" className="bg-deal-soft text-deal rounded-md p-3 text-[13px] leading-relaxed">
          We couldn&apos;t reach the sign-in service just now. If signing in fails, try again in a minute.
        </p>
      )}

      <form method="post" onSubmit={signIn} className="flex flex-col gap-[15px]">
        <div>
          <label htmlFor="admin-email" className="field-label">
            Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            maxLength={320}
            autoComplete="username"
            placeholder="you@example.com"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="field-label">
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            required
            maxLength={128}
            autoComplete="current-password"
            placeholder="••••••••"
            className="input"
          />
        </div>
        {error && (
          <p role="alert" className="bg-deal-soft text-deal rounded px-[13px] py-[11px] text-[12.5px] leading-normal">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-70">
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-muted text-[13px] leading-[1.6]">
        Admin accounts are created by the shop owner — there&apos;s no <span className="whitespace-nowrap">sign-up</span>{" "}
        here.
      </p>
    </>
  );
}

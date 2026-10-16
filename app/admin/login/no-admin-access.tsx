"use client";

import { useEffect, useRef } from "react";
import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import SignOutButton from "@/components/sign-out-button";

type NoAdminAccessProps = {
  /** The signed-in account's email. */
  email: string;
  /** Where signing out lands: this sign-in page, signed out, keeping ?next=. */
  signOutTo: string;
  /** Move focus to the heading, for when this replaces the form after a sign-in in the browser. */
  focusOnMount?: boolean;
};

/**
 * A signed-in account without the admin role (docs/contracts.md §6): say so, offer Sign out, and stay put. It's shown
 * both when the server finds a customer's session and when the form signs in a non-admin.
 */
export default function NoAdminAccess({ email, signOutTo, focusOnMount = false }: NoAdminAccessProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusOnMount) heading.current?.focus();
  }, [focusOnMount]);

  return (
    <>
      <div className="flex flex-col gap-[5px]">
        <h2 ref={heading} tabIndex={-1} className="text-[19px] font-semibold tracking-[-0.01em] text-pretty">
          This account doesn&apos;t have admin access.
        </h2>
        <p className="text-muted text-[13px] break-words">
          Signed in as <strong className="text-ink font-semibold">{email}</strong>
        </p>
      </div>
      <p className="text-muted text-[13px] leading-[1.6]">
        Sign out, then sign in with an admin account. Admin accounts are created by the shop owner — there&apos;s no{" "}
        <span className="whitespace-nowrap">sign-up</span> here.
      </p>
      <div className="mt-1 flex flex-col gap-2.5">
        <SignOutButton redirectTo={signOutTo} className="btn btn-primary w-full disabled:opacity-70" />
        <ZoneLink href="/" className="btn btn-secondary w-full">
          Back to the store
        </ZoneLink>
      </div>
    </>
  );
}

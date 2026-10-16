import ZoneLink from "@dmitra088/nextshop-web-kit/ui/zone-link";
import { adminLoginHref } from "@dmitra088/nextshop-web-kit/zones";
import { USERS_FAILURE_COPY, type UsersFailure } from "@/lib/users";
import RetryButton from "./retry-button";

/**
 * Why the live account list is missing, in the design's error tone (deal on deal-soft), with the way forward: sign in
 * again for an ended session, otherwise ask auth-service again.
 */
export default function UsersUnavailable({
  failure,
  status,
  returnTo,
}: {
  failure: UsersFailure;
  status?: number;
  /** This page's path, where signing in again returns to. */
  returnTo: string;
}) {
  const copy = USERS_FAILURE_COPY[failure];

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="bg-deal-soft text-deal w-full max-w-[70ch] rounded-md px-4 py-3.5 text-[13.5px] leading-[1.6]">
        <p className="font-semibold">{copy.title}</p>
        <p className="mt-1">
          {copy.detail}
          {status !== undefined && <span className="font-mono text-[12.5px]"> (HTTP {status})</span>}
        </p>
      </div>
      {failure === "unauthorized" ? (
        <ZoneLink href={adminLoginHref(returnTo)} className="btn btn-primary btn-sm">
          Sign in again
        </ZoneLink>
      ) : (
        <RetryButton />
      )}
    </div>
  );
}

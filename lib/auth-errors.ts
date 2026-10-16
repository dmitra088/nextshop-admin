import { authErrorMessage } from "@dmitra088/nextshop-web-kit/auth/client";

/** What a Better Auth client call returns as `error` (status 0 or absent when the request never got an answer). */
export type ClientAuthError = { code?: string; message?: string; status?: number } | null | undefined;

export const UNREACHABLE = "We couldn't reach the sign-in service. Check your connection and try again.";
export const RATE_LIMITED = "Too many sign-in attempts. Wait a few seconds, then try again.";

/** Rate limiting, an auth-service outage or no response at all: worth retrying, not a problem with the request. */
export const isTransient = (error: NonNullable<ClientAuthError>) =>
  !error.status || error.status === 429 || error.status >= 500;

/**
 * Copy for a failed admin sign-in. The admin form has no password reset or sign-up, so a wrong password gets plain copy
 * rather than the storefront's "reset your password" hint; everything else uses the shared design copy.
 */
export function adminSignInError(error: NonNullable<ClientAuthError>) {
  if (error.status === 429) return RATE_LIMITED;
  if (isTransient(error)) return UNREACHABLE;
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") return "That email and password don't match. Try again.";
  return authErrorMessage(error);
}

import "server-only";
import { AuthUnavailableError, getSession, type AuthSession } from "@dmitra088/nextshop-web-kit/auth/server";

export const isAuthUnavailable = (error: unknown) =>
  error instanceof AuthUnavailableError || (error instanceof Error && error.name === "AuthUnavailableError");

export type SessionRead = {
  /** The session auth-service vouches for, or null (signed out, a junk cookie, or auth-service unreachable). */
  session: AuthSession | null;
  /** True when auth-service couldn't be asked (down, slow or rate-limiting), so "no session" is a guess. */
  unavailable: boolean;
};

/**
 * The session for places that must not fail or redirect when auth-service is unreachable: the sign-in page (which then
 * renders its form) and the dashboard layout (which renders bare chrome while the page's requireAdmin() reports the
 * outage). getSession() is cached per request, so this shares one auth-service call with the page's guard.
 */
export async function readSession(): Promise<SessionRead> {
  try {
    return { session: await getSession(), unavailable: false };
  } catch (error) {
    if (!isAuthUnavailable(error)) throw error;
    console.warn(`[admin] ${(error as Error).message}; rendering without a session.`);
    return { session: null, unavailable: true };
  }
}

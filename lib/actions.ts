"use server";

import { clearCheckout } from "@dmitra088/nextshop-web-kit/server/checkout";

/**
 * Sign-out's first step (docs/contracts.md §6): forget this device's checkout progress before the session goes.
 *
 * Server Actions are public POST endpoints, so this one is deliberately harmless: it only deletes the caller's own
 * `checkout` cookie and reads nothing. That's also why it doesn't call requireUser()/requireAdmin(): it has to work for
 * a customer on the "no admin access" screen and after a session has already expired, which is exactly when a stale
 * address should go. Next's Server Action origin check still rejects cross-site calls.
 */
export async function clearCheckoutProgress() {
  await clearCheckout();
}

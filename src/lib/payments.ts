import "server-only";

/**
 * Storefront-first release (blueprint §7C).
 *
 * Live checkout is DISABLED across every method, including /pay/{token}
 * invoice links, until the owner confirms the approved card AND ACH
 * integration. This is enforced here on the server; UI state is not trusted.
 *
 * To activate later, all of the following must be true:
 *   - PAYMENTS_OWNER_CONFIRMED=true  (owner's written go-ahead)
 *   - an approved card gateway and ACH provider configured in the
 *     Payments admin (not built yet; see README "Payments")
 * Until that admin and its adapters exist, this always returns false.
 */
export type PaymentMethod = "card" | "ach" | "cashapp" | "venmo" | "zelle";

export function liveCheckoutEnabled(): boolean {
  const ownerConfirmed = process.env.PAYMENTS_OWNER_CONFIRMED === "true";
  const adaptersInstalled = false; // no approved gateway adapters are installed in this build
  return ownerConfirmed && adaptersInstalled;
}

export function enabledMethods(): PaymentMethod[] {
  return liveCheckoutEnabled() ? [] : [];
}

export const CHECKOUT_DISABLED_MESSAGE =
  "Online payment is not open yet. You can review your cart now, and our team can help with a quote in the meantime.";

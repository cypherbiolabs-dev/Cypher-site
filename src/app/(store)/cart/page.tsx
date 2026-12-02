import type { Metadata } from "next";
import CartView from "./CartView";
import { CHECKOUT_DISABLED_MESSAGE, liveCheckoutEnabled } from "@/lib/payments";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function Cart() {
  return (
    <div className="container section">
      <h1>Cart</h1>
      <CartView checkoutMessage={liveCheckoutEnabled() ? "" : CHECKOUT_DISABLED_MESSAGE} />
    </div>
  );
}

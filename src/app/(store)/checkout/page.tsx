import type { Metadata } from "next";
import CheckoutClosed from "@/components/CheckoutClosed";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

// Qualification, shipping, tax and the hosted payment hand-off are built in stage 3,
// after the owner confirms the approved card and ACH integration (blueprint §7C).
export default function Checkout() {
  return <CheckoutClosed title="Checkout" />;
}

import type { Metadata } from "next";
import CheckoutClosed from "@/components/CheckoutClosed";

export const metadata: Metadata = { title: "Invoice payment", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Invoice links are gated and, while checkout is disabled, reveal no order data and collect nothing. */
export default function PayInvoice() {
  return <CheckoutClosed title="Invoice payment" />;
}

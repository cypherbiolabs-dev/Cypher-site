import type { Metadata } from "next";
import CheckoutClosed from "@/components/CheckoutClosed";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function Payment() {
  return <CheckoutClosed title="Payment" />;
}

import Link from "next/link";
import { CHECKOUT_DISABLED_MESSAGE } from "@/lib/payments";
import { WhatsAppLink } from "./Footer";

/** Rendered by every payment route while live checkout is disabled (server-enforced). */
export default function CheckoutClosed({ title }: { title: string }) {
  return (
    <div className="container section narrow">
      <h1>{title}</h1>
      <div className="notice" role="status">
        <p>{CHECKOUT_DISABLED_MESSAGE}</p>
        <p>No payment can be taken on this page.</p>
      </div>
      <p><Link href="/cart">Back to cart</Link> · <Link href="/quote">Request a quote</Link></p>
      <WhatsAppLink />
    </div>
  );
}

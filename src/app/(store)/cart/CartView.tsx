"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart";

type Priced = {
  variantId: string;
  missing?: boolean;
  name?: string;
  slug?: string;
  sku?: string;
  content?: string;
  packCount?: number;
  price?: number | null;
  purchasable?: boolean;
  isTestData?: boolean;
};

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export default function CartView({ checkoutMessage }: { checkoutMessage: string }) {
  const { lines, setQty, remove } = useCart();
  const [priced, setPriced] = useState<Priced[] | null>(null);
  const ids = lines.map((l) => l.variantId).join(",");

  useEffect(() => {
    if (!lines.length) return setPriced([]);
    fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines }) })
      .then((r) => r.json())
      .then((d) => setPriced(d.lines))
      .catch(() => setPriced([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  if (!lines.length) {
    return (
      <div className="empty">
        <p>Your cart is empty.</p>
        <p><Link href="/shop">Browse the catalog</Link></p>
      </div>
    );
  }
  if (!priced) return <p role="status">Loading current prices…</p>;

  let subtotal = 0;
  let priceUnknown = false;
  return (
    <>
      <table className="data cart-table">
        <thead>
          <tr><th scope="col">Item</th><th scope="col">Quantity</th><th scope="col">Price</th><th scope="col"><span className="sr-only">Remove</span></th></tr>
        </thead>
        <tbody>
          {lines.map((l) => {
            const p = priced.find((x) => x.variantId === l.variantId);
            if (!p || p.missing) {
              return (
                <tr key={l.variantId}>
                  <td>{l.sku} — no longer available</td><td /><td />
                  <td><button className="linkish" onClick={() => remove(l.variantId)}>Remove</button></td>
                </tr>
              );
            }
            if (p.price == null) priceUnknown = true;
            else subtotal += p.price * l.qty;
            return (
              <tr key={l.variantId}>
                <td>
                  <Link href={`/product/${p.slug}?variant=${encodeURIComponent(p.sku!)}`}>{p.name}</Link>
                  <div className="cart-sub">{p.content} per vial · {p.packCount} vial · <span className="mono">{p.sku}</span></div>
                  {!p.purchasable && <div className="field-error">Not currently available to order.</div>}
                </td>
                <td>
                  <label className="sr-only" htmlFor={`q-${l.variantId}`}>Quantity for {p.sku}</label>
                  <input id={`q-${l.variantId}`} type="number" min={1} max={99} value={l.qty} onChange={(e) => setQty(l.variantId, Number(e.target.value) || 1)} className="qty" />
                </td>
                <td>{p.price == null ? "On request" : usd(p.price * l.qty)}{p.isTestData && <span className="test-pill">Test</span>}</td>
                <td><button className="linkish" onClick={() => remove(l.variantId)}>Remove</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <dl className="totals">
        <div><dt>Subtotal</dt><dd>{priceUnknown ? "Includes items priced on request" : usd(subtotal)}</dd></div>
        <div><dt>Shipping</dt><dd>Calculated at checkout</dd></div>
        <div><dt>Tax</dt><dd>Calculated at checkout</dd></div>
      </dl>
      <div className="notice" role="note">
        <p>{checkoutMessage}</p>
        <p><Link href="/quote" className="btn btn-primary">Request a quote for this cart</Link></p>
      </div>
    </>
  );
}

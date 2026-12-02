"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * Cart lines keep only identity + quantity. Price, availability and names are
 * re-read from the server (/api/cart) every time the cart is shown, so a
 * WooCommerce price change is reflected without trusting stale client data.
 */
export type CartLine = { productSlug: string; variantId: string; sku: string; qty: number };

type Ctx = {
  lines: CartLine[];
  add: (l: Omit<CartLine, "qty">, qty: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  count: number;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "cbl_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
  }, []);
  const persist = useCallback((next: CartLine[]) => {
    setLines(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }, []);
  const value = useMemo<Ctx>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      add: (l, qty) => {
        const existing = lines.find((x) => x.variantId === l.variantId);
        persist(existing ? lines.map((x) => (x.variantId === l.variantId ? { ...x, qty: Math.min(99, x.qty + qty) } : x)) : [...lines, { ...l, qty }]);
      },
      setQty: (id, qty) => persist(lines.map((x) => (x.variantId === id ? { ...x, qty: Math.max(1, Math.min(99, qty)) } : x))),
      remove: (id) => persist(lines.filter((x) => x.variantId !== id)),
    }),
    [lines, persist],
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

export function CartLinkInner() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="util cart-link" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
        <path d="M3 4h2l2.4 11h10.2L20 8H7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="9" cy="20" r="1.5" fill="currentColor" />
        <circle cx="17" cy="20" r="1.5" fill="currentColor" />
      </svg>
      {count > 0 && <span className="cart-badge" aria-hidden="true">{count}</span>}
    </Link>
  );
}

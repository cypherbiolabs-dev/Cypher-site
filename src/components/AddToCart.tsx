"use client";

import { useState } from "react";
import { useCart, type CartLine } from "./cart";

export default function AddToCart({
  line,
  disabled,
  disabledReason,
}: {
  line: Omit<CartLine, "qty">;
  disabled: boolean;
  disabledReason: string;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  if (disabled) {
    return (
      <div className="add-to-cart">
        <button type="button" className="btn btn-primary" disabled aria-disabled="true">{disabledReason}</button>
      </div>
    );
  }
  return (
    <div className="add-to-cart">
      <label htmlFor="qty">Quantity</label>
      <input id="qty" type="number" min={1} max={99} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} />
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          add(line, qty);
          setMsg(`Added ${qty} × ${line.sku} to cart.`);
        }}
      >
        Add to cart
      </button>
      <p role="status" aria-live="polite" className="added">{msg}</p>
    </div>
  );
}

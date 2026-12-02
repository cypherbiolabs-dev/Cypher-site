import crypto from "node:crypto";
import { revalidateTag } from "next/cache";
import { WOO_TAG } from "@/lib/woocommerce";

/**
 * WooCommerce webhook target (Product created/updated/deleted).
 * Verifies X-WC-Webhook-Signature (base64 HMAC-SHA256 of the raw body with
 * WC_WEBHOOK_SECRET), then refreshes cached catalog data so a price change in
 * WooCommerce appears on catalog, product and cart without a redeploy.
 */
export async function POST(req: Request) {
  const secret = process.env.WC_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook not configured", { status: 503 });
  const body = await req.text();
  const sig = req.headers.get("x-wc-webhook-signature") ?? "";
  const expected = crypto.createHmac("sha256", secret).update(body).digest("base64");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  // WooCommerce sends an unsigned ping when the webhook is first saved.
  if (!sig && body.startsWith("webhook_id=")) return new Response("ok");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return new Response("Bad signature", { status: 401 });
  revalidateTag(WOO_TAG);
  return Response.json({ revalidated: true, at: new Date().toISOString() });
}

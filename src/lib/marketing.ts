import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Marketing-list signup from the entry gate.
 * - Called ONLY when the visitor ticks the opt-in box. An unticked box does
 *   nothing, so existing preferences are preserved.
 * - Upserts by normalized email: repeated entries never create duplicates.
 * - Records signup source, timestamp and the exact wording accepted.
 *
 * Production: set MARKETING_WEBHOOK_URL to your email platform's (or a small
 * relay's) upsert endpoint. That platform must honor its suppression list and
 * add an unsubscribe link to every promotional email. Order receipts and
 * payment messages use the separate transactional email flow.
 *
 * Staging without a webhook: writes to .data/marketing-optins.json.
 */
export type OptIn = { email: string; source: string; wording: string; gateVersion: string; at: string };

export async function recordOptIn(o: OptIn): Promise<void> {
  const email = o.email.trim().toLowerCase();
  const url = process.env.MARKETING_WEBHOOK_URL;
  if (url) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.MARKETING_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.MARKETING_WEBHOOK_TOKEN}` } : {}),
      },
      body: JSON.stringify({ ...o, email, idempotencyKey: email }),
      cache: "no-store",
    });
    if (!res.ok) console.error("marketing upsert failed", res.status);
    return;
  }
  const dir = path.join(process.cwd(), ".data");
  const file = path.join(dir, "marketing-optins.json");
  fs.mkdirSync(dir, { recursive: true });
  const all: Record<string, OptIn & { firstAt: string }> = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  all[email] = { ...o, email, firstAt: all[email]?.firstAt ?? o.at };
  fs.writeFileSync(file, JSON.stringify(all, null, 2));
}

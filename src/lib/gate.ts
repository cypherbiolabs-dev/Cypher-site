/**
 * Site-entry gate token. Signed with HMAC-SHA256 via Web Crypto so the same
 * code runs in middleware (edge) and in server actions (node).
 *
 * The cookie is a browser-session cookie (no Max-Age) and also carries an
 * absolute server-side expiry and the gate wording version. A changed
 * GATE_VERSION invalidates every existing confirmation.
 */
import { GATE_TTL_SECONDS, GATE_VERSION } from "./config";

export type GatePayload = {
  v: string; // gate wording version accepted
  age21: true;
  researcher: true;
  iat: number; // seconds
  exp: number; // seconds
  sid: string; // random session id
};

const enc = new TextEncoder();

function secret(): string {
  const s = process.env.GATE_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.SITE_STAGE === "production") {
    throw new Error("GATE_SECRET (32+ chars) is required in production");
  }
  return "dev-only-gate-secret-change-me-0123456789";
}

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function key() {
  return crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function signGate(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const sid = b64url(crypto.getRandomValues(new Uint8Array(12)));
  const payload: GatePayload = { v: GATE_VERSION, age21: true, researcher: true, iat: now, exp: now + GATE_TTL_SECONDS, sid };
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await key(), enc.encode(body)));
  return `${body}.${b64url(sig)}`;
}

export async function verifyGate(token: string | undefined | null): Promise<GatePayload | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(), fromB64url(sig) as BufferSource, enc.encode(body));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(fromB64url(body))) as GatePayload;
    if (p.v !== GATE_VERSION || p.age21 !== true || p.researcher !== true) return null;
    if (p.exp < Math.floor(Date.now() / 1000)) return null;
    return p;
  } catch {
    return null;
  }
}

/** Only allow same-site relative destinations after entry. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/gate")) return "/";
  return next;
}

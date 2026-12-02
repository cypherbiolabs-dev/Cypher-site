"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { GATE_COOKIE, GATE_VERSION, MARKETING_OPT_IN_WORDING } from "@/lib/config";
import { safeNext, signGate } from "@/lib/gate";
import { recordOptIn } from "@/lib/marketing";

export type GateState = {
  ok: false;
  fieldErrors: { email?: string; age21?: string; researcher?: string };
  formError?: string;
  values: { email: string; age21: string; researcher: string; marketing: boolean };
};

// Pragmatic server-side format check: local@domain.tld, no spaces, sane lengths.
const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export async function enterSite(_prev: GateState | null, form: FormData): Promise<GateState> {
  const email = String(form.get("email") ?? "").trim();
  const age21 = String(form.get("age21") ?? "");
  const researcher = String(form.get("researcher") ?? "");
  const marketing = form.get("marketing") === "on";
  const next = safeNext(String(form.get("next") ?? "/"));
  const values = { email, age21, researcher, marketing };

  const fieldErrors: GateState["fieldErrors"] = {};
  if (!email) fieldErrors.email = "Enter your email address.";
  else if (email.length > 254 || !EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email address, like name@example.com.";
  if (age21 !== "yes" && age21 !== "no") fieldErrors.age21 = "Answer this question to continue.";
  if (researcher !== "yes" && researcher !== "no") fieldErrors.researcher = "Answer this question to continue.";

  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors, values };

  if (age21 !== "yes" || researcher !== "yes") {
    return { ok: false, fieldErrors: {}, formError: "Access is limited to researchers aged 21 or older.", values };
  }

  if (marketing) {
    await recordOptIn({
      email,
      source: "site-entry-gate",
      wording: MARKETING_OPT_IN_WORDING,
      gateVersion: GATE_VERSION,
      at: new Date().toISOString(),
    });
  }

  const jar = await cookies();
  jar.set(GATE_COOKIE, await signGate(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // no maxAge/expires → browser-session cookie; token also carries a server-side expiry
  });
  redirect(next);
}

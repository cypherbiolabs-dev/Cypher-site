import type { Metadata } from "next";
import { WhatsAppLink } from "@/components/Footer";

export const metadata: Metadata = { title: "Support" };

const TOPICS = [
  { v: "order", l: "Order question" },
  { v: "documentation", l: "Documentation or lot record" },
  { v: "procurement", l: "Procurement or quote" },
];

export default async function Support({ searchParams }: { searchParams: Promise<{ topic?: string; lot?: string; sku?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="container section narrow">
      <h1>Support</h1>
      <p>Message us on WhatsApp or use the form.</p>
      <WhatsAppLink className="whatsapp-lg" />
      {/* Form delivery (email/helpdesk) is wired in stage 2; posts are not yet sent anywhere. */}
      <form className="support-form" aria-describedby="support-note">
        <div className="field">
          <label htmlFor="topic">Topic</label>
          <select id="topic" name="topic" defaultValue={sp.topic ?? "order"}>
            {TOPICS.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="ref">Lot number or SKU (optional)</label>
          <input id="ref" name="ref" className="mono" defaultValue={sp.lot ?? sp.sku ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="msg">Message</label>
          <textarea id="msg" name="message" rows={5} required />
        </div>
        <button className="btn btn-primary" type="submit" disabled>Send (available soon)</button>
        <p id="support-note" className="note">The form goes live with the support inbox. Use WhatsApp in the meantime.</p>
      </form>
    </div>
  );
}

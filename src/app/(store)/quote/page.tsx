import Link from "next/link";
export const metadata = { title: "Request a quote" };
export default function Page() {
  return (
    <div className="container section narrow">
      <h1>Request a quote</h1>
      <p>Send your organization, items, quantities and optional PO reference. Quotes list a validity date.</p>
      <p><Link href="/support?topic=procurement" className="btn btn-primary">Start a quote request</Link></p>
    </div>
  );
}

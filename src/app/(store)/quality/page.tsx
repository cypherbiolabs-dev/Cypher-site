import Link from "next/link";
export const metadata = { title: "Quality" };
export default function Page() {
  return (
    <article className="container section prose">
      <h1>Quality</h1>
      <p className="owner-todo">Owner to complete: name of the quality reviewer role, contact for discrepancies, and documented manufacturing origin.</p>
      <h2>Release sequence</h2>
      <ol>
        <li>Receive the lot and hold it for review.</li>
        <li>Check sample identity, lot, report date, issuer and acceptance criteria against the product record.</li>
        <li>The reviewer releases or rejects the lot. An uploaded report alone does not release stock.</li>
        <li>Only released stock can be allocated to orders.</li>
      </ol>
      <h2>What a report shows</h2>
      <p>Each result names the test, analyte, method and any qualifier as reported. Specification limits are listed separately from measured results. Only the analyses actually reported for the sample are shown.</p>
      <h2>Quarantine and corrections</h2>
      <p>A quarantined lot is removed from sale and open allocations are reviewed. The permanent record stays available to prior buyers with its status and date. Revised reports are published with a correction note; earlier versions are preserved.</p>
      <p><Link href="/coa">Verify a lot</Link> · <Link href="/support?topic=documentation">Report a discrepancy</Link></p>
    </article>
  );
}

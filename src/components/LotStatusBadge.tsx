import type { LotStatus } from "@/lib/types";

const LABEL: Record<LotStatus, string> = {
  released: "Released",
  pending: "Under review",
  quarantined: "Quarantined — not for sale",
  archived: "Sold out (record kept)",
};

/** Status always carries a text label, not just color. */
export default function LotStatusBadge({ status, hasReport }: { status: LotStatus; hasReport: boolean }) {
  const text = status === "pending" && !hasReport ? "Report pending" : LABEL[status];
  return <span className={`badge badge-${status}`}>{text}</span>;
}

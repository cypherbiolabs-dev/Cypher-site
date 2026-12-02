import type { Metadata } from "next";
import Logo from "@/components/Logo";
import GateForm from "./GateForm";
import { safeNext } from "@/lib/gate";
import { INTENDED_USE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Enter site — Cypher Bio Labs",
  robots: { index: false },
};

export default async function GatePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="gate" id="main">
      <div className="gate-card">
        <div className="gate-logo">
          <Logo variant="dark" priority />
        </div>
        <h1 className="gate-title">Confirm to enter</h1>
        <GateForm next={safeNext(next)} />
        <p className="intended-use">{INTENDED_USE}</p>
      </div>
    </main>
  );
}

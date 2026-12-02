import { notFound } from "next/navigation";

const TOPICS: Record<string, string> = {
  shipping: "Shipping",
  returns: "Returns, damaged or incorrect items",
  terms: "Terms",
};

export default async function Policy({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const title = TOPICS[topic];
  if (!title) notFound();
  return (
    <article className="container section prose">
      <h1>{title}</h1>
      <p className="owner-todo">Owner to complete: dispatch cutoffs, carriers, cancellation and refund terms, and contact paths.</p>
    </article>
  );
}

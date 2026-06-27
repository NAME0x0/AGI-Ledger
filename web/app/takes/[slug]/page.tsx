import { notFound } from "next/navigation";
import { getAllTakes, getTake } from "@/lib/takes";
import { TakeView } from "@/components/TakeView";

export function generateStaticParams() {
  return getAllTakes().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = getTake(slug);
  return { title: t ? `${t.title} — AGI-Ledger` : "AGI-Ledger" };
}

export default async function TakePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = getTake(slug);
  if (!t) notFound();
  return <TakeView take={t} />;
}

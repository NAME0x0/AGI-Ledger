import Link from "next/link";
import { AxisBadges } from "./AxisBadges";
import type { Take } from "@/lib/takes";

export function TakeCard({ take }: { take: Take }) {
  return (
    <Link
      href={`/takes/${take.slug}`}
      className="group block rounded-lg border border-line p-5 transition-colors hover:border-foreground/40"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted">@{take.author}</span>
        <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
          {take.faction.name}
        </span>
      </div>
      <h3 className="mt-2 text-lg font-semibold leading-snug">{take.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm text-muted">{take.sections.myTake}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <AxisBadges take={take} />
        {take.risk_percent !== null && (
          <span className="shrink-0 font-mono text-xs text-muted">
            P(bad) {take.risk_percent}%
          </span>
        )}
      </div>
    </Link>
  );
}

import { label } from "@/lib/schema";

export function Bars({
  axis,
  counts,
  total,
}: {
  axis: string;
  counts: Record<string, number>;
  total: number;
}) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0)
    return <p className="text-muted text-sm">No data yet.</p>;

  return (
    <div className="space-y-1.5">
      {entries.map(([k, n]) => {
        const pct = total ? Math.round((n / total) * 100) : 0;
        return (
          <div key={k} className="flex items-center gap-3 text-sm">
            <div className="w-28 shrink-0 text-right font-mono text-xs text-muted">
              {label(axis, k)}
            </div>
            <div className="h-5 flex-1 overflow-hidden rounded-sm bg-line/40">
              <div
                className="h-full bg-foreground/80"
                style={{ width: `${Math.max(pct, 2)}%` }}
              />
            </div>
            <div className="w-14 text-right font-mono text-xs text-muted">
              {n} · {pct}%
            </div>
          </div>
        );
      })}
    </div>
  );
}

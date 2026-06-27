import { label } from "@/lib/schema";
import type { Take } from "@/lib/takes";

const AXES: (keyof Take)[] = ["form", "architecture", "substance", "purpose", "control"];

export function AxisBadges({ take }: { take: Take }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {AXES.map((a) => {
        const v = take[a] as string | undefined;
        if (!v) return null;
        return (
          <span
            key={a as string}
            className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted"
          >
            {label(a as string, v)}
          </span>
        );
      })}
    </div>
  );
}

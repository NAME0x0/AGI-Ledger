"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setV(to);
      return;
    }
    const controls = animate(0, to, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (x) => setV(Math.round(x)),
    });
    return () => controls.stop();
  }, [inView, to, reduce]);

  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}

function Cell({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="px-6 py-7 first:pl-6 sm:first:pl-0">
      <div className="font-mono text-3xl font-semibold tabular-nums md:text-4xl">{value}</div>
      <div className="mt-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
        {label}
      </div>
    </div>
  );
}

export function Stats({
  total,
  medRisk,
  factions,
}: {
  total: number;
  medRisk: number | null;
  factions: number;
}) {
  return (
    <div className="mx-auto grid max-w-[1200px] grid-cols-3 divide-x divide-line">
      <Cell
        label="takes on record"
        value={
          <span className="inline-flex items-center gap-2.5">
            <span className="relative inline-flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent motion-safe:animate-[ping-soft_2s_ease-out_infinite]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <Counter to={total} />
          </span>
        }
      />
      <Cell
        label="median P(catastrophe)"
        value={medRisk !== null ? <Counter to={medRisk} suffix="%" /> : "—"}
      />
      <Cell label="active factions" value={<Counter to={factions} />} />
    </div>
  );
}

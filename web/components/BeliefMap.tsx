"use client";

import { motion } from "framer-motion";
import { AxisIcon } from "./icons";

type Row = { key: string; label: string; n: number };
type AxisBlock = { axis: string; question: string; rows: Row[] };

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function AxisChart({ block, total }: { block: AxisBlock; total: number }) {
  return (
    <div>
      <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
        <AxisIcon axis={block.axis} size={16} className="text-accent" />
        {block.question}
      </h3>
      <div className="space-y-2">
        {block.rows.map((r, i) => {
          const pct = total ? Math.round((r.n / total) * 100) : 0;
          return (
            <div key={r.key} className="flex items-center gap-3 text-sm">
              <div className="w-28 shrink-0 text-right font-mono text-xs text-muted">
                {r.label}
              </div>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line/40">
                <motion.div
                  className="h-full origin-left rounded-full"
                  style={{
                    width: `${Math.max(pct, 3)}%`,
                    background: "var(--accent)",
                    opacity: i === 0 ? 1 : Math.max(0.42, 0.85 - i * 0.13),
                  }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.9, ease: EASE, delay: i * 0.06 }}
                />
              </div>
              <div className="w-12 shrink-0 text-right font-mono text-xs tabular-nums text-muted">
                {r.n} · {pct}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BeliefMap({ axes, total }: { axes: AxisBlock[]; total: number }) {
  return (
    <div className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
      {axes.map((b) => (
        <AxisChart key={b.axis} block={b} total={total} />
      ))}
    </div>
  );
}

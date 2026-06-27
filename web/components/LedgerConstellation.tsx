"use client";

import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { factionColor } from "@/lib/schema";

type NodeInput = { factionKey: string; risk: number | null };

// Isolated, memoized perpetual animation. Deterministic layout (no random)
// so SSR and client hydration match.
export const LedgerConstellation = memo(function LedgerConstellation({
  nodes,
}: {
  nodes: NodeInput[];
}) {
  const reduce = useReducedMotion();

  const seeds = nodes.length > 0 ? nodes : Array.from({ length: 14 }, () => ({ factionKey: "independent", risk: null }));
  const pts = seeds.slice(0, 30).map((n, i) => {
    const golden = 2.399963229; // golden-angle phyllotaxis
    const a = i * golden;
    const rad = 6 + (i / 30) * 42;
    return {
      x: 50 + Math.cos(a) * rad * 0.92,
      y: 50 + Math.sin(a) * rad,
      r: n.risk !== null ? 0.8 + n.risk / 70 : 1.1,
      color: factionColor(n.factionKey),
      delay: (i % 8) * 0.28,
    };
  });

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <g stroke="rgba(255,255,255,0.06)" strokeWidth="0.18">
        {pts.map((p, i) =>
          i > 0 ? (
            <line key={`l${i}`} x1={pts[i - 1].x} y1={pts[i - 1].y} x2={p.x} y2={p.y} />
          ) : null,
        )}
      </g>

      {!reduce && (
        <motion.line
          x1="2" x2="98" y1="6" y2="6"
          stroke="var(--accent)" strokeWidth="0.4"
          initial={{ y: 0, opacity: 0.0 }}
          animate={{ y: [0, 88, 0], opacity: [0, 0.55, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {pts.map((p, i) => (
        <motion.circle
          key={`c${i}`}
          cx={p.x}
          cy={p.y}
          r={p.r}
          fill={p.color}
          initial={{ opacity: 0.28 }}
          animate={reduce ? undefined : { opacity: [0.28, 0.95, 0.28] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: p.delay }}
        />
      ))}
    </svg>
  );
});

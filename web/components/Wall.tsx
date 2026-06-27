"use client";

import Link from "next/link";
import {
  motion,
  useMotionValue,
  useMotionTemplate,
} from "framer-motion";
import { containerStagger, itemRise } from "./motion/Reveal";
import { FactionIcon } from "./icons";
import { label, factionColor, riskColor } from "@/lib/schema";
import type { Take } from "@/lib/takes";

const AXES: (keyof Take)[] = ["form", "architecture", "substance", "purpose", "control"];

function Card({ take }: { take: Take }) {
  const color = factionColor(take.faction.key);
  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${mx}px ${my}px, ${color}1f, transparent 72%)`;

  return (
    <motion.div
      variants={itemRise}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onMouseLeave={() => {
        mx.set(-200);
        my.set(-200);
      }}
      className="group relative overflow-hidden rounded-xl border border-line bg-background/55 p-5 backdrop-blur-sm transition-colors hover:border-foreground/25"
    >
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />
      <span className="absolute left-0 top-0 h-full w-[2px]" style={{ background: color }} />
      <Link href={`/takes/${take.slug}`} className="absolute inset-0 z-10">
        <span className="sr-only">{take.title}</span>
      </Link>

      <div className="relative flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted">@{take.author}</span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
          style={{ borderColor: `${color}55`, color }}
        >
          <FactionIcon faction={take.faction.key} size={11} weight="fill" />
          {take.faction.name}
        </span>
      </div>

      <h3 className="relative mt-2.5 text-lg font-semibold leading-snug tracking-tight">
        {take.title}
      </h3>
      <p className="relative mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
        {take.sections.myTake}
      </p>

      <div className="relative mt-4 flex items-center justify-between gap-3">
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
        {take.risk_percent !== null && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="h-1 w-12 overflow-hidden rounded-full bg-line/60">
              <span
                className="block h-full rounded-full"
                style={{ width: `${take.risk_percent}%`, background: riskColor(take.risk_percent) }}
              />
            </span>
            <span
              className="font-mono text-[11px] tabular-nums"
              style={{ color: riskColor(take.risk_percent) }}
            >
              {take.risk_percent}%
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function Wall({ takes }: { takes: Take[] }) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className="mt-6 grid gap-4 sm:grid-cols-2"
    >
      {takes.map((t) => (
        <Card key={t.slug} take={t} />
      ))}
    </motion.div>
  );
}

"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "@phosphor-icons/react";
import { AxisIcon, FactionIcon } from "./icons";
import { renderInline } from "./inline";
import { label, AXIS_QUESTION, factionColor, riskColor } from "@/lib/schema";
import type { Take } from "@/lib/takes";

const AXES: (keyof Take)[] = [
  "form", "architecture", "substance", "purpose", "control", "timeline",
];
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function TakeView({ take }: { take: Take }) {
  const reduce = useReducedMotion();
  const color = factionColor(take.faction.key);

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: reduce ? undefined : { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: EASE, delay },
  });

  return (
    <div className="glass mx-auto my-16 max-w-3xl rounded-2xl px-6 py-10 md:px-10">
      <Link
        href="/"
        className="group inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="transition-transform group-hover:-translate-x-0.5" />
        The Ledger
      </Link>

      <motion.div {...rise(0.04)} className="mt-8 flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted">
          @{take.author}
          {take.created ? ` · ${take.created}` : ""}
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
          style={{ borderColor: `${color}55`, color }}
        >
          <FactionIcon faction={take.faction.key} size={12} weight="fill" />
          {take.faction.name}
        </span>
      </motion.div>

      <motion.h1
        {...rise(0.1)}
        className="font-display mt-3 text-4xl leading-[1.1] tracking-tight md:text-5xl"
      >
        {take.title}
      </motion.h1>

      <motion.dl
        {...rise(0.16)}
        className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3"
      >
        {AXES.map((a) => (
          <div key={a as string} className="bg-background p-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
              <AxisIcon axis={a as string} size={13} className="text-accent" />
              {AXIS_QUESTION[a as string]}
            </dt>
            <dd className="mt-1.5 text-sm">{label(a as string, take[a] as string | undefined)}</dd>
          </div>
        ))}
        <div className="bg-background p-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
            P(catastrophe)
          </dt>
          <dd
            className="mt-1.5 font-mono text-sm tabular-nums"
            style={{ color: riskColor(take.risk_percent) }}
          >
            {take.risk_percent !== null ? `${take.risk_percent}%` : "—"}
          </dd>
        </div>
      </motion.dl>

      <motion.div {...rise(0.22)}>
        <Section title="My take" body={take.sections.myTake} />
      </motion.div>
      <motion.div {...rise(0.28)}>
        <Section title="Why" body={take.sections.why} />
      </motion.div>
      <motion.div {...rise(0.34)}>
        <Section title="What would change my mind" body={take.sections.falsifier} accentColor={color} />
      </motion.div>

      {take.source && (
        <motion.div {...rise(0.38)} className="mt-8">
          <a href={take.source} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-muted transition-colors hover:text-foreground">
            Summarized from public statements · source ↗
          </a>
        </motion.div>
      )}

      {take.tags.length > 0 && (
        <motion.div {...rise(0.4)} className="mt-10 flex flex-wrap gap-2">
          {take.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-line px-2 py-0.5 font-mono text-[10px] text-muted"
            >
              #{tag}
            </span>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function Section({
  title,
  body,
  accentColor,
}: {
  title: string;
  body: string;
  accentColor?: string;
}) {
  if (!body) return null;
  return (
    <section className="mt-10">
      <h2
        className="font-mono text-xs uppercase tracking-[0.2em]"
        style={accentColor ? { color: accentColor } : { color: "var(--muted)" }}
      >
        {title}
      </h2>
      <div
        className="mt-3 leading-relaxed"
        style={accentColor ? { borderLeft: `2px solid ${accentColor}`, paddingLeft: "1rem" } : undefined}
      >
        {body.split(/\n\s*\n/).map((p, i) => (
          <p key={i} className="mb-3 text-[15px]">
            {renderInline(p.replace(/\n/g, " "))}
          </p>
        ))}
      </div>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowUpRight, Shuffle } from "@phosphor-icons/react";
import type { Star } from "@/lib/belief-space";
import { label, AXIS_QUESTION, riskColor } from "@/lib/schema";
import { AxisIcon } from "./icons";
import { renderInline } from "./inline";

const BeliefMap3D = dynamic(
  () => import("./three/BeliefMap3D").then((m) => m.BeliefMap3D),
  { ssr: false },
);

const AXES = ["form", "architecture", "substance", "purpose", "control", "timeline"] as const;
const SHADOW = "[text-shadow:0_1px_10px_rgba(0,0,0,0.85)]";

export function LedgerExperience({
  stars,
  total,
  medRisk,
  factions,
}: {
  stars: Star[];
  total: number;
  medRisk: number | null;
  factions: number;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const legend = useMemo(() => {
    const seen = new Map<string, { name: string; color: string }>();
    for (const s of stars) if (!seen.has(s.factionKey)) seen.set(s.factionKey, { name: s.factionName, color: s.color });
    return [...seen.values()];
  }, [stars]);

  const star = stars.find((s) => s.slug === selected) ?? null;
  const show3D = ready && !reduced;

  return (
    <section className="relative h-[100dvh] w-full overflow-hidden">
      {show3D ? (
        <div className="absolute inset-0">
          <BeliefMap3D stars={stars} selectedSlug={selected} onSelect={setSelected} />
        </div>
      ) : (
        <FallbackList stars={stars} />
      )}

      {/* title — top-left */}
      <div className={`pointer-events-none absolute left-6 top-24 max-w-md ${SHADOW}`}>
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-muted">
          <span className="relative inline-flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-accent motion-safe:animate-[ping-soft_2s_ease-out_infinite]" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          observing · 2026
        </p>
        <h1 className="font-display mt-3 text-5xl leading-[1.05] tracking-tight md:text-6xl">
          The Ledger
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
          An observatory of what humanity believes AGI should be. Each star is a belief —
          attributed, timestamped, on the record before it arrives.
        </p>
      </div>

      {/* readout + legend — bottom-left */}
      <div className={`pointer-events-none absolute bottom-6 left-6 ${SHADOW}`}>
        <div className="flex gap-6 border-l border-accent/40 pl-3 font-mono text-xs">
          <Readout value={total} label="beliefs" />
          <Readout value={medRisk !== null ? `${medRisk}%` : "—"} label="median P(doom)" />
          <Readout value={factions} label="factions" />
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {legend.map((f) => (
            <li key={f.name} className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: f.color }} />
              {f.name}
            </li>
          ))}
        </ul>
      </div>

      {/* controls — bottom-right */}
      <div className="absolute bottom-6 right-6 flex flex-col items-end gap-3">
        {show3D && (
          <button
            onClick={() => setSelected(stars[Math.floor(Math.random() * stars.length)]?.slug ?? null)}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-line bg-background/60 px-3 py-1.5 font-mono text-xs text-muted backdrop-blur-sm transition-colors hover:border-accent/60 hover:text-accent"
          >
            <Shuffle weight="bold" />
            fly to a belief
          </button>
        )}
        <p className={`hidden font-mono text-[10px] uppercase tracking-wider text-muted/70 sm:block ${SHADOW}`}>
          {show3D ? "drag · scroll · click a star" : "select a belief to read"}
        </p>
      </div>

      {/* reading panel */}
      <AnimatePresence>
        {star && (
          <motion.aside
            key={star.slug}
            initial={{ x: "100%", opacity: 0.4 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 30 }}
            className="absolute right-0 top-0 z-30 h-full w-full max-w-md overflow-y-auto border-l border-line bg-background/85 p-6 backdrop-blur-xl md:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-muted">@{star.author}{star.created ? ` · ${star.created}` : ""}</span>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="rounded-full border border-line p-1.5 text-muted transition-colors hover:border-accent/60 hover:text-accent"
              >
                <X />
              </button>
            </div>

            <span
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
              style={{ borderColor: `${star.color}55`, color: star.color }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: star.color }} />
              {star.factionName}
            </span>

            <h2 className="font-display mt-3 text-3xl leading-tight tracking-tight">{star.title}</h2>

            <dl className="mt-6 divide-y divide-line border-y border-line">
              {AXES.map((a) => (
                <div key={a} className="flex items-center justify-between gap-4 py-2">
                  <dt className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                    <AxisIcon axis={a} size={13} className="text-accent" />
                    {AXIS_QUESTION[a]}
                  </dt>
                  <dd className="text-sm">{label(a, star[a])}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-2">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">P(catastrophe)</dt>
                <dd className="font-mono text-sm tabular-nums" style={{ color: riskColor(star.risk) }}>
                  {star.risk !== null ? `${star.risk}%` : "—"}
                </dd>
              </div>
            </dl>

            <Readable title="My take" body={star.sections.myTake} />
            <Readable title="Why" body={star.sections.why} />
            <Readable title="What would change my mind" body={star.sections.falsifier} accent={star.color} />

            <Link
              href={`/takes/${star.slug}`}
              className="mt-8 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
            >
              Open the full record <ArrowUpRight weight="bold" />
            </Link>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* crawlable + screen-reader content */}
      <ul className="sr-only">
        {stars.map((s) => (
          <li key={s.slug}>
            <a href={`/takes/${s.slug}`}>
              {s.title} — by {s.author} ({s.factionName})
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Readout({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div>
      <div className="text-lg font-semibold tabular-nums text-foreground">{value}</div>
      <div className="mt-0.5 uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

function Readable({ title, body, accent }: { title: string; body: string; accent?: string }) {
  if (!body) return null;
  return (
    <section className="mt-7">
      <h3
        className="font-mono text-[10px] uppercase tracking-[0.2em]"
        style={{ color: accent ?? "var(--muted)" }}
      >
        {title}
      </h3>
      <div className="mt-2 leading-relaxed" style={accent ? { borderLeft: `2px solid ${accent}`, paddingLeft: "0.75rem" } : undefined}>
        {body.split(/\n\s*\n/).map((p, i) => (
          <p key={i} className="mb-2.5 text-sm">
            {renderInline(p.replace(/\n/g, " "))}
          </p>
        ))}
      </div>
    </section>
  );
}

function FallbackList({ stars }: { stars: Star[] }) {
  return (
    <div className="absolute inset-0 overflow-y-auto pt-40">
      <ul className="mx-auto max-w-2xl divide-y divide-line border-y border-line px-6">
        {stars.map((s) => (
          <li key={s.slug}>
            <Link href={`/takes/${s.slug}`} className="flex items-center justify-between gap-4 py-4 transition-colors hover:text-accent">
              <span>
                <span className="font-mono text-xs text-muted">@{s.author}</span>
                <span className="mt-0.5 block">{s.title}</span>
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

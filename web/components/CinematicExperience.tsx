"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useProgress } from "@react-three/drei";
import { X, ArrowUpRight, SpeakerHigh, SpeakerSlash, ArrowDown, CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { Star } from "@/lib/belief-space";
import { label, AXIS_QUESTION, riskColor } from "@/lib/schema";
import { scroll, scrollControl } from "@/lib/scroll";
import { AxisIcon } from "./icons";
import { renderInline } from "./inline";
import { getSound } from "@/lib/sound";

const ExperienceCanvas = dynamic(
  () => import("./three/ExperienceCanvas").then((m) => m.ExperienceCanvas),
  { ssr: false },
);

const REPO = "https://github.com/NAME0x0/AGI-Ledger";
const AXES = ["form", "architecture", "substance", "purpose", "control", "timeline"] as const;
const SHADOW = "[text-shadow:0_2px_18px_rgba(0,0,0,0.9)]";

function smoothstep(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
function bandVal(p: number, i0: number, i1: number, o0: number, o1: number) {
  return Math.min(smoothstep(i0, i1, p), 1 - smoothstep(o0, o1, p));
}
function setOpacity(el: HTMLElement | null, o: number) {
  if (!el) return;
  el.style.opacity = String(o);
  el.style.visibility = o < 0.02 ? "hidden" : "visible";
}

export function CinematicExperience({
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
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [low, setLow] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [sceneActive, setSceneActive] = useState(true);

  const spacerRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const transformRef = useRef<HTMLDivElement>(null);
  const exploreRef = useRef<HTMLDivElement>(null);
  const contributeRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef(1);
  const spacerHRef = useRef(0);
  const pastRef = useRef(false);

  useEffect(() => {
    setLow(window.matchMedia("(max-width: 768px)").matches);
    setReady(true);
  }, []);

  // drive cinematic progress from the spacer scroll + cross-fade the act overlays
  useEffect(() => {
    // measure once + on resize so the animation loop never reads layout (offsetHeight)
    const measure = () => {
      const sp = spacerRef.current;
      if (!sp) return;
      spacerHRef.current = sp.offsetHeight;
      rangeRef.current = Math.max(1, sp.offsetHeight - window.innerHeight);
    };
    measure();
    window.addEventListener("resize", measure);

    let raf = 0;
    const loop = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      scroll.progress = Math.min(1, Math.max(0, y / rangeRef.current));
      const past = y > spacerHRef.current - vh * 0.6;
      scroll.paused = past;
      if (past !== pastRef.current) {
        pastRef.current = past;
        setSceneActive(!past); // stop the GPU loop in the reading coda
      }
      const sm = scroll.smoothed;
      if (past) {
        [heroRef, transformRef, exploreRef, contributeRef].forEach((r) => setOpacity(r.current, 0));
      } else {
        setOpacity(heroRef.current, bandVal(sm, -1, 0.02, 0.14, 0.24));
        setOpacity(transformRef.current, bandVal(sm, 0.24, 0.34, 0.46, 0.56));
        setOpacity(exploreRef.current, bandVal(sm, 0.52, 0.62, 0.9, 0.97));
        setOpacity(contributeRef.current, smoothstep(0.91, 0.98, sm) * (1 - smoothstep(0.995, 1.02, sm)));
      }
      if (canvasWrapRef.current) {
        canvasWrapRef.current.style.opacity = past ? "0" : "1";
        canvasWrapRef.current.style.pointerEvents = past ? "none" : "auto";
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", measure); };
  }, []);

  // focus mode: lock scroll while a take is expanded (fixes camera/bust drift)
  useEffect(() => {
    if (selected) scrollControl.stop();
    else scrollControl.start();
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const star = stars.find((s) => s.slug === selected) ?? null;
  const cluster = useMemo(
    () => (star ? stars.filter((s) => s.factionKey === star.factionKey) : []),
    [star, stars],
  );
  const clusterIdx = cluster.findIndex((s) => s.slug === selected);

  const select = (slug: string) => { setSelected(slug); getSound().tick(660); };
  const selectCluster = (key: string) => {
    const first = stars.find((s) => s.factionKey === key);
    if (first) { setSelected(first.slug); getSound().tick(520); }
  };
  const cycle = (d: number) => {
    if (cluster.length < 2) return;
    const n = (clusterIdx + d + cluster.length) % cluster.length;
    setSelected(cluster[n].slug);
    getSound().tick(660);
  };
  const toggleSound = () => {
    const s = getSound();
    if (soundOn) { s.disable(); setSoundOn(false); }
    else { void s.enable(); setSoundOn(true); }
  };

  const legend = useMemo(() => {
    const seen = new Map<string, { key: string; name: string; color: string }>();
    for (const s of stars) if (!seen.has(s.factionKey)) seen.set(s.factionKey, { key: s.factionKey, name: s.factionName, color: s.color });
    return [...seen.values()];
  }, [stars]);

  if (reduce) return <ReducedFallback stars={stars} total={total} medRisk={medRisk} factions={factions} />;

  return (
    <>
      <Preloader />

      <div ref={canvasWrapRef} className="fixed inset-0 z-0">
        {ready && (
          <ExperienceCanvas stars={stars} selectedSlug={selected} onSelect={select} onSelectCluster={selectCluster} low={low} active={sceneActive} />
        )}
      </div>

      {/* ACT I — arrival */}
      <div ref={heroRef} className="pointer-events-none fixed inset-0 z-10 flex items-end" style={{ opacity: 1 }}>
        <div className={`mx-auto w-full max-w-[1200px] px-6 pb-24 ${SHADOW}`}>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> an observatory of human belief
          </p>
          <h1 className="font-display mt-5 max-w-[16ch] text-5xl leading-[1.02] tracking-tight md:text-7xl">
            What humanity believes <span className="text-accent">AGI</span> should be.
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-muted">
            Sealed before it arrives — every belief attributed, timestamped, immutable. Scroll,
            and watch a mind become a question.
          </p>
          <div className="mt-8 flex items-center gap-2 font-mono text-xs text-muted">
            <ArrowDown className="motion-safe:animate-bounce" /> scroll to begin
          </div>
        </div>
      </div>

      {/* ACT II — transform */}
      <div ref={transformRef} className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center" style={{ opacity: 0 }}>
        <h2 className={`font-display max-w-[18ch] px-6 text-center text-3xl leading-tight tracking-tight md:text-5xl ${SHADOW}`}>
          So we asked the world. Every answer becomes a star.
        </h2>
      </div>

      {/* ACT III — explore */}
      <div ref={exploreRef} className="pointer-events-none fixed inset-0 z-10" style={{ opacity: 0 }}>
        <div className={`mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 pt-16 ${SHADOW}`}>
          <div className="flex gap-5 border-l border-accent/40 pl-3 font-mono text-[11px]">
            <Readout value={total} label="beliefs" />
            <Readout value={medRisk !== null ? `${medRisk}%` : "—"} label="median P(doom)" />
            <Readout value={factions} label="factions" />
          </div>
          <ul className="flex flex-wrap gap-x-2 gap-y-1.5">
            {legend.map((f) => (
              <li key={f.key}>
                <button
                  onClick={() => selectCluster(f.key)}
                  className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-line/70 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted transition-colors hover:border-accent/60 hover:text-foreground"
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: f.color }} />
                  {f.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className={`mx-auto max-w-[1200px] px-6 pt-10 ${SHADOW}`}>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">III · the cosmos of belief</p>
          <p className="mt-2 max-w-sm font-display text-2xl leading-snug md:text-3xl">
            Click a star to read it — or a faction to enter its cluster.
          </p>
        </div>
      </div>

      {/* ACT IV — record */}
      <div ref={contributeRef} className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center" style={{ opacity: 0 }}>
        <div className={`px-6 text-center ${SHADOW}`}>
          <span className="font-display text-2xl italic text-accent">IV</span>
          <h2 className="font-display mx-auto mt-3 max-w-2xl text-4xl leading-tight tracking-tight md:text-6xl">
            Put your belief on the record.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted">
            One take. One falsifier. Then it joins the cosmos — a star among humanity&apos;s.
          </p>
          <a href={REPO} className="pointer-events-auto mt-9 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-[#06281d] transition-[filter] hover:brightness-110 active:scale-[0.98]">
            Add your take →
          </a>
        </div>
      </div>

      {/* scroll length for the cinematic */}
      <div ref={spacerRef} aria-hidden className="h-[520vh]" />

      {/* sound */}
      <button
        onClick={toggleSound}
        aria-label={soundOn ? "Mute sound" : "Enable sound"}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border border-line bg-background/60 px-3 py-1.5 font-mono text-xs text-muted backdrop-blur-sm transition-colors hover:border-accent/60 hover:text-accent"
      >
        {soundOn ? <SpeakerHigh weight="bold" /> : <SpeakerSlash weight="bold" />}
        {soundOn ? "sound on" : "sound"}
      </button>

      {/* reading panel */}
      <AnimatePresence>
        {star && (
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-20 bg-black/40"
          />
        )}
        {star && (
          <motion.aside
            key="panel"
            initial={{ x: "100%", opacity: 0.4 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 30 }}
            className="fixed right-0 top-0 z-30 h-full w-full max-w-md overflow-y-auto border-l border-line bg-background/85 p-6 backdrop-blur-xl md:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-muted">@{star.author}{star.created ? ` · ${star.created}` : ""}</span>
              <button onClick={() => setSelected(null)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent/60 hover:text-accent">
                <X weight="bold" /> Close <span className="text-muted/50">Esc</span>
              </button>
            </div>

            {/* jump between factions (clusters) */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {legend.map((f) => {
                const activeF = f.key === star.factionKey;
                return (
                  <button
                    key={f.key}
                    onClick={() => selectCluster(f.key)}
                    className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider transition-colors ${activeF ? "text-foreground" : "text-muted hover:text-foreground"}`}
                    style={{ borderColor: activeF ? f.color : "var(--line)" }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: f.color }} />
                    {f.name}
                  </button>
                );
              })}
            </div>

            {/* move within the current faction */}
            {cluster.length > 1 && (
              <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-muted">
                <button onClick={() => cycle(-1)} aria-label="Previous in faction" className="rounded border border-line p-1 transition-colors hover:border-accent/60 hover:text-accent"><CaretLeft /></button>
                <span className="tabular-nums">{clusterIdx + 1} / {cluster.length} in {star.factionName}</span>
                <button onClick={() => cycle(1)} aria-label="Next in faction" className="rounded border border-line p-1 transition-colors hover:border-accent/60 hover:text-accent"><CaretRight /></button>
              </div>
            )}

            <h2 className="font-display mt-3 text-3xl leading-tight tracking-tight">{star.title}</h2>

            <dl className="mt-6 divide-y divide-line border-y border-line">
              {AXES.map((a) => (
                <div key={a} className="flex items-center justify-between gap-4 py-2">
                  <dt className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                    <AxisIcon axis={a} size={13} className="text-accent" />{AXIS_QUESTION[a]}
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

            <Link href={`/takes/${star.slug}`} className="mt-8 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline">
              Open the full record <ArrowUpRight weight="bold" />
            </Link>
            {star.source && (
              <a href={star.source} target="_blank" rel="noopener noreferrer" className="mt-3 block font-mono text-[11px] text-muted transition-colors hover:text-foreground">
                Summarized from public statements · source ↗
              </a>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      <ul className="sr-only">
        {stars.map((s) => (
          <li key={s.slug}><a href={`/takes/${s.slug}`}>{s.title} — by {s.author} ({s.factionName})</a></li>
        ))}
      </ul>
    </>
  );
}

function Preloader() {
  const { progress } = useProgress();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (progress >= 100) { const t = setTimeout(() => setDone(true), 700); return () => clearTimeout(t); }
  }, [progress]);
  useEffect(() => { const s = setTimeout(() => setDone(true), 9000); return () => clearTimeout(s); }, []);
  return (
    <AnimatePresence>
      {!done && (
        <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted"><span className="text-accent">AGI</span>·LEDGER</p>
          <div className="mt-5 h-px w-56 overflow-hidden bg-line">
            <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${Math.min(progress, 100)}%` }} />
          </div>
          <p className="mt-4 font-mono text-[11px] tabular-nums text-muted">calibrating the instrument · {Math.round(Math.min(progress, 100))}%</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Readout({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div>
      <div className="text-base font-semibold tabular-nums text-foreground">{value}</div>
      <div className="mt-0.5 uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

function Readable({ title, body, accent }: { title: string; body: string; accent?: string }) {
  if (!body) return null;
  return (
    <section className="mt-7">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: accent ?? "var(--muted)" }}>{title}</h3>
      <div className="mt-2 leading-relaxed" style={accent ? { borderLeft: `2px solid ${accent}`, paddingLeft: "0.75rem" } : undefined}>
        {body.split(/\n\s*\n/).map((p, i) => (<p key={i} className="mb-2.5 text-sm">{renderInline(p.replace(/\n/g, " "))}</p>))}
      </div>
    </section>
  );
}

function ReducedFallback({ stars, total, medRisk, factions }: { stars: Star[]; total: number; medRisk: number | null; factions: number }) {
  return (
    <section className="mx-auto max-w-3xl px-6 pt-40">
      <h1 className="font-display text-5xl leading-tight tracking-tight">
        What humanity believes <span className="text-accent">AGI</span> should be.
      </h1>
      <p className="mt-5 text-muted">{total} beliefs · median P(doom) {medRisk !== null ? `${medRisk}%` : "—"} · {factions} factions.</p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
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
    </section>
  );
}

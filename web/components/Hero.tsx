"use client";

import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  type Variants,
} from "framer-motion";
import { ArrowRight, GitPullRequest, ArrowDown } from "@phosphor-icons/react";

const REPO = "https://github.com/NAME0x0/AGI-Ledger";
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const lineContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const lineRise: Variants = {
  hidden: { opacity: 0, y: "0.4em" },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 130, damping: 20 } },
};

function MagneticCTA({ href, children }: { href: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });

  return (
    <motion.a
      href={href}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.3);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className="group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-[#06281d] transition-[filter] hover:brightness-110 active:scale-[0.98]"
    >
      {children}
      <ArrowRight weight="bold" className="transition-transform group-hover:translate-x-0.5" />
    </motion.a>
  );
}

const LINES = ["What humanity", "believes AGI", "should be."];

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative flex min-h-[94dvh] items-center">
      <div className="mx-auto w-full max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-muted"
          >
            <span className="relative inline-flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent motion-safe:animate-[ping-soft_2s_ease-out_infinite]" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            A permanent record · version-controlled
          </motion.p>

          <motion.h1
            variants={lineContainer}
            initial={reduce ? false : "hidden"}
            animate={reduce ? undefined : "show"}
            className="font-display mt-6 text-5xl leading-[1.02] tracking-tight md:text-7xl"
          >
            {LINES.map((line, i) => (
              <span key={i} className="block overflow-hidden">
                <motion.span variants={lineRise} className="block">
                  {line === "believes AGI" ? (
                    <>
                      believes <span className="text-accent">AGI</span>
                    </>
                  ) : (
                    line
                  )}
                </motion.span>
              </span>
            ))}
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.6 }}
            className="mt-7 max-w-xl leading-relaxed text-muted"
          >
            Sealed before it arrives. Every take is timestamped, attributed, and immutable in
            git history — no silent edits, no deletes. When AGI arrives, we revisit the Ledger
            and ask the only question that matters: who called it?
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.72 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <MagneticCTA href={REPO}>
              <GitPullRequest weight="bold" />
              Add your take
            </MagneticCTA>
            <a
              href="#wall"
              className="rounded-full border border-line px-5 py-2.5 font-mono text-sm text-muted transition-colors hover:border-accent/50 hover:text-foreground"
            >
              Read the takes
            </a>
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={reduce ? undefined : { opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2"
      >
        <ArrowDown className="text-muted motion-safe:animate-bounce" />
      </motion.div>
    </section>
  );
}

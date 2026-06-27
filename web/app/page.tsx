import { getAllTakes, distribution, type DistAxis } from "@/lib/takes";
import { computeStars } from "@/lib/belief-space";
import { AXIS_QUESTION, label } from "@/lib/schema";
import { CinematicExperience } from "@/components/CinematicExperience";
import { BeliefMap } from "@/components/BeliefMap";
import { AxisIcon } from "@/components/icons";
import { Reveal } from "@/components/motion/Reveal";

const REPO = "https://github.com/NAME0x0/AGI-Ledger";
const AXES: DistAxis[] = ["form", "architecture", "substance", "purpose", "control", "timeline"];

const AXIS_GLOSS: Record<string, string> = {
  form: "Its shape — oracle, embodied, swarm, or tool.",
  architecture: "How it's built — scale, world-models, or agents.",
  substance: "What it runs on — silicon through bio-hybrid.",
  purpose: "What it's for — helper, peer, successor, or never.",
  control: "Who holds the keys — open, locked, or halted.",
  timeline: "When it arrives — this decade, or never.",
};

function median(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export default function Home() {
  const takes = getAllTakes();
  const stars = computeStars(takes);
  const total = takes.length;
  const risks = takes.map((t) => t.risk_percent).filter((n): n is number => n !== null);
  const medRisk = median(risks);
  const factions = new Set(takes.map((t) => t.faction.name)).size;

  const axes = AXES.map((a) => ({
    axis: a as string,
    question: AXIS_QUESTION[a],
    rows: Object.entries(distribution(takes, a))
      .map(([key, n]) => ({ key, label: label(a, key), n }))
      .sort((x, y) => y.n - x.n),
  }));

  return (
    <main className="relative">
      <CinematicExperience stars={stars} total={total} medRisk={medRisk} factions={factions} />

      {/* reference — opaque reading surface over the settled cosmos */}
      <div className="relative z-10 border-t border-line bg-background">
        <div className="mx-auto max-w-[1100px] px-6 pb-28">
          <section className="pt-24 md:pt-32">
            <Reveal>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">The six questions</p>
              <p className="font-display mt-6 max-w-2xl text-2xl leading-snug text-foreground/90 md:text-3xl">
                Every belief on the Ledger answers the same six questions about the mind we are
                about to build.
              </p>
            </Reveal>
            <dl className="mt-10 divide-y divide-line border-y border-line">
              {AXES.map((a, i) => (
                <Reveal key={a} delay={i * 0.04}>
                  <div className="flex items-start gap-5 py-5">
                    <AxisIcon axis={a} size={20} className="mt-0.5 shrink-0 text-accent" />
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                      <dt className="w-40 shrink-0 font-medium">{AXIS_QUESTION[a]}</dt>
                      <dd className="text-sm text-muted">{AXIS_GLOSS[a]}</dd>
                    </div>
                  </div>
                </Reveal>
              ))}
            </dl>
          </section>

          <section className="pt-24 md:pt-32">
            <Reveal>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">The aggregate</p>
              <p className="mt-3 text-sm text-muted">How the cloud leans, summed across every belief.</p>
            </Reveal>
            <BeliefMap axes={axes} total={total} />
          </section>
        </div>

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[1100px] flex-col gap-2 px-6 py-10 font-mono text-xs text-muted sm:flex-row sm:justify-between">
            <span>
              <span className="text-accent">AGI</span>·LEDGER — on the record, before it arrives.
            </span>
            <a href={REPO} className="transition-colors hover:text-foreground">
              github.com/NAME0x0/AGI-Ledger
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}

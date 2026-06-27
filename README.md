# AGI-Ledger

**What humanity believed about AGI — sealed in version control, before it arrived.**

A permanent, public, version-controlled record of what people think Artificial General
Intelligence *should be*. Every take is timestamped, attributed, and immutable in git
history. No silent edits. No deletes. Receipts forever.

This is a social experiment: when AGI actually arrives, we revisit the Ledger and ask
the only question that matters — **who called it?**

---

## What this is (and isn't)

- **It is** a structured dataset of human belief about AGI, plus the reasoning behind it.
- **It is** longitudinal — contributors are invited to revise their take over time, and
  git keeps every version. We can watch minds change as AGI gets closer.
- **It is not** a forum, a chatroom, or a place for hot takes with no spine.

The corpus is the raw material. The real product is the **synthesis** built on top of it:
the map of what humanity believes, and how it shifts.

---

## Every take answers the same questions

Five axes (the spine), plus two numbers. Pick one option per axis — each is explained in
plain English inside [`takes/_TEMPLATE.md`](takes/_TEMPLATE.md). No jargon required.

| Axis | The question |
|------|--------------|
| **Form** | What should AGI *look like*? (oracle, embodied, swarm, ambient, tool) |
| **Architecture** | How should it be *built*? (bigger models, world-model, logic+nets, agents, brain-copy) |
| **Substance** | What should it be *made of*? (silicon, brain-like chips, quantum, bio-hybrid) |
| **Purpose** | What is it *for*? (tool, helper, peer, governor, successor, don't-build) |
| **Control** | Who *controls* it? (open-to-all, locked-down, decentralized, should-be-halted) |
| **Timeline** | *When* does AGI arrive? |
| **Risk %** | Chance it ends *very badly* for humanity (0–100) |

Don't know a term? See [`GLOSSARY.md`](GLOSSARY.md). Everything is in everyday language.

Timeline also accepts `unknown`, `risk %` is optional, and sourced entries carry a
`source:` link. The full machine-readable contract is in [`SCHEMA.md`](SCHEMA.md).

---

## The one rule that keeps slop out

> **Every take must answer: "What would change my mind?"** — one specific, realistic thing.

A position you can't imagine being wrong about isn't a belief, it's a bumper sticker.
No falsifier, no merge. This single rule does more for quality than any moderation could.

---

## How to add your take

1. Read [`CONTRIBUTING.md`](CONTRIBUTING.md).
2. Copy [`takes/_TEMPLATE.md`](takes/_TEMPLATE.md) to `takes/<your-github-username>--<slug>.md`.
3. Fill it in, open a pull request. A human reviews and merges.

See [`takes/_EXAMPLE--oracle-not-agents.md`](takes/_EXAMPLE--oracle-not-agents.md) for a
complete, real example.

A web form (no git, no YAML) is coming so anyone who understands the *topic* can
contribute without touching a file.

---

## Voting & the graveyard *(coming)*

Once a take is merged, the community weighs in with reactions (👍 / 👎). A build step
tallies them with deliberate rules — conviction (votes need a reason), decay (stale
uncontested takes fade), and quorum removal. Removed takes are never deleted; they move
to a public **graveyard**. In git, nothing truly dies — and that's the point.

---

## Why the PR barrier stays

Contributing takes a GitHub account and a pull request. That's on purpose. It isn't a
wall to keep people out — it's the cost of putting your name on the permanent record.
If you're here, you're on the record. That's the badge.

---

## The observatory (website)

The Ledger renders as an interactive 3D **observatory of human belief**, built in `web/`.
Each take becomes a star positioned in "belief-space"; like-minded takes form visible
faction clusters. The scroll is a short film — a sculpted bust dissolves into the cosmos
of beliefs — then you explore: click a star to read it, jump between clusters, follow a
faction. Sourced takes link back to where the view was documented.

**Stack:** Next.js (App Router) · React Three Fiber + drei + Three.js · Tailwind CSS v4 ·
Lenis · Framer Motion. Tuned for 60fps: no postprocessing, adaptive DPR, a GPU-particle
morph, cached layout reads, and a render loop that pauses outside the cinematic section.

```bash
cd web
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

Deploy on Vercel with **Root Directory = `web/`** — content in `takes/` is read at build time.

---

## Seed data & sources

The Ledger is seeded with ~20 positions from well-known figures in AI — Hinton, LeCun,
Bengio, Hassabis, Amodei, Altman, Yudkowsky, Kurzweil, and others. These are **faithful
summaries of publicly documented views, not verbatim quotes** — each carries a `source:`
link in its frontmatter and on the site. Axes a person hasn't addressed use neutral values
(`other` / `doesnt-matter` / `unknown`); `risk_percent` is filled only where they have
stated a number.

---

## Credits

- 3D head model: the *Lee Perry-Smith* head scan by
  [Infinite Realities](https://ir-ltd.net/), licensed **CC-BY**. Given a marble treatment
  in-engine. See [`web/public/models/ATTRIBUTION.md`](web/public/models/ATTRIBUTION.md).

---

*The Ledger is open. Make your claim.*

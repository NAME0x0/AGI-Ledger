// Maps each take to a position in 3D "belief-space" so factions form visible
// clusters and the cloud's shape *is* the belief map. Pure + deterministic
// (seeded by slug) so layout is stable across renders. No Node-only imports.
import { factionColor } from "./schema";
import type { Take } from "./takes";

export const FACTION_CENTROID: Record<string, [number, number, number]> = {
  accelerationist: [6, 1.5, -2],
  halt: [-6, -1, -2],
  "tool-only": [4, -1.5, 5],
  "cautious-oracle": [-4, 1.5, 4],
  independent: [0, 0, -6],
};

export type Star = {
  slug: string;
  title: string;
  author: string;
  created?: string;
  source?: string;
  factionKey: string;
  factionName: string;
  form?: string;
  architecture?: string;
  substance?: string;
  purpose?: string;
  control?: string;
  timeline?: string;
  risk: number | null;
  tags: string[];
  sections: { myTake: string; why: string; falsifier: string };
  pos: [number, number, number];
  color: string;
  scale: number;
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = Math.imul(s, 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function computeStars(takes: Take[]): Star[] {
  return takes.map((t) => {
    const centroid = FACTION_CENTROID[t.faction.key] ?? [0, 0, 0];
    const next = rng(hash(t.slug));
    const jx = (next() * 2 - 1) * 1.8;
    const jy = (next() * 2 - 1) * 1.1;
    const jz = (next() * 2 - 1) * 1.8;
    // higher P(doom) drifts a star upward — fear rises.
    const doom = t.risk_percent !== null ? (t.risk_percent - 50) / 22 : 0;

    return {
      slug: t.slug,
      title: t.title,
      author: t.author,
      created: t.created,
      source: t.source,
      factionKey: t.faction.key,
      factionName: t.faction.name,
      form: t.form,
      architecture: t.architecture,
      substance: t.substance,
      purpose: t.purpose,
      control: t.control,
      timeline: t.timeline,
      risk: t.risk_percent,
      tags: t.tags,
      sections: t.sections,
      pos: [centroid[0] + jx, centroid[1] + jy + doom, centroid[2] + jz],
      color: factionColor(t.faction.key),
      scale: 1 + (t.risk_percent ?? 0) / 240,
    };
  });
}

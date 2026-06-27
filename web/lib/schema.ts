// Canonical labels, faction logic, and the color system. Mirrors ../../SCHEMA.md.
// No Node-only imports here — safe to use from Client Components.

export const ENUM_LABELS: Record<string, Record<string, string>> = {
  form: {
    oracle: "Oracle", embodied: "Embodied", swarm: "Swarm",
    ambient: "Ambient", tool: "Tool", other: "Other",
  },
  architecture: {
    "bigger-models": "Bigger models", "world-model": "World-model",
    "logic-plus-nets": "Logic + nets", "team-of-agents": "Team of agents",
    "brain-copy": "Brain-copy", "not-sure": "Not sure", other: "Other",
  },
  substance: {
    silicon: "Silicon", "brain-like-chips": "Brain-like chips", quantum: "Quantum",
    "bio-hybrid": "Bio-hybrid", "doesnt-matter": "Doesn't matter", other: "Other",
  },
  purpose: {
    tool: "Tool", helper: "Helper", peer: "Peer", governor: "Governor",
    successor: "Successor", "dont-build": "Don't build", other: "Other",
  },
  control: {
    "open-to-all": "Open to all", "locked-down": "Locked down",
    decentralized: "Decentralized", "should-be-halted": "Should be halted", other: "Other",
  },
  timeline: {
    "before-2030": "Before 2030", "2030s": "2030s", "2040s-50s": "2040s–50s",
    "after-2060": "After 2060", never: "Never", unknown: "Unstated",
  },
};

export const AXIS_QUESTION: Record<string, string> = {
  form: "What form?",
  architecture: "How built?",
  substance: "Made of?",
  purpose: "What for?",
  control: "Who controls?",
  timeline: "When?",
};

export function label(axis: string, value?: string): string {
  if (!value) return "—";
  return ENUM_LABELS[axis]?.[value] ?? value;
}

export type Faction = { key: string; name: string };

export function deriveFaction(t: {
  purpose?: string; control?: string; form?: string;
}): Faction {
  if (t.purpose === "dont-build" || t.control === "should-be-halted")
    return { key: "halt", name: "Halt" };
  if (t.purpose === "successor" || t.control === "open-to-all")
    return { key: "accelerationist", name: "Accelerationist" };
  if (t.purpose === "tool" || t.form === "tool")
    return { key: "tool-only", name: "Tool-only" };
  if (t.form === "oracle")
    return { key: "cautious-oracle", name: "Cautious Oracle" };
  return { key: "independent", name: "Independent" };
}

// Functional, desaturated categorical palette (no purple, no gold).
export const FACTION_COLOR: Record<string, string> = {
  accelerationist: "#34d39a", // emerald (the accent — the "go" camp)
  halt: "#f4708a",            // deep rose
  "tool-only": "#56a8e6",     // azure
  "cautious-oracle": "#3bb6a6", // teal
  independent: "#9aa0aa",     // zinc
};

export function factionColor(key?: string): string {
  return (key && FACTION_COLOR[key]) || "#9aa0aa";
}

// Sequential risk scale: low = emerald, mid = orange, high = rose.
export function riskColor(n: number | null): string {
  if (n === null) return "var(--muted)";
  if (n < 34) return "#34d39a";
  if (n <= 66) return "#f0a13f";
  return "#f4708a";
}

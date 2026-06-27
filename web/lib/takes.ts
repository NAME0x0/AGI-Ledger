// Reads and parses take files from the repo-root `takes/` directory at build time.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { deriveFaction, type Faction } from "./schema";

// At build/dev, cwd is the `web/` app dir; takes live one level up.
const TAKES_DIR = join(process.cwd(), "..", "takes");

export type DistAxis =
  | "form" | "architecture" | "substance" | "purpose" | "control" | "timeline";

export type Take = {
  slug: string;
  title: string;
  author: string;
  created?: string;
  source?: string;
  form?: string;
  architecture?: string;
  substance?: string;
  purpose?: string;
  control?: string;
  timeline?: string;
  risk_percent: number | null;
  tags: string[];
  faction: Faction;
  sections: { myTake: string; why: string; falsifier: string };
};

function parseFrontmatter(src: string): { fm: Record<string, string>; body: string } | null {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const fm: Record<string, string> = {};
  for (const raw of m[1].split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const km = line.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
    if (!km) continue;
    let v = km[2];
    const ci = v.indexOf(" #"); // strip inline comments
    if (ci !== -1) v = v.slice(0, ci);
    fm[km[1]] = v.trim().replace(/^["']|["']$/g, "");
  }
  return { fm, body: m[2] };
}

// Headings are fixed, regex-safe constants — no escaping needed.
function section(body: string, heading: string): string {
  const re = new RegExp(`^##\\s+${heading}\\s*$`, "mi");
  const m = re.exec(body);
  if (!m) return "";
  const rest = body.slice(m.index + m[0].length);
  const next = rest.search(/^##\s/m);
  return (next === -1 ? rest : rest.slice(0, next)).trim();
}

function parseTags(raw?: string): string[] {
  if (!raw) return [];
  const bracket = raw.match(/^\[(.*)\]$/);
  const inner = bracket ? bracket[1] : raw;
  return inner
    .split(",")
    .map((s) => s.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

export function getAllTakes(): Take[] {
  const files = readdirSync(TAKES_DIR).filter(
    (f) => f.endsWith(".md") && !f.startsWith("_"),
  );

  const takes = files.map<Take>((f) => {
    const parsed = parseFrontmatter(readFileSync(join(TAKES_DIR, f), "utf8"));
    const fm = parsed?.fm ?? {};
    const body = parsed?.body ?? "";
    const riskRaw = fm.risk_percent;
    const risk =
      riskRaw !== undefined && riskRaw !== "" && Number.isFinite(Number(riskRaw))
        ? Number(riskRaw)
        : null;

    return {
      slug: f.replace(/\.md$/, ""),
      title: fm.title || f,
      author: fm.author || "anonymous",
      created: fm.created,
      source: fm.source,
      form: fm.form,
      architecture: fm.architecture,
      substance: fm.substance,
      purpose: fm.purpose,
      control: fm.control,
      timeline: fm.timeline,
      risk_percent: risk,
      tags: parseTags(fm.tags),
      faction: deriveFaction({ purpose: fm.purpose, control: fm.control, form: fm.form }),
      sections: {
        myTake: section(body, "My take"),
        why: section(body, "Why"),
        falsifier: section(body, "What would change my mind"),
      },
    };
  });

  return takes.sort((a, b) => a.title.localeCompare(b.title));
}

export function getTake(slug: string): Take | undefined {
  return getAllTakes().find((t) => t.slug === slug);
}

export function distribution(takes: Take[], axis: DistAxis): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const t of takes) {
    const v = t[axis];
    if (!v) continue;
    counts[v] = (counts[v] ?? 0) + 1;
  }
  return counts;
}

# Take Schema

The canonical contract for a take. The template, the glossary, the validator, the website,
and the (future) web form all derive from this file. Change it here first.

A take is one Markdown file in `takes/` with YAML frontmatter + a Markdown body.

---

## Filename

```
takes/<github-username>--<slug>.md
```

- `<slug>` is lowercase, hyphen-separated, a few words.
- Files beginning with `_` (e.g. `_TEMPLATE.md`) are ignored by tooling.

---

## Frontmatter fields

### You fill these

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | yes | one punchy sentence |
| `author` | string | yes | your GitHub username |
| `form` | enum | yes | see below |
| `architecture` | enum | yes | |
| `substance` | enum | yes | |
| `purpose` | enum | yes | |
| `control` | enum | yes | |
| `timeline` | enum | yes | |
| `risk_percent` | integer 0–100 | no | your P(catastrophe); omit to skip |
| `tags` | list | no | freeform |
| `source` | url | no | link documenting a summarized / sourced position |

### Stamped automatically (don't add by hand)

| Field | Notes |
|-------|-------|
| `id` | stable identifier, set at merge |
| `created` | date, set at merge |
| `version` | starts at 1, bumps on each revision |
| `revisions` | log of `{date, summary}` as your view evolves |
| `faction` | derived from your axis choices |

---

## Enumerations

Every enum also accepts `other` (explain in prose). `architecture` also accepts `not-sure`.

| Axis | Allowed values |
|------|----------------|
| `form` | `oracle` `embodied` `swarm` `ambient` `tool` `other` |
| `architecture` | `bigger-models` `world-model` `logic-plus-nets` `team-of-agents` `brain-copy` `not-sure` `other` |
| `substance` | `silicon` `brain-like-chips` `quantum` `bio-hybrid` `doesnt-matter` `other` |
| `purpose` | `tool` `helper` `peer` `governor` `successor` `dont-build` `other` |
| `control` | `open-to-all` `locked-down` `decentralized` `should-be-halted` `other` |
| `timeline` | `before-2030` `2030s` `2040s-50s` `after-2060` `never` `unknown` |

Plain-English meanings for each value: see [`GLOSSARY.md`](GLOSSARY.md).

---

## Body

Three required sections, as `##` headings, in this order:

```markdown
## My take
Your claim.

## Why
Your reasoning.

## What would change my mind
One specific, realistic falsifier. Must be non-trivial.
```

---

## Validation

`scripts/validate-takes.mjs` enforces this schema (zero dependencies, plain Node). It runs
in CI on every pull request that touches `takes/`. Run it locally:

```bash
node scripts/validate-takes.mjs          # checks ./takes
node scripts/validate-takes.mjs <dir>    # checks a specific directory
```

It fails a take that has: a bad filename, missing/malformed frontmatter, a missing
required field, an invalid enum value, an out-of-range `risk_percent`, a missing required
section, or an empty falsifier.

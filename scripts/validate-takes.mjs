#!/usr/bin/env node
// Zero-dependency validator for AGI-Ledger takes.
// Enforces the contract in SCHEMA.md: frontmatter fields, enum values,
// risk_percent range, filename convention, and required body sections.
// Usage: node scripts/validate-takes.mjs [takesDir]   (default: ./takes)

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const TAKES_DIR = process.argv[2] || 'takes';

const ENUMS = {
  form:         ['oracle', 'embodied', 'swarm', 'ambient', 'tool', 'other'],
  architecture: ['bigger-models', 'world-model', 'logic-plus-nets', 'team-of-agents', 'brain-copy', 'not-sure', 'other'],
  substance:    ['silicon', 'brain-like-chips', 'quantum', 'bio-hybrid', 'doesnt-matter', 'other'],
  purpose:      ['tool', 'helper', 'peer', 'governor', 'successor', 'dont-build', 'other'],
  control:      ['open-to-all', 'locked-down', 'decentralized', 'should-be-halted', 'other'],
  timeline:     ['before-2030', '2030s', '2040s-50s', 'after-2060', 'never', 'unknown'],
};
const REQUIRED = ['title', 'author', 'form', 'architecture', 'substance', 'purpose', 'control', 'timeline'];
const SECTIONS = ['My take', 'Why', 'What would change my mind'];
const NAME_RE = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const fm = {};
  for (const raw of m[1].split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;       // skip blanks and comments
    const km = line.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
    if (!km) continue;
    let val = km[2];
    const ci = val.indexOf(' #');                       // strip inline comment
    if (ci !== -1) val = val.slice(0, ci);
    fm[km[1]] = val.trim().replace(/^["']|["']$/g, '');
  }
  return { fm, body: m[2] };
}

function validate(file, src) {
  const errs = [];
  if (!NAME_RE.test(file)) errs.push('filename must be <username>--<slug>.md (slug lowercase, hyphen-separated)');

  const parsed = parseFrontmatter(src);
  if (!parsed) { errs.push('missing or malformed frontmatter (--- ... ---)'); return errs; }
  const { fm, body } = parsed;

  for (const k of REQUIRED) if (!fm[k]) errs.push(`missing required field: ${k}`);

  for (const [k, allowed] of Object.entries(ENUMS))
    if (fm[k] && !allowed.includes(fm[k]))
      errs.push(`invalid ${k}: "${fm[k]}" (allowed: ${allowed.join(', ')})`);

  if (fm.risk_percent) {
    const n = Number(fm.risk_percent);
    if (!Number.isInteger(n) || n < 0 || n > 100)
      errs.push(`risk_percent must be an integer 0-100 (got "${fm.risk_percent}")`);
  }

  for (const h of SECTIONS)
    if (!new RegExp(`^##\\s+${escapeRe(h)}\\s*$`, 'mi').test(body))
      errs.push(`missing section: ## ${h}`);

  const idx = body.search(/^##\s+What would change my mind\s*$/mi);
  if (idx !== -1) {
    const after = body.slice(idx).split(/\r?\n/).slice(1).join('\n');
    const chunk = after.split(/^##\s/m)[0].trim();
    if (chunk.length < 15) errs.push('falsifier ("What would change my mind") is empty or too short');
  }

  return errs;
}

let files;
try {
  files = readdirSync(TAKES_DIR).filter(f => f.endsWith('.md') && !f.startsWith('_'));
} catch {
  console.error(`Cannot read takes directory: ${TAKES_DIR}`);
  process.exit(2);
}

let bad = 0;
for (const f of files) {
  const errs = validate(f, readFileSync(join(TAKES_DIR, f), 'utf8'));
  if (errs.length) {
    bad++;
    console.error(`\nFAIL  takes/${f}`);
    for (const e of errs) console.error(`  - ${e}`);
  } else {
    console.log(`ok    takes/${f}`);
  }
}
console.log(`\n${files.length} take(s) checked, ${bad} failing.`);
process.exit(bad ? 1 : 0);

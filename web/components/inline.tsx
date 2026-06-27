import type { ReactNode } from "react";

// Minimal, safe inline Markdown: **bold**, *italic*, `code`.
// Builds React nodes (text is auto-escaped) — no dangerouslySetInnerHTML.
export function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
  let last = 0;
  let i = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[2] !== undefined) nodes.push(<strong key={i++}>{m[2]}</strong>);
    else if (m[3] !== undefined) nodes.push(<em key={i++}>{m[3]}</em>);
    else if (m[4] !== undefined)
      nodes.push(
        <code key={i++} className="rounded bg-line/50 px-1 font-mono text-sm">
          {m[4]}
        </code>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

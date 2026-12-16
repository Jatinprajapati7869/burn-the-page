import type { TranscriptLine } from "./types.ts";

export function searchLines(lines: TranscriptLine[], query: string): TranscriptLine[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return lines.filter((line) => line.text.toLowerCase().includes(q));
}

export function highlightQuery(text: string, query: string): { before: string; hit: string; after: string } | null {
  const q = query.trim();
  if (q.length < 2) return null;
  const at = text.toLowerCase().indexOf(q.toLowerCase());
  if (at < 0) return null;
  return {
    before: text.slice(0, at),
    hit: text.slice(at, at + q.length),
    after: text.slice(at + q.length),
  };
}

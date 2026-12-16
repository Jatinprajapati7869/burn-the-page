import { formatTimestamp } from "./time.ts";
import type { Chapter, TranscriptLine } from "./types.ts";

export function nearestLine(lines: TranscriptLine[], startSec: number): TranscriptLine | null {
  if (!lines.length) return null;
  let best = lines[0]!;
  let bestDist = Math.abs(best.startSec - startSec);
  for (const line of lines) {
    const dist = Math.abs(line.startSec - startSec);
    if (dist < bestDist) {
      best = line;
      bestDist = dist;
    }
  }
  return best;
}

export function groundChapters(
  proposed: Array<{ title: string; startSec: number }>,
  lines: TranscriptLine[],
): Chapter[] {
  const seen = new Set<number>();
  const chapters: Chapter[] = [];
  for (const item of proposed) {
    if (!Number.isFinite(item.startSec)) continue;
    const line = nearestLine(lines, item.startSec);
    if (!line) continue;
    const key = Math.round(line.startSec * 10);
    if (seen.has(key)) continue;
    seen.add(key);
    const title = item.title.replace(/\s+/g, " ").trim() || line.text.slice(0, 72);
    chapters.push({
      title,
      startSec: line.startSec,
      timeLabel: formatTimestamp(line.startSec),
    });
  }
  chapters.sort((a, b) => a.startSec - b.startSec);
  return chapters;
}

export function titleFromLine(text: string, maxWords = 8): string {
  const cleaned = text.replace(/\s+/g, " ").replace(/^\w+:\s*/, "").trim();
  const words = cleaned.split(" ").filter(Boolean).slice(0, maxWords);
  return words.join(" ").replace(/[,:;]+$/, "");
}

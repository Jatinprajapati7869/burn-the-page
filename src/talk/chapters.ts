import { groundChapters, nearestLine, titleFromLine } from "./ground.ts";
import { formatTimestamp } from "./time.ts";
import type { Chapter, TranscriptLine } from "./types.ts";

const TARGET_CHAPTERS = 10;
const MIN_GAP_SEC = 70;

export function chaptersFromTranscript(lines: TranscriptLine[]): Chapter[] {
  if (!lines.length) return [];
  const first = lines[0]!;
  const last = lines.at(-1)!;
  const span = Math.max(last.startSec - first.startSec, 1);
  const step = Math.max(4, Math.min(MIN_GAP_SEC, span / TARGET_CHAPTERS));
  const proposed: Array<{ title: string; startSec: number }> = [];
  let nextAt = first.startSec;
  for (const line of lines) {
    if (line.startSec + 0.01 < nextAt && proposed.length) continue;
    if (/^\(.*\)$/.test(line.text) && proposed.length) continue;
    proposed.push({ title: titleFromLine(line.text), startSec: line.startSec });
    nextAt = line.startSec + step;
  }
  const grounded = groundChapters(proposed, lines);
  if (grounded.length && grounded[0]!.startSec > first.startSec + 1) {
    grounded.unshift({
      title: titleFromLine(first.text),
      startSec: first.startSec,
      timeLabel: formatTimestamp(first.startSec),
    });
  }
  return grounded.slice(0, 14);
}

export function clipWindow(
  lines: TranscriptLine[],
  startHint = 75,
  endHint = 192,
): { startSec: number; endSec: number } | null {
  if (lines.length < 2) return null;
  const start = nearestLine(lines, startHint);
  const end = nearestLine(lines, endHint);
  if (!start || !end) return null;
  if (end.startSec - start.startSec < 2) return null;
  return { startSec: start.startSec, endSec: end.startSec };
}

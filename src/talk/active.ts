export function chapterAtTime(starts: number[], currentTime: number): number | null {
  let best: number | null = null;
  for (const start of starts) {
    if (!Number.isFinite(start)) continue;
    if (start <= currentTime + 0.35 && (best === null || start > best)) best = start;
  }
  return best;
}

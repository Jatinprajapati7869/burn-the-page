const CLOCK = /^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/;

export function parseTimestamp(raw: string): number | null {
  const text = raw.trim();
  const match = CLOCK.exec(text);
  if (!match) return null;
  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || !Number.isFinite(seconds)) return null;
  if (minutes > 59 || seconds > 59) return null;
  return hours * 3600 + minutes * 60 + seconds;
}

export function formatTimestamp(startSec: number): string {
  const total = Math.max(0, Math.round(startSec));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) return `${hours}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

export function msToSec(ms: number): number {
  return ms / 1000;
}

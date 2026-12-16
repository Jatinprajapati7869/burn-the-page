import { clipWindow } from "../talk/chapters.ts";
import { groundTalkLang } from "../talk/ground-lang.ts";
import { formatTimestamp } from "../talk/time.ts";
import type { TalkExtraction } from "../talk/types.ts";

export function instantTalkLang(extraction: TalkExtraction): string {
  return progressiveTalkLang(extraction, "");
}

export function progressiveTalkLang(extraction: TalkExtraction, streamed: string): string {
  const grounded = groundTalkLang(streamed, extraction.lines);
  const chapters: string[] = [];
  let modelTitle: string | null = null;
  let modelClip: string | null = null;
  for (const raw of grounded.split("\n")) {
    const line = raw.trim();
    if (/^title\s*=/.test(line)) modelTitle = line;
    if (/^clip\s*=/.test(line) && line.includes("TalkClip(") && /@Loop\(/.test(line) && line.endsWith(")")) {
      modelClip = line;
    }
    if (line.includes("TalkChapter(") && /@Seek\(/.test(line) && line.endsWith(")")) {
      chapters.push(line);
    }
  }
  const ids = chapters.map((_, index) => `ch${index}`);
  const renamed = chapters.map((line, index) => line.replace(/^[A-Za-z_]\w*/, `ch${index}`));
  const title = modelTitle ?? `title = ${quote(shortTitle(extraction.title))}`;
  return [
    `root = TalkStrip(title, subtitle, search, [${ids.join(", ")}], clip)`,
    title,
    `subtitle = ${quote("Tap a chapter. The real player jumps there.")}`,
    `search = TalkSearch("query", ${quote("Search the talk")})`,
    ...renamed,
    modelClip ?? defaultClip(extraction),
    "",
  ].join("\n");
}

export function chapterStartsFromLang(lang: string): number[] {
  return [...lang.matchAll(/TalkChapter\("(?:\\.|[^"\\])*", "(?:\\.|[^"\\])*",\s*([0-9.]+)/g)].map((match) => Number(match[1]));
}

function defaultClip(extraction: TalkExtraction): string {
  const clip = clipWindow(extraction.lines);
  const start = clip?.startSec ?? extraction.lines[0]?.startSec ?? 0;
  const end = clip?.endSec ?? start + 30;
  const label = `Loop: ${formatTimestamp(start)} to ${formatTimestamp(end)}`;
  return `clip = TalkClip(${quote(label)}, ${num(start)}, ${num(end)}, @Loop(${num(start)}, ${num(end)}))`;
}

function shortTitle(title: string): string {
  const trimmed = title.replace(/\s+/g, " ").trim();
  return trimmed ? trimmed.slice(0, 88) : "This talk, in chapters";
}

function quote(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ")}"`;
}

function num(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

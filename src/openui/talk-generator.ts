import { chaptersFromTranscript, clipWindow } from "../talk/chapters.ts";
import { formatTimestamp } from "../talk/time.ts";
import type { TalkExtraction } from "../talk/types.ts";

export function generateTalkLang(extraction: TalkExtraction): string {
  const chapters = chaptersFromTranscript(extraction.lines);
  const clip = clipWindow(extraction.lines);
  const stmts: string[] = [];
  const childIds: string[] = [];

  stmts.push(`title = ${quote(shortTitle(extraction.title))}`);
  stmts.push(`subtitle = ${quote("Tap a chapter. The real player jumps there.")}`);
  stmts.push(`search = TalkSearch("query", ${quote("Search the talk")})`);

  chapters.forEach((chapter, index) => {
    const id = `ch${index}`;
    childIds.push(id);
    stmts.push(
      `${id} = TalkChapter(${quote(chapter.title)}, ${quote(chapter.timeLabel)}, ${num(chapter.startSec)}, @Seek(${num(chapter.startSec)}))`,
    );
  });

  const start = clip?.startSec ?? chapters[1]?.startSec ?? 0;
  const end = clip?.endSec ?? chapters[2]?.startSec ?? start + 30;
  stmts.push(
    `clip = TalkClip(${quote(`Loop: ${formatTimestamp(start)} to ${formatTimestamp(end)}`)}, ${num(start)}, ${num(end)}, @Loop(${num(start)}, ${num(end)}))`,
  );

  stmts.unshift(`root = TalkStrip(title, subtitle, search, [${childIds.join(", ")}], clip)`);
  return stmts.join("\n") + "\n";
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

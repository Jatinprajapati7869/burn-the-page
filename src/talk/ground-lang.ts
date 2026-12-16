import { nearestLine } from "./ground.ts";
import { formatTimestamp } from "./time.ts";
import { tightenTitle } from "./titles.ts";
import type { TranscriptLine } from "./types.ts";

const CHAPTER_RE =
  /^(\s*)([A-Za-z_]\w*)\s*=\s*TalkChapter\(\s*"((?:\\.|[^"\\])*)"\s*,\s*"((?:\\.|[^"\\])*)"\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*@Seek\(\s*(-?\d+(?:\.\d+)?)\s*\)\s*\)\s*$/;
const CLIP_RE =
  /^(\s*)([A-Za-z_]\w*)\s*=\s*TalkClip\(\s*"((?:\\.|[^"\\])*)"\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*@Loop\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)\s*\)\s*$/;

function num(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

// Model output is snapped to real transcript cues before it renders, so a
// rounded or invented time can never reach the player. A chapter that lands on
// a cue another chapter already uses is dropped.
export function groundTalkLang(lang: string, lines: TranscriptLine[]): string {
  if (!lines.length || !lang) return lang;
  const dropped = new Set<string>();
  const used = new Set<number>();
  const out: string[] = [];
  for (const raw of lang.split("\n")) {
    const chapter = raw.match(CHAPTER_RE);
    if (chapter) {
      const indent = chapter[1]!;
      const id = chapter[2]!;
      const title = chapter[3]!;
      const line = nearestLine(lines, Number(chapter[5]));
      if (!line) {
        out.push(raw);
        continue;
      }
      const key = Math.round(line.startSec * 1000);
      if (used.has(key)) {
        dropped.add(id);
        continue;
      }
      used.add(key);
      const t = num(line.startSec);
      const tight = tightenTitle(title.replace(/\\"/g, '"').replace(/\\\\/g, "\\"), line.text).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      out.push(indent + id + ' = TalkChapter("' + tight + '", "' + formatTimestamp(line.startSec) + '", ' + t + ", @Seek(" + t + "))");
      continue;
    }
    const clip = raw.match(CLIP_RE);
    if (clip) {
      const a = nearestLine(lines, Number(clip[4]));
      const b = nearestLine(lines, Number(clip[5]));
      if (a && b && b.startSec > a.startSec) {
        out.push(
          clip[1]! + clip[2]! + ' = TalkClip("' + clip[3]! + '", ' + num(a.startSec) + ", " + num(b.startSec) +
            ", @Loop(" + num(a.startSec) + ", " + num(b.startSec) + "))",
        );
        continue;
      }
    }
    out.push(raw);
  }
  if (!dropped.size) return out.join("\n");
  return out
    .map((line) =>
      line.replace(/\[([^\]]*)\]/, (_all, inner: string) => {
        const ids = inner
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s && !dropped.has(s));
        return "[" + ids.join(", ") + "]";
      }),
    )
    .join("\n");
}

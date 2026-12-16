import { talkLibrary } from "./talk-library.tsx";
import { formatTimestamp } from "../talk/time.ts";
import type { TalkExtraction } from "../talk/types.ts";

export function talkSystemPrompt(extraction: TalkExtraction): string {
  const times = extraction.lines
    .filter((_, index) => index % 8 === 0)
    .slice(0, 40)
    .map((line) => `- ${formatTimestamp(line.startSec)} (${Math.round(line.startSec * 1000) / 1000}s) ${JSON.stringify(line.text.slice(0, 90))}`)
    .join("\n");

  const exact = extraction.lines
    .slice(0, 80)
    .map((line) => `${Math.round(line.startSec * 1000) / 1000}`)
    .join(", ");

  return talkLibrary.prompt({
    preamble: "You output only OpenUI Lang for Burn the Talk. No markdown. No explanation.",
    additionalRules: [
      "root = TalkStrip(...) must be the first statement.",
      "Every TalkChapter startSec MUST be copied from the Exact times list. Never invent, round, or guess a time.",
      "Titles are short chapter names grounded in the nearby transcript line.",
      "Include 8 to 12 chapters spanning the talk.",
      "search = TalkSearch(\"query\", \"Search the talk\").",
      "clip uses two Exact times near 01:15 and 03:12 when those exist, as @Loop(startSec, endSec).",
      `Talk: ${JSON.stringify(extraction.title)} durationSec=${extraction.durationSec}`,
      `Exact times (seconds):\n${exact}`,
      `Sample lines:\n${times || "(none)"}`,
    ],
    examples: [
      `root = TalkStrip(title, subtitle, search, [ch0, ch1], clip)
title = "Your body language may shape who you are"
subtitle = "Tap a chapter. The real player jumps there."
search = TalkSearch("query", "Search the talk")
ch0 = TalkChapter("A free no-tech life hack", "00:01", 0.707, @Seek(0.707))
ch1 = TalkChapter("The handshake at Number 10", "01:12", 71.989, @Seek(71.989))
clip = TalkClip("Clip 01:12 to 03:09", 71.989, 188.969, @Loop(71.989, 188.969))`,
    ],
    toolCalls: false,
    bindings: false,
    builtinFunctions: false,
  });
}

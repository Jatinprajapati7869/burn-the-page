import { talkLibrary } from "./talk-library.tsx";
import { formatTimestamp } from "../talk/time.ts";
import type { TalkExtraction } from "../talk/types.ts";

function sec(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

export function talkSystemPrompt(extraction: TalkExtraction): string {
  const transcript = extraction.lines
    .map((line) => sec(line.startSec) + " | " + line.text.replace(/\s+/g, " ").trim())
    .join("\n");

  return talkLibrary.prompt({
    preamble: "You output only OpenUI Lang for Burn the Talk. No markdown. No explanation.",
    additionalRules: [
      "root = TalkStrip(...) must be the first statement.",
      "Write a chapter list like the chapter markers on a well-edited video: 8 to 12 chapters that cover the WHOLE talk from its opening to its ending. The last chapter should start in the final fifth of the talk.",
      "Each chapter starts where a new topic, story, study, or idea begins.",
      "Chapter titles are written the way a human editor writes them: 2 to 6 words, specific and concrete (a name, an image, a claim), in sentence case. Do not copy the transcript line word for word, and do not start a title with filler like So, And, But, Um, Okay, You know, or I.",
      "A title must describe what is said in the first 30 seconds of its own chapter, not something that comes later. Never invent a phrase that is not supported by that part of the transcript. Keep titles short enough to fit on one line, ideally 2 to 5 words.",
      "Never clip a sentence mid-thought (\"Can you fake it\"). Never use a vague mood (\"It feels fake\", \"This matters\"). Prefer a name, object, or claim. Emit chapters in time order, earliest startSec first.",
      "Good title examples: \"The handshake at Number 10\", \"Doctors who get sued\", \"Wonder Woman in the bathroom\". Bad titles: \"So I want to start by offering you\", \"We do exactly the opposite.\", \"It feels fake\", \"Can you fake it\".",
      "TalkChapter takes (title, timeLabel, startSec, @Seek(startSec)). startSec MUST be copied exactly from the first column of the transcript line where the chapter begins. Never invent, round, or compute a time. timeLabel is that time as MM:SS.",
      "search = TalkSearch(\"query\", \"Search the talk\").",
      "clip = TalkClip(label, startSec, endSec, @Loop(startSec, endSec)): pick the single most memorable 15 to 40 second moment of the talk. Both times must be copied exactly from the transcript's first column, and the label is \"Loop: \" followed by a short name for that moment.",
      "title = the talk title. subtitle = \"Tap a chapter. The real player jumps there.\"",
      "Talk: " + JSON.stringify(extraction.title) + " durationSec=" + extraction.durationSec + " (" + formatTimestamp(extraction.durationSec) + ")",
      "Full transcript, one cue per line, as \"startSec | text\":\n" + (transcript || "(none)"),
    ],
    examples: [
      [
        "root = TalkStrip(title, subtitle, search, [ch0, ch1], clip)",
        "title = \"Your body language may shape who you are\"",
        "subtitle = \"Tap a chapter. The real player jumps there.\"",
        "search = TalkSearch(\"query\", \"Search the talk\")",
        "ch0 = TalkChapter(\"A free no-tech life hack\", \"00:01\", 0.707, @Seek(0.707))",
        "ch1 = TalkChapter(\"The handshake at Number 10\", \"01:12\", 71.989, @Seek(71.989))",
        "clip = TalkClip(\"Loop: The handshake at Number 10\", 71.989, 95.804, @Loop(71.989, 95.804))",
      ].join("\n"),
    ],
    toolCalls: false,
    bindings: false,
    builtinFunctions: false,
  });
}

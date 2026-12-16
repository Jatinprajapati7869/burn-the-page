import { createParser } from "@openuidev/react-lang";
import { expect, test } from "@playwright/test";
import { generateTalkLang } from "../src/openui/talk-generator.ts";
import { progressiveTalkLang } from "../src/openui/progressive.ts";
import { talkLibrary } from "../src/openui/talk-library.tsx";
import { groundChapters } from "../src/talk/ground.ts";
import type { TalkExtraction } from "../src/talk/types.ts";

test("local generator emits TalkStrip Lang the official parser accepts", () => {
  const extraction: TalkExtraction = {
    url: "https://www.ted.com/talks/amy_cuddy_your_body_language_may_shape_who_you_are",
    title: "Amy Cuddy: Your body language may shape who you are",
    durationSec: 1242,
    source: "ted-next-data",
    lines: [
      { startSec: 0.707, text: "So I want to start by offering you a free no-tech life hack," },
      { startSec: 71.989, text: "Narrator: Here they are arriving at Number 10." },
      { startSec: 188.969, text: "So when we think of nonverbals, we think of how we judge others." },
      { startSec: 652.092, text: "They adopted high-power poses or low-power poses." },
    ],
  };

  const lang = generateTalkLang(extraction);
  expect(lang.startsWith("root = TalkStrip(")).toBe(true);
  expect(lang).toContain("@Seek(");
  expect(lang).toContain("@Loop(");

  const parser = createParser(talkLibrary.toJSONSchema(), talkLibrary.root);
  const parsed = parser.parse(lang);
  expect(parsed.root?.typeName).toBe("TalkStrip");
  const fatal = parsed.meta.errors.filter((err) => err.severity !== "warning");
  expect(fatal, JSON.stringify(parsed.meta.errors)).toEqual([]);

  const shell = progressiveTalkLang(extraction, "");
  const shellParsed = parser.parse(shell);
  expect(shellParsed.root?.typeName).toBe("TalkStrip");
  expect(shellParsed.meta.errors.filter((err) => err.severity !== "warning"), JSON.stringify(shellParsed.meta.errors)).toEqual([]);

  const times = [...lang.matchAll(/@Seek\(([0-9.]+)\)/g)].map((m) => Number(m[1]));
  const grounded = groundChapters(
    times.map((startSec) => ({ title: "x", startSec })),
    extraction.lines,
  );
  expect(grounded.every((chapter) => extraction.lines.some((line) => line.startSec === chapter.startSec))).toBe(true);
});

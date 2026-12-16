import { expect, test } from "@playwright/test";
import { chaptersFromTranscript, clipWindow } from "../src/talk/chapters.ts";
import { groundChapters, nearestLine } from "../src/talk/ground.ts";
import { extractFromNextData } from "../src/talk/parse.ts";
import { searchLines } from "../src/talk/search.ts";
import { chapterAtTime } from "../src/talk/active.ts";
import { groundTalkLang } from "../src/talk/ground-lang.ts";
import { applySeek, shouldWrapLoop } from "../src/talk/seek.ts";
import { formatTimestamp, parseTimestamp } from "../src/talk/time.ts";
import { chapterStartsFromLang, progressiveTalkLang } from "../src/openui/progressive.ts";
import { generateTalkLang } from "../src/openui/talk-generator.ts";
import { tightenTitle } from "../src/talk/titles.ts";
import type { TalkExtraction } from "../src/talk/types.ts";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const fixtureHtml = fs.readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "fixtures/ted-talk.html"),
  "utf8",
);

test("parseTimestamp reads MM:SS and H:MM:SS", () => {
  expect(parseTimestamp("01:15")).toBe(75);
  expect(parseTimestamp("00:08")).toBe(8);
  expect(parseTimestamp("1:01:02")).toBe(3662);
  expect(parseTimestamp("nope")).toBeNull();
  expect(formatTimestamp(75)).toBe("01:15");
  expect(formatTimestamp(8)).toBe("00:08");
});

test("TED __NEXT_DATA__ extract yields grounded cues", () => {
  const json = fixtureHtml.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  expect(json).toBeTruthy();
  const doc = {
    querySelector: (sel: string) => (sel === "#__NEXT_DATA__" ? { textContent: json } : null),
    location: { href: "http://127.0.0.1:4373/ted-talk.html" },
    title: "Amy Cuddy",
  } as unknown as Document;
  const talk = extractFromNextData(doc);
  expect(talk).not.toBeNull();
  expect(talk!.lines.length).toBeGreaterThan(4);
  expect(talk!.lines.some((line) => /Number 10/.test(line.text))).toBe(true);
  expect(talk!.lines.some((line) => /power pose/i.test(line.text))).toBe(true);
  const handshake = talk!.lines.find((line) => /Number 10/.test(line.text))!;
  expect(handshake.startSec).toBeCloseTo(8, 3);
});

test("every chapter time maps to a real transcript line", () => {
  const lines = [
    { startSec: 0.7, text: "life hack" },
    { startSec: 8, text: "Number 10" },
    { startSec: 15, text: "nonverbals" },
    { startSec: 20, text: "power pose" },
  ];
  const grounded = groundChapters(
    [
      { title: "The handshake at Number 10", startSec: 9.4 },
      { title: "Power pose", startSec: 21 },
      { title: "Ghost time", startSec: 999 },
    ],
    lines,
  );
  expect(grounded.every((chapter) => lines.some((line) => line.startSec === chapter.startSec))).toBe(true);
  expect(nearestLine(lines, 9.4)?.startSec).toBe(8);
  const local = chaptersFromTranscript(lines);
  expect(local.length).toBeGreaterThan(0);
  expect(local.every((chapter) => lines.some((line) => line.startSec === chapter.startSec))).toBe(true);
  const clip = clipWindow(lines, 8, 15);
  expect(clip?.startSec).toBe(8);
  expect(clip?.endSec).toBe(15);
});

test("search finds power pose lines", () => {
  const lines = [
    { startSec: 8, text: "arriving at Number 10" },
    { startSec: 20, text: "Try a power pose for two minutes." },
  ];
  const hits = searchLines(lines, "power pose");
  expect(hits).toHaveLength(1);
  expect(hits[0]?.startSec).toBe(20);
  expect(searchLines(lines, "xyz")).toHaveLength(0);
});

test("loop wraps at the end and before the start", () => {
  expect(shouldWrapLoop(8.0, 2, 8)).toBe(true);
  expect(shouldWrapLoop(5, 2, 8)).toBe(false);
  expect(shouldWrapLoop(1.5, 2, 8)).toBe(true);
  expect(shouldWrapLoop(2.0, 2, 8)).toBe(false);
});

test("groundTalkLang snaps invented times to real cues", () => {
  const lines = [
    { startSec: 0.7, text: "life hack" },
    { startSec: 8, text: "Number 10" },
    { startSec: 20, text: "power pose" },
  ];
  const lang = [
    'root = TalkStrip(title, subtitle, search, [ch0, ch1], clip)',
    'ch0 = TalkChapter("Handshake", "00:09", 9.4, @Seek(9.4))',
    'ch1 = TalkChapter("Ghost", "16:39", 999, @Seek(999))',
    'clip = TalkClip("Loop: Handshake", 9.4, 21, @Loop(9.4, 21))',
  ].join("\n");
  const grounded = groundTalkLang(lang, lines);
  expect(grounded).toContain("@Seek(8)");
  expect(grounded).toContain('TalkChapter("Handshake", "00:08", 8, @Seek(8))');
  expect(grounded).toContain("@Loop(8, 20)");
  expect(grounded).not.toContain("999");
});

test("progressive lang shows search before any chapter, then one chapter at a time", () => {
  const extraction: TalkExtraction = {
    url: "http://fixture",
    title: "Amy Cuddy",
    durationSec: 30,
    source: "fixture",
    lines: [
      { startSec: 0.7, text: "life hack" },
      { startSec: 8, text: "Number 10" },
      { startSec: 15, text: "nonverbals" },
      { startSec: 20, text: "power pose" },
    ],
  };
  const empty = progressiveTalkLang(extraction, "");
  expect(empty).toContain("TalkSearch(");
  expect(empty).not.toContain("TalkClip(");
  expect(empty).toContain("[])");
  expect(chapterStartsFromLang(empty)).toEqual([]);
  const full = generateTalkLang(extraction);
  const firstChapterLine = full.split("\n").find((line) => line.includes("TalkChapter("))!;
  const one = progressiveTalkLang(extraction, firstChapterLine);
  expect(chapterStartsFromLang(one)).toHaveLength(1);
  expect(one).not.toContain("TalkClip(");
  const all = progressiveTalkLang(extraction, full);
  expect(chapterStartsFromLang(all).length).toBeGreaterThan(1);
  expect(all).toContain("TalkClip(");
});

test("chapters render in time order even if the model emits them late", () => {
  const extraction: TalkExtraction = {
    url: "http://fixture",
    title: "Amy Cuddy",
    durationSec: 1242,
    source: "fixture",
    lines: [
      { startSec: 1077, text: "Fake it till you become it." },
      { startSec: 1152, text: "Tiny tweaks can lead to big changes." },
    ],
  };
  const shuffled = [
    'late = TalkChapter("Tiny tweaks", "19:12", 1152, @Seek(1152))',
    'early = TalkChapter("Fake it till you become it", "17:57", 1077, @Seek(1077))',
  ].join("\n");
  const lang = progressiveTalkLang(extraction, shuffled);
  expect(chapterStartsFromLang(lang)).toEqual([1077, 1152]);
  expect(lang.indexOf("17:57")).toBeLessThan(lang.indexOf("19:12"));
});

test("tightenTitle replaces clipped and vague names without inventing times", () => {
  expect(tightenTitle("Can you fake it", "Can you fake it till you become it")).toMatch(/fake it/i);
  expect(tightenTitle("It feels fake", "It feels fake because you have not become it yet")).not.toMatch(/it feels fake/i);
  expect(tightenTitle("The handshake at Number 10", "Narrator: Here they are arriving at Number 10.")).toBe("The handshake at Number 10");
  expect(tightenTitle("Handshake", "Number 10")).toBe("Handshake");
});

test("chapterAtTime follows playback, not the last tap", () => {
  const starts = [0.7, 8, 15, 20];
  expect(chapterAtTime(starts, 0)).toBeNull();
  expect(chapterAtTime(starts, 0.7)).toBe(0.7);
  expect(chapterAtTime(starts, 12)).toBe(8);
  expect(chapterAtTime(starts, 20)).toBe(20);
  expect(chapterAtTime(starts, 75.338)).toBe(20);
});

test("applySeek writes currentTime and calls play", () => {
  let played = false;
  const video = {
    currentTime: 0,
    play: () => {
      played = true;
      return Promise.resolve();
    },
  } as HTMLVideoElement;
  expect(applySeek(video, 71.989)).toBe(71.989);
  expect(video.currentTime).toBe(71.989);
  expect(played).toBe(true);
  expect(applySeek(video, -3)).toBe(0);
});

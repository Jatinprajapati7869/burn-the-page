import { formatTimestamp, parseTimestamp } from "./time.ts";
import type { TalkExtraction, TranscriptLine } from "./types.ts";

type CueJson = { text?: string; time?: number };
type ParaJson = { cues?: CueJson[] };

export function extractTalk(doc: Document = document): TalkExtraction {
  return (
    extractFromNextData(doc) ??
    extractFromYoutube(doc) ??
    extractFromDom(doc) ?? {
      url: pageUrl(doc),
      title: pageTitle(doc),
      durationSec: 0,
      lines: [],
      source: "dom",
    }
  );
}

function pageUrl(doc: Document): string {
  return doc.location?.href ?? "";
}

function pageTitle(doc: Document): string {
  return (doc.querySelector("h1")?.textContent ?? doc.title ?? "").replace(/\s+/g, " ").trim();
}

export function extractFromNextData(doc: Document): TalkExtraction | null {
  const raw = doc.querySelector("#__NEXT_DATA__")?.textContent;
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as {
      props?: {
        pageProps?: {
          transcriptData?: { translation?: { paragraphs?: ParaJson[] } };
          videoData?: { videoPlayerData?: { name?: string; duration?: number } };
        };
      };
    };
    const paras = data.props?.pageProps?.transcriptData?.translation?.paragraphs;
    const video = data.props?.pageProps?.videoData?.videoPlayerData;
    if (!Array.isArray(paras) || paras.length === 0) return null;
    const lines: TranscriptLine[] = [];
    for (const para of paras) {
      for (const cue of para.cues ?? []) {
        if (typeof cue.time !== "number" || !cue.text) continue;
        const text = cue.text.replace(/\s+/g, " ").trim();
        if (!text) continue;
        lines.push({ startSec: cue.time / 1000, text });
      }
    }
    if (!lines.length) return null;
    return {
      url: pageUrl(doc),
      title: video?.name ?? pageTitle(doc),
      durationSec: typeof video?.duration === "number" ? video.duration : lines.at(-1)?.startSec ?? 0,
      lines,
      source: "ted-next-data",
    };
  } catch {
    return null;
  }
}

export function extractFromDom(doc: Document): TalkExtraction | null {
  const lines: TranscriptLine[] = [];
  const buttons = [...doc.querySelectorAll("button, a, [role='button']")];
  for (const el of buttons) {
    const label = (el.textContent ?? "").trim();
    const startSec = parseTimestamp(label);
    if (startSec === null) continue;
    const href = el.getAttribute("href") ?? "";
    if (href.startsWith("/talks/") && !href.includes("#")) continue;
    const text = siblingCueText(el);
    lines.push({ startSec, text: text || `Chapter at ${formatTimestamp(startSec)}` });
  }
  if (!lines.length) return null;
  lines.sort((a, b) => a.startSec - b.startSec);
  return {
    url: pageUrl(doc),
    title: pageTitle(doc),
    durationSec: lines.at(-1)?.startSec ?? 0,
    lines,
    source: doc.querySelector("[data-talk-fixture]") ? "fixture" : "dom",
  };
}

function siblingCueText(el: Element): string {
  const block = el.closest("p, li, div, article, section") ?? el.parentElement;
  if (!block) return "";
  const copy = block.textContent ?? "";
  return copy.replace(el.textContent ?? "", "").replace(/\s+/g, " ").trim();
}

export function extractFromYoutube(doc: Document): TalkExtraction | null {
  const segments = doc.querySelectorAll("ytd-transcript-segment-renderer, .ytd-transcript-segment-renderer");
  if (!segments.length) return null;
  const lines: TranscriptLine[] = [];
  for (const seg of segments) {
    const stamp = (seg.querySelector(".segment-timestamp, div[class*='timestamp']")?.textContent ?? "").trim();
    const startSec = parseTimestamp(stamp);
    const text = (seg.querySelector(".segment-text, yt-formatted-string")?.textContent ?? "").replace(/\s+/g, " ").trim();
    if (startSec === null || !text) continue;
    lines.push({ startSec, text });
  }
  if (!lines.length) return null;
  return {
    url: pageUrl(doc),
    title: pageTitle(doc),
    durationSec: lines.at(-1)?.startSec ?? 0,
    lines,
    source: "youtube",
  };
}

import { generateTalkLang } from "./talk-generator.ts";
import { talkSystemPrompt } from "./talk-prompt.ts";
import { progressiveTalkLang } from "./progressive.ts";
import type { TalkExtraction } from "../talk/types.ts";
import { loadSettings } from "../settings.ts";
import { groundTalkLang } from "../talk/ground-lang.ts";

export type LangSource = "model" | "local" | "local-fallback";

type TalkStream = {
  extraction: TalkExtraction;
  latest: string;
  listeners: Array<(text: string) => void>;
  done: Promise<string>;
};

let inflight: TalkStream | null = null;

let lastSource: LangSource | null = null;

function markSource(source: LangSource, detail?: string): void {
  lastSource = source;
  const host = document.getElementById("burn-the-talk-host");
  host?.setAttribute("data-lang-source", source);
  console.info(`[burn-the-talk] Lang source: ${source}${detail ? ` (${detail})` : ""}`);
}

function emit(stream: TalkStream, text: string): string {
  const next = progressiveTalkLang(stream.extraction, groundTalkLang(text, stream.extraction.lines));
  stream.latest = next;
  for (const listener of stream.listeners) listener(next);
  return next;
}

export function beginTalkStream(extraction: TalkExtraction): TalkStream {
  if (inflight && inflight.extraction === extraction) return inflight;
  const stream: TalkStream = {
    extraction,
    latest: progressiveTalkLang(extraction, ""),
    listeners: [],
    done: Promise.resolve(""),
  };
  inflight = stream;
  stream.done = (async () => {
    const settings = await loadSettings();
    if (!settings.apiKey) {
      await waitForListener(stream);
      markSource("local", "no key");
      return streamLocalTalkLang(extraction, (text) => emit(stream, text));
    }
    try {
      const text = await streamViaBackground(extraction, (chunk) => emit(stream, chunk));
      const grounded = emit(stream, text);
      markSource("model", settings.model);
      return grounded;
    } catch (err) {
      markSource("local-fallback", err instanceof Error ? err.message : String(err));
      return streamLocalTalkLang(extraction, (text) => emit(stream, text));
    }
  })();
  return stream;
}

export async function streamTalkLang(
  extraction: TalkExtraction,
  onChunk: (text: string) => void,
): Promise<string> {
  const stream = beginTalkStream(extraction);
  if (lastSource) markSource(lastSource);
  onChunk(stream.latest);
  stream.listeners.push(onChunk);
  try {
    return await stream.done;
  } finally {
    stream.listeners = stream.listeners.filter((listener) => listener !== onChunk);
    if (inflight === stream && stream.listeners.length === 0) inflight = null;
  }
}

export async function streamLocalTalkLang(
  extraction: TalkExtraction,
  onChunk: (text: string) => void,
  delayMs = 110,
): Promise<string> {
  const full = generateTalkLang(extraction);
  onChunk("");
  const lines = full.split(/(?<=\n)/);
  let acc = "";
  for (const line of lines) {
    acc += line;
    onChunk(acc);
    if (delayMs > 0 && line.includes("TalkChapter(")) await sleep(delayMs);
  }
  onChunk(acc);
  return acc;
}

function streamViaBackground(
  extraction: TalkExtraction,
  onChunk: (text: string) => void,
): Promise<string> {
  const system = talkSystemPrompt(extraction);
  return new Promise((resolve, reject) => {
    const port = chrome.runtime.connect({ name: "burn-llm" });
    const timeout = window.setTimeout(() => {
      port.disconnect();
      reject(new Error("llm stream timeout"));
    }, 120_000);
    port.onMessage.addListener((msg: { type?: string; text?: string; error?: string }) => {
      if (msg.type === "chunk" && typeof msg.text === "string") {
        onChunk(msg.text);
        return;
      }
      if (msg.type === "done" && typeof msg.text === "string") {
        window.clearTimeout(timeout);
        onChunk(msg.text);
        resolve(msg.text);
        port.disconnect();
        return;
      }
      if (msg.type === "error") {
        window.clearTimeout(timeout);
        reject(new Error(msg.error ?? "llm stream failed"));
        port.disconnect();
      }
    });
    port.onDisconnect.addListener(() => {
      window.clearTimeout(timeout);
    });
    port.postMessage({
      type: "start",
      messages: [
        { role: "system", content: system },
        { role: "user", content: "Build the chapter strip for this talk. Output OpenUI Lang only." },
      ],
    });
  });
}

function waitForListener(stream: TalkStream): Promise<void> {
  if (stream.listeners.length) return Promise.resolve();
  return new Promise((resolve) => {
    const id = window.setInterval(() => {
      if (stream.listeners.length) {
        window.clearInterval(id);
        resolve();
      }
    }, 16);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

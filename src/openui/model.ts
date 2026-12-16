import { generateTalkLang } from "./talk-generator.ts";
import { talkSystemPrompt } from "./talk-prompt.ts";
import type { TalkExtraction } from "../talk/types.ts";
import { loadSettings } from "../settings.ts";
import { groundTalkLang } from "../talk/ground-lang.ts";

export type LangSource = "model" | "local" | "local-fallback";

function markSource(source: LangSource, detail?: string): void {
  const host = document.getElementById("burn-the-talk-host");
  host?.setAttribute("data-lang-source", source);
  console.info(`[burn-the-talk] Lang source: ${source}${detail ? ` (${detail})` : ""}`);
}

export async function streamTalkLang(
  extraction: TalkExtraction,
  onChunk: (text: string) => void,
): Promise<string> {
  const settings = await loadSettings();
  if (!settings.apiKey) {
    markSource("local", "no key");
    return streamLocalTalkLang(extraction, onChunk);
  }
  try {
    const text = await streamViaBackground(extraction, (chunk) => onChunk(groundTalkLang(chunk, extraction.lines)));
    const grounded = groundTalkLang(text, extraction.lines);
    onChunk(grounded);
    markSource("model", settings.model);
    return grounded;
  } catch (err) {
    markSource("local-fallback", err instanceof Error ? err.message : String(err));
    return streamLocalTalkLang(extraction, onChunk);
  }
}

export async function streamLocalTalkLang(
  extraction: TalkExtraction,
  onChunk: (text: string) => void,
  delayMs = 50,
): Promise<string> {
  const full = generateTalkLang(extraction);
  const lines = full.split(/(?<=\n)/);
  let acc = "";
  for (const line of lines) {
    acc += line;
    onChunk(acc);
    if (delayMs > 0) await sleep(delayMs);
  }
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

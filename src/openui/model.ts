import { generateEasyLang } from "./generator.ts";
import { systemPromptFor } from "./prompt.ts";
import type { Extraction } from "../engine/types.ts";
import { loadSettings } from "../settings.ts";

export type LangSource = "model" | "local" | "local-fallback";

function markSource(source: LangSource, detail?: string): void {
  const host = document.getElementById("burn-the-page-host");
  host?.setAttribute("data-lang-source", source);
  // Never logs the key. Only says which path produced the Lang.
  console.info(`[burn-the-page] Easy Mode Lang source: ${source}${detail ? ` (${detail})` : ""}`);
}

export async function streamPanelLang(
  extraction: Extraction,
  onChunk: (text: string) => void,
): Promise<string> {
  const settings = await loadSettings();
  if (!settings.apiKey) {
    markSource("local", "no key");
    return streamLocalLang(extraction, onChunk);
  }
  try {
    const text = await streamViaBackground(extraction, onChunk);
    markSource("model", settings.model);
    return text;
  } catch (err) {
    markSource("local-fallback", err instanceof Error ? err.message : String(err));
    return streamLocalLang(extraction, onChunk);
  }
}

export async function streamLocalLang(
  extraction: Extraction,
  onChunk: (text: string) => void,
  delayMs = 70,
): Promise<string> {
  const full = generateEasyLang(extraction);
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
  extraction: Extraction,
  onChunk: (text: string) => void,
): Promise<string> {
  const system = systemPromptFor(extraction);
  return new Promise((resolve, reject) => {
    const port = chrome.runtime.connect({ name: "burn-llm" });
    const timeout = window.setTimeout(() => {
      port.disconnect();
      reject(new Error("llm stream timeout"));
    }, 45_000);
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
        { role: "user", content: "Build Easy Mode for this page. Output OpenUI Lang only." },
      ],
    });
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

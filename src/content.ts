import type { Extraction, FillReport, FillValue } from "./engine/types.ts";
import { mountOverlay, playPageBurn, unmountOverlay } from "./overlay/mount.tsx";

function injectPageApi(): void {
  if (document.getElementById("burn-the-page-api")) return;
  const script = document.createElement("script");
  script.id = "burn-the-page-api";
  script.src = chrome.runtime.getURL("page-api.js");
  (document.head ?? document.documentElement).appendChild(script);
}

injectPageApi();

type PageResponse = { id: string; ok: boolean; payload?: unknown; error?: string };

function callPage<T>(type: "EXTRACT" | "FILL", extra?: Record<string, unknown>): Promise<T> {
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as PageResponse | undefined;
      if (!data || data.id !== id || typeof data.ok !== "boolean") return;
      window.removeEventListener("message", onMessage);
      if (data.ok) resolve(data.payload as T);
      else reject(new Error(data.error ?? "page-api failed"));
    };
    window.addEventListener("message", onMessage);
    window.postMessage({ source: "burn-the-page", id, type, ...extra }, "*");
    window.setTimeout(() => {
      window.removeEventListener("message", onMessage);
      reject(new Error("page-api timeout"));
    }, 20_000);
  });
}

// Chrome does not always bind the suggested Alt+Shift+B shortcut for an
// unpacked extension. Listen for it in the page too. If Chrome also fires the
// command, the burning flag below stops a second start.
window.addEventListener(
  "keydown",
  (event: KeyboardEvent) => {
    if (event.code !== "KeyB" || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    void startBurn();
  },
  true,
);

let burning = false;

async function startBurn(): Promise<void> {
  if (burning) return;
  burning = true;
  try {
    const extraction = await callPage<Extraction>("EXTRACT");
    await playPageBurn();
    mountOverlay({
      extraction,
      onFill: async (values: Record<string, FillValue>) => callPage<FillReport>("FILL", { values }),
    });
  } catch (err) {
    console.error("Burn the Page failed", err);
    throw err;
  } finally {
    burning = false;
  }
}

window.addEventListener("message", (event: MessageEvent) => {
  const data = event.data as { source?: string; type?: string } | undefined;
  if (!data || data.source !== "burn-the-page" || data.type !== "BURN") return;
  void startBurn();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== "object" || !("type" in message)) return;
  if (message.type === "EXTRACT") {
    void callPage("EXTRACT").then(sendResponse).catch((err: unknown) => sendResponse({ error: String(err) }));
    return true;
  }
  if (message.type === "FILL") {
    const values = (message as { values?: Record<string, FillValue> }).values ?? {};
    void callPage("FILL", { values }).then(sendResponse).catch((err: unknown) => sendResponse({ error: String(err) }));
    return true;
  }
  if (message.type === "BURN") {
    void startBurn().then(() => sendResponse({ ok: true })).catch((err: unknown) => sendResponse({ error: String(err) }));
    return true;
  }
  if (message.type === "CLOSE") {
    unmountOverlay();
    sendResponse({ ok: true });
  }
});

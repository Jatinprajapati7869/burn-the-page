import type { FillValue } from "./engine/types.ts";

function injectPageApi(): void {
  if (document.getElementById("burn-the-page-api")) return;
  const script = document.createElement("script");
  script.id = "burn-the-page-api";
  script.src = chrome.runtime.getURL("page-api.js");
  script.addEventListener("error", () => {
    console.error("Burn the Page: failed to inject page-api.js");
  });
  (document.head ?? document.documentElement).appendChild(script);
}

injectPageApi();

type PageResponse = { id: string; ok: boolean; payload?: unknown; error?: string };

function callPage<T>(type: "EXTRACT" | "FILL" | "BURN", extra?: Record<string, unknown>): Promise<T> {
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as PageResponse | undefined;
      if (!data || data.id !== id) return;
      window.removeEventListener("message", onMessage);
      if (data.ok) resolve(data.payload as T);
      else reject(new Error(data.error ?? "page-api failed"));
    };
    window.addEventListener("message", onMessage);
    window.postMessage({ source: "burn-the-page", id, type, ...extra }, "*");
    setTimeout(() => {
      window.removeEventListener("message", onMessage);
      reject(new Error("page-api timeout"));
    }, 20_000);
  });
}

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
    void callPage("BURN").then(sendResponse).catch((err: unknown) => sendResponse({ error: String(err) }));
    return true;
  }
});

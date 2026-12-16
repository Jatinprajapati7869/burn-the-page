import { beginTalkStream } from "./openui/model.ts";
import { mountTalkOverlay, playPageBurn, unmountOverlay } from "./overlay/mount.tsx";
import type { PlayerStatus, TalkExtraction } from "./talk/types.ts";
import { findVideos, pickTalkVideo, skipPreroll } from "./talk/seek.ts";

function injectPageApi(): void {
  if (document.getElementById("burn-the-page-api")) return;
  const script = document.createElement("script");
  script.id = "burn-the-page-api";
  script.src = chrome.runtime.getURL("page-api.js");
  (document.head ?? document.documentElement).appendChild(script);
}

injectPageApi();

type PageResponse = { id: string; ok: boolean; payload?: unknown; error?: string };

function callPage<T>(type: string, extra?: Record<string, unknown>): Promise<T> {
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
    window.postMessage({ source: "burn-the-talk", id, type, ...extra }, "*");
    window.setTimeout(() => {
      window.removeEventListener("message", onMessage);
      reject(new Error("page-api timeout"));
    }, 20_000);
  });
}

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
    const extraction = await callPage<TalkExtraction>("TALK_EXTRACT");
    await waitOutPreroll();
    // Start the model only once the preroll and bumper are gone, so the overlay
    // mounts while chapters are still streaming instead of after they finish.
    beginTalkStream(extraction);
    await playPageBurn();
    if (!extraction.lines.length) {
      console.info("[burn-the-talk] no transcript on this page");
    }
    mountTalkOverlay({
      extraction,
      onSeek: (startSec) => callPage<PlayerStatus | null>("SEEK", { startSec }),
      onLoop: (startSec, endSec) => callPage<PlayerStatus | null>("LOOP", { startSec, endSec }),
      onStatus: () => callPage<PlayerStatus | null>("STATUS"),
    });
  } catch (err) {
    console.error("Burn the Talk failed", err);
    throw err;
  } finally {
    burning = false;
  }
}

window.addEventListener("message", (event: MessageEvent) => {
  const data = event.data as { source?: string; type?: string } | undefined;
  if (!data || (data.source !== "burn-the-talk" && data.source !== "burn-the-page") || data.type !== "BURN") return;
  if (typeof (event.data as { ok?: unknown }).ok === "boolean") return;
  void startBurn();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== "object" || !("type" in message)) return;
  if (message.type === "BURN") {
    void startBurn().then(() => sendResponse({ ok: true })).catch((err: unknown) => sendResponse({ error: String(err) }));
    return true;
  }
  if (message.type === "CLOSE") {
    unmountOverlay();
    sendResponse({ ok: true });
  }
});

// TED plays a preroll ad and then a TED bumper of about 9 seconds before the speaker
// appears. Wait for both to pass before the page is captured, so the burn shows
// the talk itself. Gives up after maxMs so a stuck ad never blocks the burn.
async function waitOutPreroll(maxMs = 30_000): Promise<void> {
  const started = Date.now();
  let clearSince = 0;
  while (Date.now() - started < maxMs) {
    skipPreroll();
    const ad = prerollShowing();
    const talk = pickTalkVideo();
    if (!ad && talk && talk.paused && talk.currentTime < 11) void talk.play().catch(() => undefined);
    const needsBumper = Boolean(talk && Number.isFinite(talk.duration) && talk.duration >= 60);
    const talkReady = Boolean(talk && (!needsBumper || (!talk.paused && talk.currentTime >= 11)));
    if (!ad && talkReady) {
      if (!clearSince) clearSince = Date.now();
      if (Date.now() - clearSince > 300) return;
    } else {
      clearSince = 0;
    }
    await new Promise((resolve) => window.setTimeout(resolve, 150));
  }
}
function prerollShowing(): boolean {
  const talk = pickTalkVideo();
  for (const video of findVideos()) {
    if (video === talk) continue;
    const box = video.getBoundingClientRect();
    if (box.width < 40 || box.height < 40) continue;
    const style = getComputedStyle(video);
    if (style.display === "none" || style.visibility === "hidden") continue;
    if (video.ended) continue;
    if (!video.paused || video.currentTime > 0) return true;
  }
  const adText = /your ad will|ad will (begin|start)|skip ad/i;
  for (const el of document.querySelectorAll("div, span, button")) {
    const text = (el.textContent ?? "").trim();
    if (text.length > 60 || !adText.test(text)) continue;
    const box = el.getBoundingClientRect();
    if (box.width > 0 && box.height > 0) return true;
  }
  return false;
}

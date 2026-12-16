import { createRoot, type Root } from "react-dom/client";
import { playPageBurn } from "./burn.ts";
import { OVERLAY_CSS } from "./styles.ts";
import { TalkApp } from "./TalkApp.tsx";
import type { PlayerStatus, TalkExtraction } from "../talk/types.ts";

const HOST_ID = "burn-the-talk-host";
let root: Root | null = null;

export { playPageBurn };

export function raiseToTopLayer(el: HTMLElement): void {
  if (typeof el.showPopover !== "function") return;
  el.setAttribute("popover", "manual");
  el.style.setProperty("margin", "0");
  el.style.setProperty("border", "0");
  el.style.setProperty("padding", "0");
  el.style.setProperty("width", "100%");
  el.style.setProperty("height", "auto");
  el.style.setProperty("background", "transparent");
  el.style.setProperty("color", "inherit");
  el.style.setProperty("overflow", "visible");
}

export function showInTopLayer(el: HTMLElement): void {
  if (!el.hasAttribute("popover")) return;
  try {
    el.showPopover();
  } catch {
    el.removeAttribute("popover");
  }
}

function playerAnchor(): Element | null {
  const videos = [...document.querySelectorAll("video")].filter(
    (video) => Number.isFinite(video.duration) && video.duration > 1,
  );
  const talkVideo =
    videos.find((video) => video.duration >= 60) ??
    [...videos].sort((a, b) => b.duration - a.duration)[0];
  if (!talkVideo) {
    return document.querySelector("[data-talk-player], #ted-player, [class*='video-player']");
  }
  const marked = talkVideo.closest("[data-talk-player], [class*='video-player' i], [class*='VideoPlayer']");
  if (marked) return marked;
  const videoBox = talkVideo.getBoundingClientRect();
  let node: HTMLElement = talkVideo;
  let best: HTMLElement = talkVideo;
  while (node.parentElement && node.parentElement !== document.body && node.parentElement !== document.documentElement) {
    const parent = node.parentElement;
    const box = parent.getBoundingClientRect();
    if (box.height > Math.max(videoBox.height, 120) * 1.7) break;
    if (box.width > videoBox.width * 1.35 && box.height > videoBox.height * 1.2) break;
    best = parent;
    node = parent;
  }
  return best;
}

export function mountTalkOverlay(args: {
  extraction: TalkExtraction;
  onSeek: (startSec: number) => Promise<PlayerStatus | null>;
  onLoop: (startSec: number, endSec: number) => Promise<PlayerStatus | null>;
}): void {
  unmountOverlay();
  const host = document.createElement("div");
  host.id = HOST_ID;
  host.setAttribute("data-burn-overlay", "true");
  host.style.cssText = "display:block;width:100%;position:relative;z-index:20;";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = OVERLAY_CSS;
  const mount = document.createElement("div");
  shadow.append(style, mount);
  const anchor = playerAnchor();
  if (anchor?.parentElement) anchor.insertAdjacentElement("afterend", host);
  else {
    host.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:2147483646;";
    document.documentElement.append(host);
  }
  requestAnimationFrame(() => host.scrollIntoView({ block: "nearest", inline: "nearest" }));
  root = createRoot(mount);
  root.render(
    <TalkApp
      extraction={args.extraction}
      onSeek={args.onSeek}
      onLoop={args.onLoop}
      onClose={unmountOverlay}
    />,
  );
}

export function unmountOverlay(): void {
  const host = document.getElementById(HOST_ID);
  root?.unmount();
  root = null;
  host?.remove();
}

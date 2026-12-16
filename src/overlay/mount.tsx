import { createRoot, type Root } from "react-dom/client";
import type { PlayerStatus, TalkExtraction } from "../talk/types.ts";
import { playPageBurn } from "./burn.ts";
import { RAIL_ID, stageTalkPage, unstageTalkPage } from "./stage.ts";
import { OVERLAY_CSS } from "./styles.ts";
import { TalkApp } from "./TalkApp.tsx";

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

export function mountTalkOverlay(args: {
  extraction: TalkExtraction;
  onSeek: (startSec: number) => Promise<PlayerStatus | null>;
  onLoop: (startSec: number, endSec: number) => Promise<PlayerStatus | null>;
  onStatus: () => Promise<PlayerStatus | null>;
}): void {
  unmountOverlay(false);
  const rail = stageTalkPage();
  const host = document.createElement("div");
  host.id = HOST_ID;
  host.setAttribute("data-burn-overlay", "true");
  host.style.cssText = "display:block;width:100%;height:100%;";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = OVERLAY_CSS;
  const mount = document.createElement("div");
  mount.style.cssText = "height:100%";
  shadow.append(style, mount);
  rail.append(host);
  root = createRoot(mount);
  root.render(
    <TalkApp
      extraction={args.extraction}
      onSeek={args.onSeek}
      onLoop={args.onLoop}
      onStatus={args.onStatus}
      onClose={() => unmountOverlay(true)}
    />,
  );
}

export function unmountOverlay(restore = true): void {
  const host = document.getElementById(HOST_ID);
  root?.unmount();
  root = null;
  host?.remove();
  if (restore) {
    document.getElementById(RAIL_ID)?.remove();
    unstageTalkPage();
  }
}

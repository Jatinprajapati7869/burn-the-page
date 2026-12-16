import { createRoot, type Root } from "react-dom/client";
import type { Extraction, FillValue } from "../engine/types.ts";
import { OverlayApp } from "./OverlayApp.tsx";
import { OVERLAY_CSS } from "./styles.ts";

const HOST_ID = "burn-the-page-host";
let root: Root | null = null;

export function playBurnVeil(): void {
  document.querySelector("#burn-the-page-veil")?.remove();
  const veil = document.createElement("div");
  veil.id = "burn-the-page-veil";
  const shadow = veil.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = OVERLAY_CSS;
  const flame = document.createElement("div");
  flame.className = "burn-veil";
  shadow.append(style, flame);
  document.documentElement.append(veil);
  window.setTimeout(() => veil.remove(), 950);
}

export function mountOverlay(args: {
  extraction: Extraction;
  onFill: (values: Record<string, FillValue>) => Promise<void>;
}): void {
  unmountOverlay();
  const host = document.createElement("div");
  host.id = HOST_ID;
  host.setAttribute("data-burn-overlay", "true");
  host.style.cssText = "position:fixed;inset:0;z-index:2147483646;";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = OVERLAY_CSS;
  const mount = document.createElement("div");
  shadow.append(style, mount);
  document.documentElement.append(host);
  root = createRoot(mount);
  root.render(
    <OverlayApp
      extraction={args.extraction}
      onFill={args.onFill}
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

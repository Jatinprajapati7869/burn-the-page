import { createRoot, type Root } from "react-dom/client";
import type { Extraction, FillReport, FillValue } from "../engine/types.ts";
import { OverlayApp } from "./OverlayApp.tsx";
import { playPageBurn } from "./burn.ts";
import { OVERLAY_CSS } from "./styles.ts";

const HOST_ID = "burn-the-page-host";
let root: Root | null = null;

export { playPageBurn };

export function mountOverlay(args: {
  extraction: Extraction;
  onFill: (values: Record<string, FillValue>) => Promise<FillReport>;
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

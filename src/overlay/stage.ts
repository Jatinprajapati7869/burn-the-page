import { pickTalkVideo, skipPreroll } from "../talk/seek.ts";

const HIDDEN = "data-btp-hidden";
const PINNED = "data-btp-pin";
const STYLE_ID = "burn-the-talk-stage-css";
export const RAIL_ID = "burn-the-talk-rail";
let prerollWatch: number | null = null;

const STAGE_CSS = `
html.burn-the-talk-staged, html.burn-the-talk-staged body {
  overflow: hidden !important;
  background: #0a0402 !important;
}
html.burn-the-talk-staged body::before {
  content: "";
  position: fixed;
  inset: 0;
  background: radial-gradient(ellipse at 28% 30%, #2a1208 0%, #0a0402 62%);
  z-index: 0;
  pointer-events: none;
}
#${RAIL_ID} {
  position: fixed;
  top: 0;
  right: 0;
  width: min(500px, 42vw);
  height: 100vh;
  z-index: 2147483644;
  background: radial-gradient(ellipse at 48% 28%, #4a1a08 0%, #140804 58%, #0a0402 100%);
  overflow: hidden;
}
html.burn-the-talk-staged iframe[src*="doubleclick"],
html.burn-the-talk-staged iframe[src*="googlesyndication"],
html.burn-the-talk-staged iframe[src*="imasdk"],
html.burn-the-talk-staged iframe[src*="innovid"],
html.burn-the-talk-staged .video-ads,
html.burn-the-talk-staged [class*="ima-ad"],
html.burn-the-talk-staged [id*="ima-ad"] {
  display: none !important;
}
`;

export function stageTalkPage(): HTMLElement {
  document.documentElement.classList.add("burn-the-talk-staged");
  injectCss();
  skipPreroll();
  const player = findPlayerWrap();
  hideClutter(player);
  hideAdChrome(player);
  pinPlayer(player);
  clearAroundPlayer(player);
  watchPreroll();
  return ensureRail();
}

export function unstageTalkPage(): void {
  if (prerollWatch !== null) {
    window.clearInterval(prerollWatch);
    prerollWatch = null;
  }
  document.querySelectorAll(`[${HIDDEN}]`).forEach((node) => {
    const el = node as HTMLElement;
    const prev = el.getAttribute(HIDDEN);
    el.style.removeProperty("display");
    if (prev) el.style.setProperty("display", prev);
    el.removeAttribute(HIDDEN);
  });
  document.querySelectorAll(`[${PINNED}]`).forEach((node) => {
    const el = node as HTMLElement;
    el.setAttribute("style", el.getAttribute(PINNED) ?? "");
    el.removeAttribute(PINNED);
  });
  document.getElementById(STYLE_ID)?.remove();
  document.getElementById(RAIL_ID)?.remove();
  document.documentElement.classList.remove("burn-the-talk-staged");
}

function injectCss(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = STAGE_CSS;
  (document.head ?? document.documentElement).append(style);
}

function ensureRail(): HTMLElement {
  const existing = document.getElementById(RAIL_ID);
  if (existing) return existing;
  const rail = document.createElement("div");
  rail.id = RAIL_ID;
  document.documentElement.append(rail);
  return rail;
}

function findPlayerWrap(): HTMLElement | null {
  const video = pickTalkVideo();
  return (video ? playerFrame(video) : document.querySelector("[data-talk-player]")) as HTMLElement | null;
}

function pinPlayer(wrap: HTMLElement | null = findPlayerWrap()): HTMLElement | null {
  if (!wrap) return null;
  if (!wrap.hasAttribute(PINNED)) wrap.setAttribute(PINNED, wrap.getAttribute("style") ?? "");
  wrap.style.setProperty("position", "fixed", "important");
  wrap.style.setProperty("left", "16px", "important");
  wrap.style.setProperty("top", "50%", "important");
  wrap.style.setProperty("transform", "translateY(-50%)", "important");
  wrap.style.setProperty("width", "calc(100vw - 532px)", "important");
  wrap.style.setProperty("max-width", "760px", "important");
  wrap.style.setProperty("z-index", "100", "important");
  wrap.style.setProperty("background", "#000", "important");
  return wrap;
}

function clearAroundPlayer(wrap: HTMLElement | null): void {
  if (!wrap) return;
  let node: HTMLElement | null = wrap.parentElement;
  while (node && node !== document.documentElement) {
    if (node === document.body) {
      node.style.setProperty("background", "transparent", "important");
      node = node.parentElement;
      continue;
    }
    if (!node.hasAttribute(PINNED)) node.setAttribute(PINNED, node.getAttribute("style") ?? "");
    node.style.setProperty("background", "transparent", "important");
    node.style.setProperty("background-color", "transparent", "important");
    node.style.setProperty("box-shadow", "none", "important");
    node.style.setProperty("overflow", "visible", "important");
    for (const child of [...node.children]) {
      const el = child as HTMLElement;
      if (el === wrap || el.contains(wrap) || el.id === RAIL_ID || el.id === "burn-the-page-canvas") continue;
      hideEl(el, new Set());
    }
    node = node.parentElement;
  }
}

export function playerFrame(video: HTMLVideoElement): HTMLElement {
  const marked = video.closest("[data-talk-player], [class*='video-player' i], [class*='VideoPlayer']");
  if (marked) return marked as HTMLElement;
  const videoBox = video.getBoundingClientRect();
  let node: HTMLElement = video;
  let best: HTMLElement = video;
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

function hideClutter(player: HTMLElement | null): void {
  const keep = new Set<Element>();
  const remember = (el: Element | null) => {
    let node: Element | null = el;
    while (node) {
      keep.add(node);
      node = node.parentElement;
    }
    el?.querySelectorAll("*").forEach((child) => keep.add(child));
  };
  remember(player);
  remember(document.getElementById(RAIL_ID));
  remember(document.getElementById("burn-the-page-canvas"));
  remember(document.getElementById("burn-the-talk-host"));

  for (const selector of [
    "header",
    "nav",
    "footer",
    "#onetrust-banner-sdk",
    "#onetrust-consent-sdk",
    "#onetrust-button-handler",
    "[id*='onetrust']",
    "#site-header",
    "#recommendations",
    "#transcript",
    "aside",
  ]) {
    document.querySelectorAll(selector).forEach((el) => hideEl(el as HTMLElement, keep));
  }
  for (const el of document.querySelectorAll("a, button")) {
    if (/skip to (main )?content/i.test((el.textContent ?? "").trim())) hideEl(el as HTMLElement, keep);
  }

  const playerBox = player?.getBoundingClientRect();
  for (const node of document.body.querySelectorAll("section, aside, article, div, h1, header, footer, nav")) {
    const el = node as HTMLElement;
    if (keep.has(el) || el.closest(`#${RAIL_ID}`) || el.id === RAIL_ID) continue;
    if (el.id === "burn-the-page-canvas" || el.closest("#burn-the-page-canvas")) continue;
    const box = el.getBoundingClientRect();
    if (box.width < 48 || box.height < 32) continue;
    const rightOfPlayer = Boolean(playerBox && box.left >= playerBox.right - 12 && box.top < playerBox.bottom + 80);
    const belowPlayer = Boolean(playerBox && box.top >= playerBox.bottom + 16);
    const abovePlayer = Boolean(playerBox && box.bottom <= playerBox.top + 8 && box.top < 140);
    if (rightOfPlayer || belowPlayer || abovePlayer) hideEl(el, keep);
  }
}

function hideEl(el: HTMLElement, keep: Set<Element>): void {
  if (keep.has(el) || el.hasAttribute(HIDDEN)) return;
  if (el.querySelector("video") && el.id !== "transcript") return;
  el.setAttribute(HIDDEN, el.style.getPropertyValue("display"));
  el.style.setProperty("display", "none", "important");
}

function hideAdChrome(player: HTMLElement | null): void {
  const video = pickTalkVideo();
  const adCopy = /TED is supported by ads|Need a new ride|your ad will|advertisement|Skip ad/i;
  const adClass = /ima-|video-ads|ad-overlay|preroll|googima|dv360|innovid|dai-ad/i;
  const roots = [player, document.body].filter((node): node is HTMLElement => Boolean(node));
  for (const root of roots) {
    for (const node of root.querySelectorAll("div, span, aside, section, iframe, button")) {
      const el = node as HTMLElement;
      if (video && (el === video || el.contains(video))) continue;
      const hint = `${el.id} ${el.className} ${el.getAttribute("aria-label") ?? ""}`;
      const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
      if (el.closest(`#${RAIL_ID}`)) continue;
      if (adClass.test(hint) || (text.length > 4 && text.length < 180 && adCopy.test(text))) {
        el.style.setProperty("display", "none", "important");
      }
    }
  }
}

function watchPreroll(): void {
  if (prerollWatch !== null) window.clearInterval(prerollWatch);
  const tick = () => {
    if (!document.documentElement.classList.contains("burn-the-talk-staged")) {
      if (prerollWatch !== null) window.clearInterval(prerollWatch);
      prerollWatch = null;
      return;
    }
    skipPreroll();
    hideAdChrome(findPlayerWrap());
  };
  tick();
  prerollWatch = window.setInterval(tick, 700);
}

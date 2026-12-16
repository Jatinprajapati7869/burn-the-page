import type { PlayerStatus } from "./types.ts";

const MIN_TALK_DURATION = 60;

export function findVideos(root: ParentNode = document): HTMLVideoElement[] {
  const found: HTMLVideoElement[] = [...root.querySelectorAll("video")];
  const visit = (node: Element) => {
    const shadow = (node as HTMLElement).shadowRoot;
    if (shadow) {
      found.push(...shadow.querySelectorAll("video"));
      shadow.querySelectorAll("*").forEach(visit);
    }
  };
  if ("querySelectorAll" in root) {
    root.querySelectorAll("*").forEach(visit);
  }
  return found;
}

export function pickTalkVideo(videos: HTMLVideoElement[] = findVideos()): HTMLVideoElement | null {
  const ready = videos.filter((video) => Number.isFinite(video.duration) && video.duration > 1);
  const long = ready.filter((video) => video.duration >= MIN_TALK_DURATION);
  const pool = long.length ? long : ready;
  pool.sort((a, b) => b.duration - a.duration);
  return pool[0] ?? null;
}

export function applySeek(video: HTMLVideoElement, startSec: number): number {
  const t = Math.max(0, startSec);
  video.currentTime = t;
  void video.play();
  return video.currentTime;
}

export function skipPreroll(root: ParentNode = document): boolean {
  let skipped = false;
  const skipRe = /skip\s*(ad|ads|intro|to talk)?/i;
  for (const el of root.querySelectorAll("button, a, [role='button']")) {
    const label = `${el.textContent ?? ""} ${el.getAttribute("aria-label") ?? ""}`.trim();
    if (/skip to (main )?content/i.test(label)) continue;
    if (!skipRe.test(label) && !/^skip$/i.test(label)) continue;
    (el as HTMLElement).click();
    skipped = true;
  }
  const talk = pickTalkVideo();
  for (const video of findVideos(root)) {
    if (video === talk) continue;
    if (!Number.isFinite(video.duration) || video.duration <= 1 || video.duration >= MIN_TALK_DURATION) continue;
    video.pause();
    video.muted = true;
    try {
      video.currentTime = video.duration;
    } catch {
      /* ads sometimes block seeks */
    }
    skipped = true;
  }
  for (const iframe of root.querySelectorAll("iframe")) {
    const hint = `${iframe.id} ${iframe.className} ${iframe.getAttribute("src") ?? ""}`;
    if (!/innovid|doubleclick|googlesyndication|imasdk|adserver|preroll/i.test(hint)) continue;
    (iframe as HTMLElement).style.setProperty("display", "none", "important");
    skipped = true;
  }
  if (skipped && talk && talk.paused) void talk.play().catch(() => undefined);
  return skipped;
}

export function seekTalk(startSec: number): PlayerStatus | null {
  skipPreroll();
  const video = pickTalkVideo();
  if (!video) return null;
  applySeek(video, startSec);
  return readStatus(video);
}

type LoopHandle = { start: number; end: number; onTime: () => void; video: HTMLVideoElement };

let activeLoop: LoopHandle | null = null;

export function clearLoop(): void {
  if (!activeLoop) return;
  activeLoop.video.removeEventListener("timeupdate", activeLoop.onTime);
  activeLoop = null;
}

export function shouldWrapLoop(currentTime: number, startSec: number, endSec: number): boolean {
  return currentTime >= endSec || currentTime < startSec - 0.35;
}

export function loopTalk(startSec: number, endSec: number): PlayerStatus | null {
  skipPreroll();
  const video = pickTalkVideo();
  if (!video) return null;
  const start = Math.max(0, Math.min(startSec, endSec));
  const end = Math.max(start + 0.4, Math.max(startSec, endSec));
  clearLoop();
  applySeek(video, start);
  const onTime = () => {
    if (shouldWrapLoop(video.currentTime, start, end)) {
      video.currentTime = start;
      void video.play();
    }
  };
  video.addEventListener("timeupdate", onTime);
  activeLoop = { start, end, onTime, video };
  return readStatus(video);
}

export function readStatus(video: HTMLVideoElement | null = pickTalkVideo()): PlayerStatus | null {
  if (!video) return null;
  return {
    currentTime: video.currentTime,
    paused: video.paused,
    duration: video.duration,
    looping: Boolean(activeLoop),
    loopStart: activeLoop?.start ?? null,
    loopEnd: activeLoop?.end ?? null,
  };
}

export function clickTimestampButton(startSec: number, root: ParentNode = document): boolean {
  const target = Math.round(startSec);
  const buttons = root.querySelectorAll("button, a, [role='button']");
  for (const el of buttons) {
    const label = (el.textContent ?? "").trim();
    if (!/^\d{1,2}:\d{2}$/.test(label)) continue;
    const [mm, ss] = label.split(":").map(Number);
    const sec = (mm ?? 0) * 60 + (ss ?? 0);
    if (Math.abs(sec - target) <= 2) {
      (el as HTMLElement).click();
      return true;
    }
  }
  return false;
}

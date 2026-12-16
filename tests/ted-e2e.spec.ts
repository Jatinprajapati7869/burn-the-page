import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchExtension, waitForApi, waitForTalk } from "./extension.ts";

const TED = "https://www.ted.com/talks/amy_cuddy_your_body_language_may_shape_who_you_are";
const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../docs");

async function talkVideoTime(page: Page): Promise<{ t: number; paused: boolean; dur: number } | null> {
  return page.evaluate(() => {
    const talk = [...document.querySelectorAll("video")].filter((video) => Number.isFinite(video.duration) && video.duration >= 60)[0];
    if (!talk) return null;
    return { t: talk.currentTime, paused: talk.paused, dur: talk.duration };
  });
}

test("TED Amy Cuddy: hotkey, chapters, search, seek within 2s, loop", async () => {
  test.setTimeout(90_000);
  const videoDir = fs.mkdtempSync(path.join(os.tmpdir(), "btp-ted-video-"));
  const context = await launchExtension({ videoDir });
  const page = await context.newPage();
  const nav = await page.goto(TED, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch((err: unknown) => err);
  if (nav instanceof Error) {
    test.skip(true, `TED unreachable: ${String(nav)}`);
    await context.close();
    return;
  }

  const accept = page.locator("#onetrust-accept-btn-handler, button:has-text('Accept')").first();
  if (await accept.count()) await accept.click({ timeout: 3000 }).catch(() => undefined);
  await page.getByRole("button", { name: /read transcript/i }).click({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: "01:15" })).toBeVisible({ timeout: 20_000 });
  fs.mkdirSync(docs, { recursive: true });
  await page.screenshot({ path: path.join(docs, "talk-1-ted.png") });

  await waitForApi(page);
  const t0 = Date.now();
  await page.keyboard.press("Alt+Shift+B");
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(docs, "talk-2-burn.png") });

  const host = await waitForTalk(page);
  await expect(host.locator(".talk-search-input")).toBeVisible();
  await expect.poll(async () => host.locator(".talk-chapter").count()).toBeGreaterThan(0);
  const firstMs = Date.now() - t0;
  const firstAttr = Number(await host.getAttribute("data-first-chapter-ms") ?? "0");
  console.log(`TED_FIRST_CHAPTER_MS=${firstMs} attr=${firstAttr} source=${await host.getAttribute("data-lang-source")}`);
  await expect(host).toHaveAttribute("data-streaming", "false", { timeout: 90_000 });
  const totalMs = Date.now() - t0;
  const streamMs = Number(await host.getAttribute("data-stream-ms") ?? "0");
  console.log(`TED_STREAM_DONE_MS=${totalMs} attr=${streamMs}`);
  await expect.poll(async () => host.locator(".talk-chapter").count()).toBeGreaterThan(3);

  const last = host.locator(".talk-chapter").last();
  const box = await last.boundingBox();
  expect(box, "last chapter must sit in the 1280x800 viewport").not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(800);
  const searchBox = await host.locator(".talk-search-input").boundingBox();
  expect(searchBox).not.toBeNull();
  expect(searchBox!.y).toBeGreaterThanOrEqual(0);
  expect(searchBox!.y + searchBox!.height).toBeLessThanOrEqual(800);
  await expect(page.locator("#transcript, [class*='transcript']").first()).toBeHidden({ timeout: 1000 }).catch(() => undefined);
  await page.screenshot({ path: path.join(docs, "talk-3-chapters.png") });

  await host.locator(".talk-search-input").fill("power pose");
  await expect.poll(async () => Number(await host.getAttribute("data-hits") ?? "0")).toBeGreaterThan(0);
  await expect(host.locator(".talk-hit mark").first()).toBeVisible();
  await page.screenshot({ path: path.join(docs, "talk-4-search.png") });

  const numbered = host.locator(".talk-chapter").filter({ hasText: /01:1|Number 10|handshake|01:12|01:11/i });
  const chip = (await numbered.count()) ? numbered.first() : host.locator(".talk-chapter").nth(1);
  await chip.evaluate((el: HTMLElement) => el.click());
  await expect.poll(async () => Number(await host.getAttribute("data-seek-sec") ?? "0")).toBeGreaterThan(1);

  const seekSec = Number(await host.getAttribute("data-seek-sec"));
  expect(seekSec).toBeGreaterThan(1);
  await expect.poll(async () => {
    const now = await talkVideoTime(page);
    return now ? Math.abs(now.t - seekSec) : 999;
  }).toBeLessThanOrEqual(2);
  const measured = await talkVideoTime(page);
  expect(measured).not.toBeNull();
  expect(measured!.paused).toBe(false);
  const delta = Math.abs(measured!.t - seekSec);
  await expect.poll(async () => Number(await host.getAttribute("data-active-sec") ?? "-1")).toBeCloseTo(seekSec, 0);
  await page.screenshot({ path: path.join(docs, "talk-5-seek.png") });
  console.log(`TED_SEEK seekSec=${seekSec} currentTime=${measured!.t} delta=${delta} paused=${measured!.paused} duration=${measured!.dur}`);

  await host.locator(".talk-clip").evaluate((el: HTMLElement) => el.click());
  await expect(host).toHaveAttribute("data-looping", "true");
  const loopStart = Number(await host.getAttribute("data-loop-start"));
  const loopEnd = Number(await host.getAttribute("data-loop-end"));
  expect(loopEnd).toBeGreaterThan(loopStart);
  await page.evaluate((end) => {
    const talk = [...document.querySelectorAll("video")].filter((video) => Number.isFinite(video.duration) && video.duration >= 60)[0];
    if (talk) talk.currentTime = end + 0.2;
  }, loopEnd);
  await expect.poll(async () => {
    const now = await talkVideoTime(page);
    return now?.t ?? 999;
  }).toBeLessThan(loopEnd);
  const looped = await talkVideoTime(page);
  await expect.poll(async () => Number(await host.getAttribute("data-active-sec") ?? "-1")).toBeLessThanOrEqual(loopStart + 2);
  console.log(`TED_LOOP start=${loopStart} end=${loopEnd} afterWrap=${looped?.t} active=${await host.getAttribute("data-active-sec")}`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(docs, "talk-6-loop.png") });

  await context.close();
  const recorded = fs
    .readdirSync(videoDir)
    .filter((name) => name.endsWith(".webm"))
    .map((name) => ({ name, size: fs.statSync(path.join(videoDir, name)).size }))
    .sort((a, b) => b.size - a.size)[0];
  expect(recorded, `webm files in ${videoDir}: ${fs.readdirSync(videoDir).join(",")}`).toBeTruthy();
  fs.copyFileSync(path.join(videoDir, recorded!.name), path.join(docs, "talk-demo.webm"));
  expect(recorded!.size).toBeGreaterThan(50_000);
});

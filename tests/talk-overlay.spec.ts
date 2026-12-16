import { expect, test } from "@playwright/test";
import { launchExtension, triggerBurn, waitForApi, waitForTalk } from "./extension.ts";

test("fixture: burn, chapters, search, seek, loop", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4373/ted-talk.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  await page.locator("video").evaluate(async (video: HTMLVideoElement) => {
    if (video.readyState < 1) {
      await new Promise<void>((resolve) => {
        video.addEventListener("loadedmetadata", () => resolve(), { once: true });
      });
    }
    await video.play().catch(() => undefined);
    video.pause();
  });
  await triggerBurn(page);

  const host = await waitForTalk(page);
  await expect(host.locator(".talk-search-input")).toBeVisible();
  const chapters = host.locator(".talk-chapter");
  if ((await chapters.count()) === 0) {
    await expect(host.locator(".talk-skeleton").first()).toBeVisible();
    await expect(host.locator(".talk-clip")).toHaveCount(0);
  }
  await expect.poll(async () => chapters.count()).toBeGreaterThan(0);
  const streamingAtFirst = await host.getAttribute("data-streaming");
  const firstMs = Number(await host.getAttribute("data-first-chapter-ms") ?? "0");
  expect(firstMs).toBeGreaterThan(0);
  await expect(host).toHaveAttribute("data-streaming", "false", { timeout: 25_000 });
  await expect.poll(async () => chapters.count()).toBeGreaterThan(1);
  await expect(host.locator(".talk-clip")).toBeVisible();
  await expect(host.locator(".talk-skeleton")).toHaveCount(0);
  const totalMs = Number(await host.getAttribute("data-stream-ms") ?? "0");
  expect(totalMs).toBeGreaterThanOrEqual(firstMs);
  expect(streamingAtFirst === "true" || firstMs < totalMs).toBe(true);
  const last = chapters.last();
  const box = await last.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(800);

  const search = host.locator(".talk-search-input");
  await search.fill("power pose");
  await expect.poll(async () => Number(await host.getAttribute("data-hits") ?? "0")).toBeGreaterThan(0);
  await expect(host.locator(".talk-hit mark").first()).toContainText(/power pose/i);

  await host.locator(".talk-chapter").nth(1).evaluate((el: HTMLElement) => el.click());
  await expect.poll(async () => Number(await host.getAttribute("data-seek-sec") ?? "0")).toBeGreaterThan(1);
  const seekSec = Number(await host.getAttribute("data-seek-sec"));
  expect(seekSec).toBeGreaterThan(1);
  await expect.poll(async () => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(seekSec - 2);
  const afterSeek = await page.locator("video").evaluate((video: HTMLVideoElement) => ({ t: video.currentTime, paused: video.paused }));
  expect(Math.abs(afterSeek.t - seekSec)).toBeLessThanOrEqual(2);
  expect(afterSeek.paused).toBe(false);
  await expect.poll(async () => Number(await host.getAttribute("data-active-sec") ?? "-1")).toBeCloseTo(seekSec, 1);

  await host.locator(".talk-clip").evaluate((el: HTMLElement) => el.click());
  await expect(host).toHaveAttribute("data-looping", "true");
  const loopStart = Number(await host.getAttribute("data-loop-start"));
  const loopEnd = Number(await host.getAttribute("data-loop-end"));
  expect(loopEnd).toBeGreaterThan(loopStart);
  await page.locator("video").evaluate((video: HTMLVideoElement, end: number) => {
    video.currentTime = end + 0.05;
  }, loopEnd);
  await expect.poll(async () => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeLessThan(loopEnd);
  await expect.poll(async () => Number(await host.getAttribute("data-active-sec") ?? "-1")).toBeCloseTo(loopStart, 1);

  await context.close();
});

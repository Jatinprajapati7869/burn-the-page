import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchExtension, triggerBurn, waitForApi, waitForTalk } from "./extension.ts";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../docs");

test("record the demo GIF of burn, chapters, search, seek, unburn", async () => {
  const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), "btp-talk-frames-"));
  let index = 0;
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4373/ted-talk.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);

  const snap = async () => {
    const file = path.join(frameDir, `f${String(index).padStart(3, "0")}.png`);
    await page.screenshot({ path: file });
    index += 1;
  };
  const pulse = async (ms: number, interval = 160) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      await snap();
      await page.waitForTimeout(interval);
    }
  };

  await snap();
  await triggerBurn(page);
  await pulse(1800);
  const host = await waitForTalk(page);
  await expect(host).toHaveAttribute("data-streaming", "false", { timeout: 25_000 });
  await pulse(600);
  await host.locator(".talk-search-input").fill("power pose");
  await expect.poll(async () => Number(await host.getAttribute("data-hits") ?? "0")).toBeGreaterThan(0);
  await pulse(700);
  await host.locator(".talk-chapter").nth(1).evaluate((el: HTMLElement) => el.click());
  await pulse(800);
  await host.locator(".talk-clip").evaluate((el: HTMLElement) => el.click());
  await pulse(900);
  await context.close();

  expect(index).toBeGreaterThan(12);
  fs.mkdirSync(docs, { recursive: true });
  const gif = path.join(docs, "demo.gif");
  const webm = path.join(docs, "demo.webm");
  execFileSync("ffmpeg", [
    "-y",
    "-framerate",
    "6",
    "-i",
    path.join(frameDir, "f%03d.png"),
    "-vf",
    "scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse",
    gif,
  ]);
  execFileSync("ffmpeg", [
    "-y",
    "-framerate",
    "6",
    "-i",
    path.join(frameDir, "f%03d.png"),
    "-c:v",
    "libvpx-vp9",
    "-b:v",
    "0",
    "-crf",
    "32",
    "-pix_fmt",
    "yuv420p",
    webm,
  ]);
  expect(fs.statSync(gif).size).toBeGreaterThan(20_000);
});

import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { waitForEasyMode } from "./easy-mode.ts";
import { launchExtension, trapSubmit, triggerBurn, waitForApi } from "./extension.ts";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../docs");

test("record the demo GIF of burn → Easy Mode → fill → unburn", async () => {
  const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), "btp-frames-"));
  let index = 0;
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/gov-utility.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  await trapSubmit(page);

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
  const host = await waitForEasyMode(page);
  await pulse(500);
  await step(page, snap, async () => {
    await host.locator(".easy-pick", { hasText: "Domestic" }).click();
  });
  await host.locator(".easy-next").click();
  await step(page, snap, async () => {
    await host.locator(".easy-input").fill("Anita Sharma");
  });
  await host.locator(".easy-next").click();
  await step(page, snap, async () => {
    await host.locator(".easy-input").fill("9876543210");
  });
  await host.locator(".easy-next").click();
  await step(page, snap, async () => {
    await host.locator(".easy-input").fill("anita.sharma@example.com");
  });
  await host.locator(".easy-next").click();
  await step(page, snap, async () => {
    await host.locator(".easy-pick", { hasText: "Pune" }).click();
  });
  await host.locator(".easy-next").click();
  await step(page, snap, async () => {
    await host.locator(".easy-toggle").click();
  });
  await host.locator(".easy-apply").click();
  await expect(host.locator(".easy-handoff")).toBeVisible();
  await pulse(900);
  await host.locator(".easy-chrome .easy-unburn").click();
  await expect(host).toHaveClass(/peek/);
  await pulse(1100);
  await context.close();

  expect(index).toBeGreaterThan(16);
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

async function step(page: Page, snap: () => Promise<void>, act: () => Promise<void>): Promise<void> {
  await page.waitForTimeout(280);
  await snap();
  await act();
  await page.waitForTimeout(380);
  await snap();
}

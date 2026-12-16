import { chromium, type BrowserContext, type Page } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

export async function launchExtension(opts?: { videoDir?: string }): Promise<BrowserContext> {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "btp-ext-"));
  return chromium.launchPersistentContext(userDataDir, {
    headless: false,
    viewport: { width: 1280, height: 800 },
    recordVideo: opts?.videoDir ? { dir: opts.videoDir, size: { width: 1280, height: 800 } } : undefined,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      `--disable-extensions-except=${dist}`,
      `--load-extension=${dist}`,
    ],
  });
}

export async function setExtensionSettings(
  context: BrowserContext,
  settings: Record<string, string>,
): Promise<void> {
  let worker = context.serviceWorkers()[0];
  if (!worker) worker = await context.waitForEvent("serviceworker", { timeout: 20_000 });
  await worker.evaluate(async (next) => {
    await chrome.storage.local.set(next);
  }, settings);
}

export async function triggerBurn(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.postMessage({ source: "burn-the-talk", id: "demo", type: "BURN" }, "*");
  });
}

export async function waitForApi(page: Page): Promise<void> {
  await page.waitForFunction(() => Boolean(window.__BURN_THE_TALK__ || window.__BURN_THE_PAGE__), undefined, { timeout: 20_000 });
}

export async function waitForTalk(page: Page) {
  const host = page.locator("#burn-the-talk-host");
  await host.waitFor({ state: "visible", timeout: 25_000 });
  return host;
}

export async function trapSubmit(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.__BURN_SUBMIT_COUNT__ = 0;
    document.addEventListener(
      "submit",
      (event) => {
        window.__BURN_SUBMIT_COUNT__ = (window.__BURN_SUBMIT_COUNT__ ?? 0) + 1;
        event.preventDefault();
      },
      true,
    );
  });
}

export async function extractOn(page: Page) {
  return page.evaluate(() => {
    const api = window.__BURN_THE_PAGE__;
    if (!api) throw new Error("missing __BURN_THE_PAGE__");
    return api.extract();
  });
}

export async function fillOn(page: Page, values: Record<string, string | boolean>) {
  return page.evaluate((next) => {
    const api = window.__BURN_THE_PAGE__;
    if (!api) throw new Error("missing __BURN_THE_PAGE__");
    return api.fill(next);
  }, values);
}

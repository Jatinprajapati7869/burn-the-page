import { createParser } from "@openuidev/react-lang";
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateEasyLang } from "../src/openui/generator.ts";
import { easyLibrary } from "../src/openui/library.tsx";
import { streamChatCompletions } from "../src/llm/openai-stream.ts";
import { extractOn, launchExtension, setExtensionSettings, triggerBurn, waitForApi } from "./extension.ts";

const langFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "fixtures/recorded-stream.lang");

test("mock SSE replays a recorded OpenUI Lang stream", async () => {
  const lengths: number[] = [];
  const text = await streamChatCompletions({
    baseUrl: "http://127.0.0.1:4180/v1",
    apiKey: "sk-mock",
    model: "mock",
    messages: [{ role: "user", content: "Build Easy Mode" }],
    onChunk: (acc) => lengths.push(acc.length),
  });
  expect(text).toContain("root = EasyPage");
  expect(text).toContain("@ApplyFill()");
  expect(lengths.length).toBeGreaterThan(3);
  expect(lengths[0]).toBeLessThan(lengths[lengths.length - 1] ?? 0);
  const parser = createParser(easyLibrary.toJSONSchema(), easyLibrary.root);
  const parsed = parser.parse(text);
  expect(parsed.root?.typeName).toBe("EasyPage");
});

test("extension streams Lang from the mock LLM when a key is set", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/gov-utility.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  const extraction = await extractOn(page);
  fs.writeFileSync(langFile, generateEasyLang(extraction));
  await setExtensionSettings(context, {
    apiKey: "sk-mock",
    baseUrl: "http://127.0.0.1:4180/v1",
    model: "mock",
  });
  await triggerBurn(page);
  const host = page.locator("#burn-the-page-host");
  await expect(host).toBeVisible({ timeout: 25_000 });
  await expect.poll(async () => Number(await host.getAttribute("data-lang-chars") ?? "0")).toBeGreaterThan(40);
  await expect(host).toHaveAttribute("data-streaming", "false", { timeout: 20_000 });
  await expect(host.locator(".easy-progress")).toBeVisible();
  await context.close();
});

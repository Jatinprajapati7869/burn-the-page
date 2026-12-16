import { createParser } from "@openuidev/react-lang";
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateTalkLang } from "../src/openui/talk-generator.ts";
import { talkLibrary } from "../src/openui/talk-library.tsx";
import { deltaFromSseLine, streamChatCompletions, stripFences } from "../src/llm/openai-stream.ts";
import { launchExtension, setExtensionSettings, triggerBurn, waitForApi, waitForTalk } from "./extension.ts";

const langFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "fixtures/recorded-stream.lang");

test("mock SSE replays a recorded OpenUI Lang stream", async () => {
  const extraction = {
    url: "http://fixture",
    title: "Fixture talk",
    durationSec: 30,
    source: "fixture" as const,
    lines: [
      { startSec: 2, text: "life hack" },
      { startSec: 8, text: "Number 10" },
      { startSec: 15, text: "nonverbals" },
      { startSec: 20, text: "power pose" },
    ],
  };
  fs.writeFileSync(langFile, generateTalkLang(extraction));
  const lengths: number[] = [];
  const text = await streamChatCompletions({
    baseUrl: "http://127.0.0.1:4180/v1",
    apiKey: "sk-mock",
    model: "mock",
    messages: [{ role: "user", content: "Build TalkStrip" }],
    onChunk: (acc) => lengths.push(acc.length),
  });
  expect(text).toContain("root = TalkStrip");
  expect(text).toContain("@Seek(");
  expect(lengths.length).toBeGreaterThan(3);
  expect(lengths[0]).toBeLessThan(lengths[lengths.length - 1] ?? 0);
  const parser = createParser(talkLibrary.toJSONSchema(), talkLibrary.root);
  const parsed = parser.parse(text);
  expect(parsed.root?.typeName).toBe("TalkStrip");
});

test("extension streams Lang from the mock LLM when a key is set", async () => {
  const context = await launchExtension();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/ted-talk.html", { waitUntil: "domcontentloaded" });
  await waitForApi(page);
  await setExtensionSettings(context, {
    apiKey: "sk-mock",
    baseUrl: "http://127.0.0.1:4180/v1",
    model: "mock",
  });
  await triggerBurn(page);
  const host = await waitForTalk(page);
  await expect.poll(async () => Number(await host.getAttribute("data-lang-chars") ?? "0")).toBeGreaterThan(40);
  await expect(host).toHaveAttribute("data-streaming", "false", { timeout: 20_000 });
  await expect(host.locator(".talk-chapter").first()).toBeVisible();
  await context.close();
});

test("thinking parts and think blocks never become Lang", () => {
  const thinking = `data: ${JSON.stringify({
    choices: [{ delta: { content: [{ type: "thinking", thinking: [{ type: "text", text: "Let me plan" }] }] } }],
  })}`;
  expect(deltaFromSseLine(thinking)).toBe("");
  const mixed = `data: ${JSON.stringify({
    choices: [{ delta: { content: [{ type: "thinking", thinking: [] }, { type: "text", text: "root = TalkStrip" }] } }],
  })}`;
  expect(deltaFromSseLine(mixed)).toBe("root = TalkStrip");
  expect(deltaFromSseLine(`data: ${JSON.stringify({ choices: [{ delta: { content: "title = \"x\"" } }] })}`)).toBe('title = "x"');
  expect(stripFences("<think>plan</think>\nroot = TalkStrip(a)\n")).toBe("root = TalkStrip(a)\n");
  expect(stripFences("<think>still thinking")).toBe("");
  expect(stripFences("Here is the panel:\n```\nroot = TalkStrip(a)\n```")).toBe("root = TalkStrip(a)\n");
});

test("reasoning_effort is sent only when set, and dropped if the provider rejects it", async () => {
  const bodies: Array<Record<string, unknown>> = [];
  const sse = 'data: {"choices":[{"delta":{"content":"root = TalkStrip(a)"}}]}\n\ndata: [DONE]\n\n';
  const fakeFetch = (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    bodies.push(body);
    if (body.reasoning_effort === "high" && bodies.length === 1 && rejectOnce) {
      return new Response(JSON.stringify({ message: "reasoning_effort not supported" }), { status: 400 });
    }
    return new Response(sse, { status: 200, headers: { "content-type": "text/event-stream" } });
  }) as unknown as typeof fetch;
  let rejectOnce = false;
  const base = { baseUrl: "https://example.test/v1", apiKey: "k", model: "m", messages: [], onChunk: () => {} };
  await streamChatCompletions({ ...base, fetchImpl: fakeFetch });
  expect(bodies[0]).not.toHaveProperty("reasoning_effort");
  bodies.length = 0;
  await streamChatCompletions({ ...base, reasoningEffort: "high", fetchImpl: fakeFetch });
  expect(bodies[0]?.reasoning_effort).toBe("high");
  bodies.length = 0;
  rejectOnce = true;
  const text = await streamChatCompletions({ ...base, reasoningEffort: "high", fetchImpl: fakeFetch });
  expect(bodies.length).toBe(2);
  expect(bodies[1]).not.toHaveProperty("reasoning_effort");
  expect(text).toContain("root = TalkStrip");
});

import { generateEasyLang } from "./generator.ts";
import { systemPromptFor } from "./prompt.ts";
import type { Extraction } from "../engine/types.ts";
import { loadSettings } from "../settings.ts";

export async function generatePanelLang(extraction: Extraction): Promise<string> {
  const settings = await loadSettings();
  if (!settings.apiKey) return generateEasyLang(extraction);
  try {
    return await completeOpenAi(extraction, settings);
  } catch {
    return generateEasyLang(extraction);
  }
}

async function completeOpenAi(
  extraction: Extraction,
  settings: { apiKey: string; baseUrl: string; model: string },
): Promise<string> {
  const url = `${settings.baseUrl.replace(/\/$/, "")}/chat/completions`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      temperature: 0,
      messages: [
        { role: "system", content: systemPromptFor(extraction) },
        {
          role: "user",
          content: "Build Easy Mode for this page. Output OpenUI Lang only.",
        },
      ],
    }),
  });
  if (!response.ok) throw new Error(`model HTTP ${response.status}`);
  const body = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = body.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("empty model response");
  return stripFences(content);
}

function stripFences(text: string): string {
  const fenced = text.match(/```(?:openui|lang)?\s*([\s\S]*?)```/i);
  return (fenced?.[1] ?? text).trim() + "\n";
}

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type StreamChatArgs = {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  onChunk: (accumulated: string) => void;
  reasoningEffort?: string;
  fetchImpl?: typeof fetch;
};

export async function streamChatCompletions(args: StreamChatArgs): Promise<string> {
  const fetchImpl = args.fetchImpl ?? fetch;
  const url = `${args.baseUrl.replace(/\/$/, "")}/chat/completions`;
  const body: Record<string, unknown> = {
    model: args.model,
    temperature: 0,
    stream: true,
    messages: args.messages,
  };
  const effort = args.reasoningEffort?.trim();
  if (effort) body.reasoning_effort = effort;
  const send = () =>
    fetchImpl(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${args.apiKey}`,
      },
      body: JSON.stringify(body),
    });
  let response = await send();
  if (!response.ok && effort && (response.status === 400 || response.status === 422)) {
    const detail = await response.text().catch(() => "");
    if (/reasoning/i.test(detail)) {
      delete body.reasoning_effort;
      response = await send();
    }
  }
  if (!response.ok) throw new Error(`model HTTP ${response.status}`);
  if (!response.body) throw new Error("model response missing body");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let accumulated = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";
    for (const line of parts) {
      const delta = deltaFromSseLine(line);
      if (delta === null) continue;
      accumulated += delta;
      args.onChunk(stripFences(accumulated));
    }
  }
  if (buffer.trim()) {
    const delta = deltaFromSseLine(buffer);
    if (delta) accumulated += delta;
  }
  const text = stripFences(accumulated);
  if (!text.trim()) throw new Error("empty model stream");
  args.onChunk(text);
  return text;
}

type ContentPart = string | { type?: string; text?: string };

// Reasoning models can send thinking as content parts like
// [{ type: "thinking", thinking: [...] }]. Only plain text is Lang.
export function textFromContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  let out = "";
  for (const part of content as ContentPart[]) {
    if (typeof part === "string") out += part;
    else if (part && typeof part === "object" && (part.type === undefined || part.type === "text") && typeof part.text === "string") {
      out += part.text;
    }
  }
  return out;
}

export function deltaFromSseLine(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return null;
  const payload = trimmed.slice(5).trim();
  if (!payload || payload === "[DONE]") return null;
  try {
    const json = JSON.parse(payload) as {
      choices?: Array<{ delta?: { content?: unknown }; message?: { content?: unknown } }>;
    };
    const choice = json.choices?.[0];
    return textFromContent(choice?.delta?.content) || textFromContent(choice?.message?.content);
  } catch {
    return null;
  }
}

// Drop <think>...</think> blocks, and an unclosed <think> while it is still streaming.
export function stripThinkBlocks(text: string): string {
  let out = text.replace(/<think>[\s\S]*?<\/think>/gi, "");
  const open = out.search(/<think>/i);
  if (open >= 0) out = out.slice(0, open);
  return out;
}

export function stripFences(text: string): string {
  const cleaned = stripThinkBlocks(text);
  const fenced = cleaned.match(/```(?:openui|lang)?\s*([\s\S]*?)```/i);
  let inner = (fenced?.[1] ?? cleaned).trim();
  if (!fenced) {
    // Drop prose before the first statement when a model adds an intro line.
    const start = inner.search(/^(?:root|[A-Za-z_][A-Za-z0-9_]*)\s*=/m);
    if (start > 0) inner = inner.slice(start).trim();
  }
  return inner ? `${inner}\n` : "";
}

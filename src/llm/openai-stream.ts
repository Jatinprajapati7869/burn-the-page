export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type StreamChatArgs = {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  onChunk: (accumulated: string) => void;
  fetchImpl?: typeof fetch;
};

export async function streamChatCompletions(args: StreamChatArgs): Promise<string> {
  const fetchImpl = args.fetchImpl ?? fetch;
  const url = `${args.baseUrl.replace(/\/$/, "")}/chat/completions`;
  const response = await fetchImpl(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${args.apiKey}`,
    },
    body: JSON.stringify({
      model: args.model,
      temperature: 0,
      stream: true,
      messages: args.messages,
    }),
  });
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

export function deltaFromSseLine(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return null;
  const payload = trimmed.slice(5).trim();
  if (!payload || payload === "[DONE]") return null;
  try {
    const json = JSON.parse(payload) as {
      choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }>;
    };
    return json.choices?.[0]?.delta?.content ?? json.choices?.[0]?.message?.content ?? "";
  } catch {
    return null;
  }
}

export function stripFences(text: string): string {
  const fenced = text.match(/```(?:openui|lang)?\s*([\s\S]*?)```/i);
  const inner = (fenced?.[1] ?? text).trim();
  return inner ? `${inner}\n` : "";
}

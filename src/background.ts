import { streamChatCompletions, type ChatMessage } from "./llm/openai-stream.ts";
import { loadSettings } from "./settings.ts";

function sendToTab(tabId: number, message: { type: string }): void {
  void chrome.tabs.sendMessage(tabId, message).catch(() => undefined);
}

chrome.commands.onCommand.addListener((command) => {
  if (command !== "burn-the-talk" && command !== "burn-the-page") return;
  void chrome.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
    const id = tabs[0]?.id;
    if (id === undefined) return;
    sendToTab(id, { type: "BURN" });
  });
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.id === undefined) return;
  sendToTab(tab.id, { type: "BURN" });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== "object" || !("type" in message)) return;
  if (message.type === "CAPTURE") {
    const windowId = sender.tab?.windowId;
    const shot =
      windowId === undefined
        ? chrome.tabs.captureVisibleTab({ format: "jpeg", quality: 82 })
        : chrome.tabs.captureVisibleTab(windowId, { format: "jpeg", quality: 82 });
    void shot
      .then((dataUrl) => sendResponse({ ok: true, dataUrl }))
      .catch((err: unknown) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }
});

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "burn-llm") return;
  port.onMessage.addListener((msg: { type?: string; messages?: ChatMessage[] }) => {
    const messages = msg.messages;
    if (msg.type !== "start" || !messages) return;
    void (async () => {
      try {
        const settings = await loadSettings();
        if (!settings.apiKey) {
          port.postMessage({ type: "error", error: "no-key" });
          return;
        }
        const text = await streamChatCompletions({
          baseUrl: settings.baseUrl,
          apiKey: settings.apiKey,
          model: settings.model,
          messages,
          reasoningEffort: settings.reasoningEffort,
          onChunk: (acc) => port.postMessage({ type: "chunk", text: acc }),
        });
        port.postMessage({ type: "done", text });
      } catch (err) {
        port.postMessage({ type: "error", error: String(err) });
      }
    })();
  });
});

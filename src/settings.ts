export type ModelSettings = {
  apiKey: string;
  baseUrl: string;
  model: string;
  reasoningEffort: string;
};

const DEFAULTS: ModelSettings = {
  apiKey: "",
  baseUrl: "https://api.mistral.ai/v1",
  model: "deepseek-v4-1-flash-1017",
  reasoningEffort: "high",
};

export async function loadSettings(): Promise<ModelSettings> {
  const stored = await chrome.storage.local.get(["apiKey", "baseUrl", "model", "reasoningEffort"]);
  return {
    apiKey: typeof stored.apiKey === "string" ? stored.apiKey : DEFAULTS.apiKey,
    baseUrl: typeof stored.baseUrl === "string" && stored.baseUrl ? stored.baseUrl : DEFAULTS.baseUrl,
    model: typeof stored.model === "string" && stored.model ? stored.model : DEFAULTS.model,
    reasoningEffort:
      typeof stored.reasoningEffort === "string" && stored.reasoningEffort.trim()
        ? stored.reasoningEffort.trim()
        : DEFAULTS.reasoningEffort,
  };
}

export async function saveSettings(settings: ModelSettings): Promise<void> {
  await chrome.storage.local.set({
    apiKey: settings.apiKey.trim(),
    baseUrl: settings.baseUrl.trim() || DEFAULTS.baseUrl,
    model: settings.model.trim() || DEFAULTS.model,
    reasoningEffort: settings.reasoningEffort.trim(),
  });
}

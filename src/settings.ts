export type ModelSettings = {
  apiKey: string;
  baseUrl: string;
  model: string;
};

const DEFAULTS: ModelSettings = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
};

export async function loadSettings(): Promise<ModelSettings> {
  const stored = await chrome.storage.local.get(["apiKey", "baseUrl", "model"]);
  return {
    apiKey: typeof stored.apiKey === "string" ? stored.apiKey : DEFAULTS.apiKey,
    baseUrl: typeof stored.baseUrl === "string" && stored.baseUrl ? stored.baseUrl : DEFAULTS.baseUrl,
    model: typeof stored.model === "string" && stored.model ? stored.model : DEFAULTS.model,
  };
}

export async function saveSettings(settings: ModelSettings): Promise<void> {
  await chrome.storage.local.set({
    apiKey: settings.apiKey.trim(),
    baseUrl: settings.baseUrl.trim() || DEFAULTS.baseUrl,
    model: settings.model.trim() || DEFAULTS.model,
  });
}

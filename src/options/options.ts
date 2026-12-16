import { loadSettings, saveSettings } from "../settings.ts";

const apiKey = document.getElementById("apiKey") as HTMLInputElement;
const baseUrl = document.getElementById("baseUrl") as HTMLInputElement;
const model = document.getElementById("model") as HTMLInputElement;
const reasoningEffort = document.getElementById("reasoningEffort") as HTMLInputElement;
const status = document.getElementById("status") as HTMLParagraphElement;
const form = document.getElementById("form") as HTMLFormElement;

void loadSettings().then((settings) => {
  apiKey.value = settings.apiKey;
  baseUrl.value = settings.baseUrl;
  model.value = settings.model;
  reasoningEffort.value = settings.reasoningEffort;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  void saveSettings({
    apiKey: apiKey.value,
    baseUrl: baseUrl.value,
    model: model.value,
    reasoningEffort: reasoningEffort.value,
  }).then(() => {
    status.textContent = "Saved on this device. The key never leaves Chrome storage.";
  });
});

export function speakText(text: string, hindi: boolean): void {
  if (!text.trim() || typeof window.speechSynthesis === "undefined") return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  if (hindi) {
    utterance.lang = "hi-IN";
    utterance.voice = pickVoice(voices, ["hi-IN", "hi", "en-IN"]) ?? null;
    if (!utterance.voice || !/^hi/i.test(utterance.voice.lang)) {
      utterance.lang = utterance.voice?.lang.startsWith("en-IN") ? "en-IN" : utterance.lang;
    }
  } else {
    utterance.lang = "en-IN";
    utterance.voice = pickVoice(voices, ["en-IN", "en"]) ?? null;
  }
  const host = document.getElementById("burn-the-page-host");
  host?.setAttribute("data-spoken", text);
  host?.setAttribute("data-speak-lang", utterance.lang);
  window.speechSynthesis.speak(utterance);
}

function pickVoice(voices: SpeechSynthesisVoice[], langs: string[]): SpeechSynthesisVoice | undefined {
  for (const lang of langs) {
    const exact = voices.find((voice) => voice.lang === lang);
    if (exact) return exact;
    const prefix = voices.find((voice) => voice.lang.toLowerCase().startsWith(lang.toLowerCase()));
    if (prefix) return prefix;
  }
  return undefined;
}

export function warmVoices(): void {
  if (typeof window.speechSynthesis === "undefined") return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    window.speechSynthesis.getVoices();
  }, { once: true });
}

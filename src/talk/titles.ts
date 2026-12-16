const FILLER = /^(so|and|but|um|uh|okay|ok|well|like|you know|i|we|they|it|this|that|can you|do you|how|what)\b[,\s:]*/i;
const VAGUE = /^(it feels|this is|that is|there is|this matters|can you|how we|what if|the thing|a thing|this talk|the talk)\b/i;

export function tightenTitle(raw: string, cue: string): string {
  const cueText = cue.replace(/\s+/g, " ").replace(/^\w+:\s*/, "").trim();
  let title = raw.replace(/\s+/g, " ").trim();
  while (FILLER.test(title)) title = title.replace(FILLER, "").trim();
  title = title.replace(/[.,;:]+$/g, "").trim();
  const titleKey = title.toLowerCase();
  const cueKey = cueText.toLowerCase();
  const clippedCopy = titleKey.length > 0 && cueKey.startsWith(titleKey) && cueKey.length > titleKey.length + 10;
  const words = title.split(" ").filter(Boolean);
  const thin = words.length === 0 || (words.length === 1 && words[0]!.length < 5);
  if (!title || clippedCopy || VAGUE.test(title) || thin || words.length > 8) {
    return editorTitle(cueText);
  }
  return words.slice(0, 6).join(" ");
}

function editorTitle(cue: string): string {
  let text = cue.replace(/\s+/g, " ").trim();
  while (FILLER.test(text)) text = text.replace(FILLER, "").trim();
  const words = text.split(" ").filter(Boolean).slice(0, 5);
  while (words.length > 2 && /^(a|an|the|of|to|and|or|for)$/i.test(words[words.length - 1]!)) words.pop();
  const out = words.join(" ").replace(/[.,;:]+$/g, "");
  if (!out) return cue.slice(0, 42).trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}

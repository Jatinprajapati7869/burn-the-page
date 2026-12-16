import { easyLibrary } from "./library.tsx";
import type { Extraction } from "../engine/types.ts";
import { askedInEasyMode } from "../engine/extract.ts";

export function systemPromptFor(extraction: Extraction): string {
  const catalog = extraction.fields
    .filter(askedInEasyMode)
    .map((field) => {
      const opts = field.options.length ? ` options=${JSON.stringify(field.options.slice(0, 12))}` : "";
      return `- id=${field.id} kind=${field.kind} required=${field.required} label=${JSON.stringify(field.label)}${opts}`;
    })
    .join("\n");

  return easyLibrary.prompt({
    preamble: "You output only OpenUI Lang for Burn the Page Easy Mode. No markdown. No explanation.",
    additionalRules: [
      "Use extraction field ids as EasyText/EasyPick/EasyToggle/EasySelect name values.",
      "Copy each id exactly, character for character, from the Fields list. Never rename, translate, or invent a name. A wrong name means the answer never reaches the real form.",
      "Include every field in the Fields list once, unless it is OTP, captcha, or Submit.",
      "One question per child of EasyPage. Skip OTP, captcha, and Submit.",
      "Prefer Hindi labels in labelHi when the page looks Indian.",
      "root = EasyPage(...) must be the first statement so the shell streams in first.",
      `Fields:\n${catalog || "(none)"}`,
    ],
    examples: [
      `root = EasyPage(title, subtitle, [nameField, handoff], bar)
title = "Admission"
subtitle = "Easy Mode"
nameField = EasyText("fullName", "Full name", "पूरा नाम", "Your name", true)
handoff = EasyNote("We never submit. Finish captcha and Submit yourself.")
bar = EasyBar("Fill the real form", "Not now", @ApplyFill(), @Dismiss())`,
    ],
    toolCalls: false,
    bindings: false,
    builtinFunctions: false,
  });
}

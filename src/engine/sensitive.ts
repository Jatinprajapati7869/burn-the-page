import type { BlockReason } from "./types.ts";

const OTP_RE =
  /\b(otp|o\.?t\.?p|one[-\s]?time|2fa|mfa|verification[\s-]?code|auth(?:entication)?[\s-]?code)\b/i;
const CAPTCHA_RE =
  /\b(captcha|recaptcha|hcaptcha|turnstile|g-recaptcha|cf-turnstile|h-captcha)\b/i;
const SUBMIT_RE = /\b(submit|apply now|pay now|register now|create account)\b/i;

export function blockReasonFor(el: HTMLElement): BlockReason | null {
  const input = el as HTMLInputElement;
  const type = (input.type ?? el.getAttribute("type") ?? "").toLowerCase();
  const autocomplete = (input.autocomplete ?? el.getAttribute("autocomplete") ?? "").toLowerCase();
  const hay = [
    input.name,
    input.id,
    el.getAttribute("aria-label"),
    el.getAttribute("placeholder"),
    el.className,
    type,
    autocomplete,
  ]
    .filter(Boolean)
    .join(" ");

  if (type === "hidden") return "hidden";
  if (type === "file") return "file";
  if (type === "submit" || type === "image") return "submit";
  if (el.tagName === "BUTTON") {
    const buttonType = (el as HTMLButtonElement).type || "submit";
    if (buttonType === "submit" || SUBMIT_RE.test(el.textContent ?? "")) return "submit";
  }

  if (
    autocomplete.includes("one-time-code") ||
    OTP_RE.test(hay) ||
    isOtpDigitBox(input, type)
  ) {
    return "otp";
  }

  if (CAPTCHA_RE.test(hay) || el.closest("[class*='captcha' i], [id*='captcha' i], .g-recaptcha, iframe[src*='recaptcha']") !== null) {
    return "captcha";
  }

  return null;
}

function isOtpDigitBox(input: HTMLInputElement, type: string): boolean {
  if (type !== "text" && type !== "tel" && type !== "number" && type !== "password") return false;
  const max = Number(input.maxLength);
  if (max !== 1) return false;
  const name = input.name || "";
  if (name.includes("otp") || name.includes("otpValue") || /digit[-_]?\d/i.test(input.id)) return true;
  return false;
}

export function isFillableControl(el: Element): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  const tag = el.tagName;
  if (tag === "SELECT" || tag === "TEXTAREA") return true;
  if (tag !== "INPUT") return false;
  const type = ((el as HTMLInputElement).type || "text").toLowerCase();
  return ![
    "hidden",
    "submit",
    "button",
    "reset",
    "image",
    "file",
    "color",
    "range",
  ].includes(type);
}

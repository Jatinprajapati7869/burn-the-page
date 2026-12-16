import { blockReasonFor, isFillableControl } from "./sensitive.ts";
import { uniqueSelector } from "./selectors.ts";
import type { ExtractedField, Extraction, FieldKind, FieldOption } from "./types.ts";

export function extractPage(doc: Document = document): Extraction {
  const controls = collectControls(doc);
  const radioGroups = new Map<string, HTMLInputElement[]>();
  const standalone: Array<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> = [];

  for (const el of controls) {
    if (el instanceof HTMLInputElement && el.type === "radio" && el.name) {
      const group = radioGroups.get(el.name) ?? [];
      group.push(el);
      radioGroups.set(el.name, group);
      continue;
    }
    standalone.push(el);
  }

  const usedIds = new Set<string>();
  const fields: ExtractedField[] = [];

  for (const [name, radios] of radioGroups) {
    const representative = radios[0];
    if (!representative) continue;
    fields.push(fieldFromRadioGroup(representative, radios, usedIds, doc));
  }

  for (const el of standalone) {
    fields.push(fieldFromControl(el, usedIds, doc));
  }

  return {
    url: doc.location?.href ?? "",
    title: doc.title,
    fields,
  };
}

function collectControls(doc: Document): Array<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> {
  return Array.from(doc.querySelectorAll("input, select, textarea"))
    .filter(isFillableControl)
    .filter((el) => !isNoise(el));
}

function isNoise(el: HTMLElement): boolean {
  if (!(el instanceof HTMLSelectElement)) {
    const type = ((el as HTMLInputElement).type || "").toLowerCase();
    if (type === "hidden") return true;
  }
  const name = ((el as HTMLInputElement).name || el.id || "").toLowerCase();
  if (/^(utm_|gclid|fbclid|campaign|npfurl|referrer|_method|_csrf|csrf|uniquekey|saltkey|ivkey)/.test(name)) {
    return true;
  }
  if (/^field_(gclid|utm_|fb_|npf)/.test(name)) return true;
  return false;
}

// True when the control, or a label standing in for a styled radio or checkbox,
// takes up space on the page. Controls in hidden tabs or sections return false.
function isShownToUser(el: HTMLElement): boolean {
  if (hasBox(el)) return true;
  if (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox")) {
    const doc = el.ownerDocument;
    const label = (el.id && doc.querySelector(`label[for="${cssEscapeCompat(el.id)}"]`)) || el.closest("label");
    if (label instanceof HTMLElement && hasBox(label)) return true;
  }
  return false;
}

function hasBox(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 && rect.height < 1) return false;
  const style = el.ownerDocument.defaultView?.getComputedStyle(el);
  return !style || style.visibility !== "hidden";
}

export function askedInEasyMode(field: ExtractedField): boolean {
  return !field.blocked && field.visible !== false;
}

function fieldFromControl(
  el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  usedIds: Set<string>,
  doc: Document,
): ExtractedField {
  const kind = kindOf(el);
  const blocked = blockReasonFor(el);
  return {
    id: uniqueId(el, usedIds),
    selector: uniqueSelector(el, doc),
    label: readLabel(el, doc),
    kind,
    inputType: el instanceof HTMLInputElement ? el.type : el.tagName.toLowerCase(),
    required: isRequired(el),
    options: kind === "select" ? selectOptions(el as HTMLSelectElement) : [],
    blocked: blocked !== null,
    visible: isShownToUser(el),
    ...(blocked ? { blockReason: blocked } : {}),
  };
}

function fieldFromRadioGroup(
  representative: HTMLInputElement,
  radios: HTMLInputElement[],
  usedIds: Set<string>,
  doc: Document,
): ExtractedField {
  const blocked = radios.map(blockReasonFor).find((r) => r !== null) ?? null;
  return {
    id: uniqueId(representative, usedIds),
    selector: uniqueSelector(representative, doc),
    label: readLabel(representative, doc) || humanize(representative.name),
    kind: "radio",
    inputType: "radio",
    required: radios.some(isRequired),
    options: radios.map((r) => ({
      value: r.value,
      label: readLabel(r, doc) || r.value,
    })),
    blocked: blocked !== null,
    visible: radios.some(isShownToUser),
    ...(blocked ? { blockReason: blocked } : {}),
  };
}

function kindOf(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): FieldKind {
  if (el instanceof HTMLSelectElement) return "select";
  if (el instanceof HTMLTextAreaElement) return "textarea";
  if (el.type === "checkbox") return "checkbox";
  if (el.type === "radio") return "radio";
  return "text";
}

function isRequired(el: HTMLElement): boolean {
  const input = el as HTMLInputElement;
  if (input.required) return true;
  if (el.getAttribute("aria-required") === "true") return true;
  const label = readLabel(el, el.ownerDocument);
  return /\*$/.test(label.trim()) || /\brequired\b/i.test(label);
}

function selectOptions(select: HTMLSelectElement): FieldOption[] {
  return Array.from(select.options)
    .filter((opt) => opt.value !== "" && !/^[-–—]*please select/i.test(opt.textContent ?? ""))
    .map((opt) => ({
      value: opt.value,
      label: (opt.textContent ?? opt.value).replace(/\s+/g, " ").trim(),
    }));
}

function uniqueId(
  el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  used: Set<string>,
): string {
  const base = slug(el.id || el.name || readLabel(el, el.ownerDocument) || el.tagName.toLowerCase());
  let id = base || "field";
  let n = 2;
  while (used.has(id)) {
    id = `${base}_${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function slug(raw: string): string {
  const s = raw
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return s || "field";
}

function humanize(raw: string): string {
  return raw
    .replace(/[\[\]_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

function readLabel(el: HTMLElement, doc: Document): string {
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => doc.getElementById(id)?.textContent ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (text) return text;
  }
  const aria = el.getAttribute("aria-label");
  if (aria) return aria.trim();
  if (el.id) {
    const explicit = doc.querySelector(`label[for="${cssEscapeCompat(el.id)}"]`);
    if (explicit) return normalizeLabel(explicit);
  }
  const wrapping = el.closest("label");
  if (wrapping) return normalizeLabel(wrapping);
  const prev = previousLabelish(el);
  if (prev) return prev;
  const placeholder = el.getAttribute("placeholder");
  if (placeholder) return placeholder.trim();
  const name = (el as HTMLInputElement).name;
  return name ? humanize(name) : "";
}

function cssEscapeCompat(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") return CSS.escape(value);
  return value.replace(/"/g, '\\"');
}

function normalizeLabel(node: Element): string {
  const clone = node.cloneNode(true) as HTMLElement;
  for (const nested of clone.querySelectorAll("input, select, textarea, button")) nested.remove();
  return clone.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function previousLabelish(el: HTMLElement): string {
  let node: ChildNode | null = el.previousSibling;
  while (node) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const eln = node as HTMLElement;
      if (["LABEL", "SPAN", "DIV", "TD", "TH", "P", "B", "STRONG"].includes(eln.tagName)) {
        const text = eln.textContent?.replace(/\s+/g, " ").trim() ?? "";
        if (text && text.length < 80) return text;
      }
    }
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.replace(/\s+/g, " ").trim() ?? "";
      if (text && text.length < 80) return text;
    }
    node = node.previousSibling;
  }
  const cell = el.closest("td");
  const row = cell?.parentElement;
  if (cell && row) {
    const idx = Array.from(row.children).indexOf(cell);
    const prevCell = row.children[idx - 1];
    const text = prevCell?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    if (text && text.length < 80) return text;
  }
  return "";
}

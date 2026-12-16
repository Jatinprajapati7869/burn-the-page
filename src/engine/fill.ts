import { querySelectorDeep } from "./selectors.ts";
import type { ExtractedField, FillAttempt, FillReport, FillValue } from "./types.ts";

export async function fillFields(args: {
  document?: Document;
  fields: ExtractedField[];
  values: Record<string, FillValue>;
}): Promise<FillReport> {
  const doc = args.document ?? document;
  const attempts: FillAttempt[] = [];
  let skippedBlocked = 0;

  for (const field of args.fields) {
    if (field.blocked) {
      skippedBlocked += 1;
      continue;
    }
    if (!(field.id in args.values)) continue;
    const value = args.values[field.id];
    if (value === undefined) continue;

    const attempt = fillOne({ doc, field, value });
    attempts.push(attempt);
    await afterHandlers();
  }

  return {
    attempts,
    submitted: false,
    filled: attempts.filter((a) => a.ok).length,
    failed: attempts.filter((a) => !a.ok).length,
    skippedBlocked,
  };
}

function fillOne(args: { doc: Document; field: ExtractedField; value: FillValue }): FillAttempt {
  const el = querySelectorDeep(args.doc, args.field.selector);
  const base = {
    fieldId: args.field.id,
    selector: args.field.selector,
    label: args.field.label,
  };

  if (!(el instanceof HTMLElement)) {
    return { ...base, ok: false, reason: "not-found", before: "", after: "", valid: null };
  }

  const before = readValue(el);
  try {
    switch (args.field.kind) {
      case "checkbox":
        fillCheckbox(el, Boolean(args.value));
        break;
      case "radio":
        fillRadio(el, String(args.value), args.doc);
        break;
      case "select":
        fillSelect(el, String(args.value), args.field);
        break;
      default:
        fillText(el, String(args.value));
    }
  } catch (err) {
    return {
      ...base,
      ok: false,
      reason: err instanceof Error ? err.message : "throw",
      before,
      after: readValue(el),
      valid: validityOf(el),
    };
  }

  const after = readValue(el);
  const ok = valuesMatch(args.field.kind, args.value, after, el);
  return {
    ...base,
    ok,
    reason: ok ? undefined : "value-mismatch",
    before,
    after,
    valid: validityOf(el),
  };
}

function fillText(el: HTMLElement, value: string): void {
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
    throw new Error("not-text-control");
  }
  el.focus();
  setNativeValue(el, value);
  el.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      cancelable: true,
      composed: true,
      data: value,
      inputType: "insertReplacementText",
    }),
  );
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  el.dispatchEvent(new Event("blur", { bubbles: true }));
}

function fillSelect(el: HTMLElement, value: string, field: ExtractedField): void {
  if (!(el instanceof HTMLSelectElement)) throw new Error("not-select");
  const match =
    Array.from(el.options).find((o) => o.value === value) ??
    Array.from(el.options).find((o) => o.textContent?.trim() === value) ??
    Array.from(el.options).find((o) => o.textContent?.trim().toLowerCase() === value.toLowerCase()) ??
    field.options.find((o) => o.label === value || o.value === value);
  const next = match instanceof HTMLOptionElement ? match.value : (match?.value ?? value);
  el.focus();
  const option = Array.from(el.options).find((o) => o.value === next);
  if (option) {
    el.selectedIndex = option.index;
    option.selected = true;
  }
  el.value = next;
  const jquery = jqueryOn(el);
  if (jquery) {
    jquery(el).val(next).trigger("change");
    return;
  }
  el.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
  el.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
  el.blur();
}

type JqEl = {
  val: (value: string) => JqEl;
  trigger: (name: string) => JqEl;
};

function jqueryOn(el: HTMLElement): ((node: HTMLElement) => JqEl) | null {
  const win = el.ownerDocument.defaultView as (Window & { jQuery?: (node: HTMLElement) => JqEl }) | null;
  if (!win || typeof win.jQuery !== "function") return null;
  return win.jQuery;
}

function fillCheckbox(el: HTMLElement, checked: boolean): void {
  if (!(el instanceof HTMLInputElement)) throw new Error("not-checkbox");
  if (el.checked === checked) return;
  el.focus();
  el.click();
  if (el.checked !== checked) {
    setNativeChecked(el, checked);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function fillRadio(el: HTMLElement, value: string, doc: Document): void {
  if (!(el instanceof HTMLInputElement)) throw new Error("not-radio");
  const name = el.name;
  const group = name
    ? Array.from(doc.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${cssName(name)}"]`))
    : [el];
  const target =
    group.find((r) => r.value === value) ??
    group.find((r) => r.id === value) ??
    group.find((r) => (r.labels?.[0]?.textContent ?? "").trim() === value);
  if (!target) throw new Error("radio-option-not-found");
  if (target.checked) return;
  target.click();
  if (!target.checked) {
    setNativeChecked(target, true);
    target.dispatchEvent(new Event("input", { bubbles: true }));
    target.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
  const tracker = (el as unknown as { _valueTracker?: { setValue: (v: string) => void } })._valueTracker;
  tracker?.setValue("");
  if (descriptor?.set) descriptor.set.call(el, value);
  else el.value = value;
}

function setNativeChecked(el: HTMLInputElement, checked: boolean): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked");
  const tracker = (el as unknown as { _valueTracker?: { setValue: (v: string) => void } })._valueTracker;
  tracker?.setValue("");
  if (descriptor?.set) descriptor.set.call(el, checked);
  else el.checked = checked;
}

function readValue(el: HTMLElement): string {
  if (el instanceof HTMLInputElement) {
    if (el.type === "checkbox" || el.type === "radio") return el.checked ? el.value || "true" : "";
    return el.value;
  }
  if (el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) return el.value;
  return el.textContent ?? "";
}

function valuesMatch(kind: ExtractedField["kind"], expected: FillValue, after: string, el: HTMLElement): boolean {
  if (kind === "checkbox") {
    return el instanceof HTMLInputElement && el.checked === Boolean(expected);
  }
  if (kind === "radio") {
    if (el instanceof HTMLInputElement && el.name) {
      const checked = el.ownerDocument.querySelector<HTMLInputElement>(
        `input[type="radio"][name="${cssName(el.name)}"]:checked`,
      );
      return checked?.value === String(expected) || checked?.id === String(expected);
    }
    return after === String(expected);
  }
  if (kind === "select" && el instanceof HTMLSelectElement) {
    if (el.value === String(expected)) return true;
    return Array.from(el.options).some(
      (o) => o.value === el.value && o.textContent?.trim() === String(expected),
    );
  }
  return after === String(expected);
}

function validityOf(el: HTMLElement): boolean | null {
  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
    if (el.getAttribute("aria-invalid") === "true") return false;
    return el.checkValidity();
  }
  return null;
}

function cssName(name: string): string {
  return name.replace(/"/g, '\\"');
}

function afterHandlers(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => setTimeout(resolve, 0));
      return;
    }
    setTimeout(resolve, 0);
  });
}

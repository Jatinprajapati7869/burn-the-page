import type { ExtractedField, Extraction } from "../engine/types.ts";
import { askedInEasyMode } from "../engine/extract.ts";

const HI: Array<[RegExp, string]> = [
  [/name|नाम|applicant/i, "नाम"],
  [/email|ईमेल/i, "ईमेल"],
  [/mobile|phone|contact|मोबाइल/i, "मोबाइल"],
  [/date of birth|dob|जन्म/i, "जन्म तिथि"],
  [/district|जिला/i, "जिला"],
  [/state|राज्य/i, "राज्य"],
  [/city|शहर/i, "शहर"],
  [/gender|sex/i, "लिंग"],
  [/agree|consent|terms/i, "सहमति"],
  [/programme|program|course/i, "पाठ्यक्रम"],
  [/category/i, "श्रेणी"],
  [/first name/i, "पहला नाम"],
  [/middle name/i, "मध्य नाम"],
  [/last name|surname/i, "उपनाम"],
  [/citizen/i, "नागरिक"],
  [/language/i, "भाषा"],
];

export function hindiFor(label: string): string | undefined {
  const hit = HI.find(([re]) => re.test(label));
  return hit?.[1];
}

export function generateEasyLang(extraction: Extraction): string {
  const fields = extraction.fields.filter(askedInEasyMode);
  const stmts: string[] = [];
  const childIds: string[] = [];

  stmts.push(`title = ${quote(shortTitle(extraction.title))}`);
  stmts.push(
    `subtitle = ${quote("One question at a time. We fill the page underneath. OTP and Submit stay yours.")}`,
  );
  stmts.push(`handoff = EasyNote(${quote("Filled your answers — please enter OTP and press Submit yourself")})`);

  for (const field of fields) {
    const id = stmtId(field.id);
    childIds.push(id);
    stmts.push(fieldStatement(id, field));
  }

  childIds.push("handoff");
  stmts.push(`bar = EasyBar("Fill the real form", "Not now", @ApplyFill(), @Dismiss())`);
  stmts.unshift(`root = EasyPage(title, subtitle, [${childIds.join(", ")}], bar)`);

  return stmts.join("\n") + "\n";
}

function fieldStatement(id: string, field: ExtractedField): string {
  const hi = hindiFor(field.label);
  const hiArg = hi ? quote(hi) : "null";
  if (field.kind === "checkbox") {
    return `${id} = EasyToggle(${quote(field.id)}, ${quote(field.label)}, ${hiArg})`;
  }
  if ((field.kind === "radio" || field.kind === "select") && field.options.length > 0) {
    const opts = field.options.slice(0, 24).map((opt) => {
      const optHi = hindiFor(opt.label);
      return `{value: ${quote(opt.value)}, label: ${quote(opt.label)}${optHi ? `, labelHi: ${quote(optHi)}` : ""}}`;
    });
    const comp = field.options.length <= 8 ? "EasyPick" : "EasySelect";
    return `${id} = ${comp}(${quote(field.id)}, ${quote(field.label)}, ${hiArg}, [${opts.join(", ")}])`;
  }
  return `${id} = EasyText(${quote(field.id)}, ${quote(field.label)}, ${hiArg}, ${quote(field.label)}, ${field.required})`;
}

function stmtId(raw: string): string {
  const slug = raw.replace(/[^a-zA-Z0-9_]/g, "_").replace(/^([^a-zA-Z_])/, "_$1");
  return `f_${slug}`.slice(0, 60);
}

function shortTitle(title: string): string {
  const trimmed = title.replace(/\s+/g, " ").trim();
  return trimmed ? trimmed.slice(0, 72) : "This form, in Easy Mode";
}

function quote(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ")}"`;
}

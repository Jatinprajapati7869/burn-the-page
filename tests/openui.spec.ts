import { createParser } from "@openuidev/react-lang";
import { expect, test } from "@playwright/test";
import { generateEasyLang } from "../src/openui/generator.ts";
import { easyLibrary } from "../src/openui/library.tsx";
import type { Extraction } from "../src/engine/types.ts";

test("local generator emits OpenUI Lang that the official parser accepts", () => {
  const extraction: Extraction = {
    url: "https://example.test/form",
    title: "College admission",
    fields: [
      {
        id: "fullName",
        selector: "#fullName",
        label: "Full name",
        kind: "text",
        inputType: "text",
        required: true,
        options: [],
        blocked: false,
      },
      {
        id: "shift",
        selector: "[name=shift]",
        label: "Shift",
        kind: "radio",
        inputType: "radio",
        required: true,
        options: [
          { value: "morning", label: "Morning" },
          { value: "evening", label: "Evening" },
        ],
        blocked: false,
      },
      {
        id: "otp",
        selector: "#otp",
        label: "OTP",
        kind: "text",
        inputType: "text",
        required: false,
        options: [],
        blocked: true,
        blockReason: "otp",
      },
    ],
  };

  const lang = generateEasyLang(extraction);
  expect(lang.startsWith("root = EasyPage(")).toBe(true);
  expect(lang).toContain("@ApplyFill()");
  expect(lang).not.toContain("otp");

  const parser = createParser(easyLibrary.toJSONSchema(), easyLibrary.root);
  const parsed = parser.parse(lang);
  expect(parsed.root?.typeName).toBe("EasyPage");
  const fatal = parsed.meta.errors.filter((err) => err.severity !== "warning");
  expect(fatal, JSON.stringify(parsed.meta.errors)).toEqual([]);
});

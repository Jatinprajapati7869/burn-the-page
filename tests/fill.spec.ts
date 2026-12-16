import { expect, test } from "@playwright/test";
import { extractOn, fillOn, launchExtension, trapSubmit, waitForApi } from "./extension.ts";
import type { ExtractedField, Extraction } from "../src/engine/types.ts";

const LOCAL = "http://127.0.0.1:4173";

type Recipe = {
  match: RegExp;
  value: string | boolean | ((field: ExtractedField) => string | boolean);
};

function pickValues(extraction: Extraction, recipes: Recipe[]): Record<string, string | boolean> {
  const values: Record<string, string | boolean> = {};
  for (const field of extraction.fields) {
    if (field.blocked) continue;
    const recipe = recipes.find((r) => r.match.test(field.label) || r.match.test(field.id) || r.match.test(field.selector));
    if (!recipe) continue;
    values[field.id] = typeof recipe.value === "function" ? recipe.value(field) : recipe.value;
  }
  return values;
}

test.describe("fill engine", () => {
  test("fills a native government-style form and skips OTP, captcha, submit", async () => {
    const context = await launchExtension();
    const page = await context.newPage();
    await page.goto(`${LOCAL}/gov-utility.html`, { waitUntil: "domcontentloaded" });
    await waitForApi(page);
    await trapSubmit(page);

    const extraction = await extractOn(page);
    const otp = extraction.fields.find((f) => f.blockReason === "otp");
    const captcha = extraction.fields.find((f) => f.blockReason === "captcha");
    expect(otp, "OTP must be blocked").toBeTruthy();
    expect(captcha, "captcha must be blocked").toBeTruthy();

    const values = pickValues(extraction, [
      { match: /applicant|name/i, value: "Anita Sharma" },
      { match: /mobile/i, value: "9876543210" },
      { match: /email/i, value: "anita.sharma@example.com" },
      { match: /district/i, value: "PUNE" },
      { match: /connType|connection/i, value: "DOM" },
      { match: /agree/i, value: true },
      { match: /otp/i, value: "123456" },
      { match: /captcha/i, value: "XXXX" },
    ]);

    const report = await fillOn(page, values);
    expect(report.submitted).toBe(false);
    expect(report.filled).toBeGreaterThanOrEqual(5);
    expect(report.failed).toBe(0);

    expect(await page.locator("#applicantName").inputValue()).toBe("Anita Sharma");
    expect(await page.locator("#mobile").inputValue()).toBe("9876543210");
    expect(await page.locator("#email").inputValue()).toBe("anita.sharma@example.com");
    expect(await page.locator("#district").inputValue()).toBe("PUNE");
    expect(await page.locator('input[name="connType"]:checked').inputValue()).toBe("DOM");
    expect(await page.locator("#agree").isChecked()).toBe(true);
    expect(await page.locator("#otp").inputValue()).toBe("");
    expect(await page.locator("#captcha").inputValue()).toBe("");
    expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);
    expect(await page.evaluate(() => (document.getElementById("applicantName") as HTMLInputElement).checkValidity())).toBe(
      true,
    );
    expect(await page.evaluate(() => (document.getElementById("mobile") as HTMLInputElement).checkValidity())).toBe(true);
    expect(await page.evaluate(() => (document.getElementById("connection-form") as HTMLFormElement).checkValidity())).toBe(
      true,
    );

    await context.close();
  });

  test("fills React-controlled admission fields without submitting", async () => {
    const context = await launchExtension();
    const page = await context.newPage();
    await page.goto(`${LOCAL}/react-admission.html`, { waitUntil: "domcontentloaded" });
    await waitForApi(page);
    await page.waitForSelector("#fullName");
    await trapSubmit(page);

    const extraction = await extractOn(page);
    expect(extraction.fields.some((f) => f.blockReason === "otp")).toBe(true);

    const values = pickValues(extraction, [
      { match: /full name|fullName/i, value: "Rahul Mehta" },
      { match: /email/i, value: "rahul.mehta@example.com" },
      { match: /programme/i, value: "btech-cse" },
      { match: /shift/i, value: "morning" },
      { match: /hostel/i, value: true },
      { match: /otp/i, value: "999999" },
    ]);

    const report = await fillOn(page, values);
    expect(report.failed).toBe(0);
    expect(report.filled).toBeGreaterThanOrEqual(5);

    expect(await page.locator("#fullName").inputValue()).toBe("Rahul Mehta");
    expect(await page.locator("#email").inputValue()).toBe("rahul.mehta@example.com");
    expect(await page.locator("#programme").inputValue()).toBe("btech-cse");
    expect(await page.locator('input[name="shift"]:checked').inputValue()).toBe("morning");
    expect(await page.locator("#hostel").isChecked()).toBe(true);
    expect(await page.locator("#otp").inputValue()).toBe("");
    expect(await page.locator("#submitted-flag").count()).toBe(0);
    expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);
    expect(await page.evaluate(() => (document.getElementById("fullName") as HTMLInputElement).checkValidity())).toBe(true);
    expect(await page.evaluate(() => (document.getElementById("admission-form") as HTMLFormElement).checkValidity())).toBe(
      true,
    );

    await context.close();
  });
});

test.describe.skip("live public forms", () => {
  test("Protean PAN application (Indian government)", async () => {
    const context = await launchExtension();
    const page = await context.newPage();
    const url = "https://www.onlineservices.proteantech.in/paam/endUserRegisterContact.html";
    const nav = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch((err: unknown) => err);
    test.skip(nav instanceof Error, `PAN page unreachable: ${String(nav)}`);
    await waitForApi(page);
    await page.waitForSelector("#f_name_end", { timeout: 20_000 });
    await trapSubmit(page);

    const extraction = await extractOn(page);
    const fillable = extraction.fields.filter((f) => !f.blocked);
    expect(fillable.length, JSON.stringify(extraction.fields.map((f) => ({ id: f.id, label: f.label, blocked: f.blocked })))).toBeGreaterThanOrEqual(5);

    const values = pickValues(extraction, [
      { match: /requestType|^type$|#type$|application type/i, value: "49A" },
      { match: /category|cat_applicant|^P$/i, value: "P" },
      { match: /firstName|first name|f_name/i, value: "Anita" },
      { match: /middleName|middle name|m_name/i, value: "Devi" },
      { match: /lastName|last name|surname|l_name/i, value: "Sharma" },
      { match: /dateOfBirth|date of birth|date_of_birth/i, value: "01/01/1990" },
      { match: /email/i, value: "anita.sharma.burntest@example.com" },
      { match: /rvContactNo|mobile|contact/i, value: "9876543210" },
      { match: /checkboxCitizen|citizen/i, value: "I" },
      { match: /language/i, value: "english" },
    ]);

    const report = await fillOn(page, values);
    const firstName = await page.locator("#f_name_end").inputValue();
    const lastName = await page.locator("#l_name_end").inputValue();
    const email = await page.locator("#email_id2").inputValue();
    const category = await page.locator("#cat_applicant1").inputValue();
    const citizen = await page.locator("#citizenCr1").isChecked();
    const captchaFilled = await page.locator("textarea, input").evaluateAll((nodes) =>
      nodes.some((n) => /captcha/i.test((n as HTMLInputElement).name || n.id) && (n as HTMLInputElement).value),
    );

    expect(firstName).toBe("Anita");
    expect(lastName).toBe("Sharma");
    expect(email).toBe("anita.sharma.burntest@example.com");
    expect(category).toBe("P");
    expect(citizen).toBe(true);
    expect(captchaFilled).toBe(false);
    expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);
    expect(await page.evaluate(() => (document.getElementById("f_name_end") as HTMLInputElement).checkValidity())).toBe(
      true,
    );
    expect(await page.evaluate(() => (document.getElementById("email_id2") as HTMLInputElement).checkValidity())).toBe(
      true,
    );
    expect(report.filled).toBeGreaterThanOrEqual(5);

    await context.close();
  });

  test("SRM IST online application (college)", async () => {
    const context = await launchExtension();
    const page = await context.newPage();
    const url = "https://applications.srmist.edu.in/";
    const nav = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch((err: unknown) => err);
    test.skip(nav instanceof Error, `SRM page unreachable: ${String(nav)}`);
    await waitForApi(page);
    await page.waitForSelector("#Name", { timeout: 20_000 });
    await trapSubmit(page);

    const extraction = await extractOn(page);
    expect(extraction.fields.some((f) => f.blockReason === "captcha")).toBeTruthy();

    const values = pickValues(extraction, [
      { match: /^name$|#Name/i, value: "Priya Nair" },
      { match: /^email$|#Email/i, value: "priya.nair.burntest@example.com" },
      { match: /^mobile$|#Mobile/i, value: "9876543210" },
      {
        match: /^state|StateId/i,
        value: (field) => field.options.find((o) => /tamil nadu/i.test(o.label))?.value ?? field.options[1]?.value ?? "",
      },
    ]);

    const report = await fillOn(page, values);
    expect(await page.locator("#Name").inputValue()).toBe("Priya Nair");
    expect(await page.locator("#Email").inputValue()).toBe("priya.nair.burntest@example.com");
    expect(await page.locator("#Mobile").inputValue()).toBe("9876543210");
    expect(await page.locator("#otpField").inputValue()).not.toBe("9876543210");
    const otpDigits = await page.locator("#digit-1").inputValue().catch(() => "");
    expect(otpDigits).toBe("");
    expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);
    expect(await page.evaluate(() => (document.getElementById("Name") as HTMLInputElement).checkValidity())).toBe(true);
    expect(await page.evaluate(() => (document.getElementById("Email") as HTMLInputElement).checkValidity())).toBe(true);
    expect(report.filled).toBeGreaterThanOrEqual(3);

    await context.close();
  });

  test("DemoQA student form (JS-heavy widgets)", async () => {
    const context = await launchExtension();
    const page = await context.newPage();
    const url = "https://demoqa.com/automation-practice-form";
    const nav = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 }).catch((err: unknown) => err);
    test.skip(nav instanceof Error, `DemoQA unreachable: ${String(nav)}`);
    await waitForApi(page);
    const firstNameVisible = await page.locator("#firstName").waitFor({ timeout: 20_000 }).then(() => true).catch(() => false);
    test.skip(!firstNameVisible, "DemoQA did not render #firstName (ads/bot wall)");
    await trapSubmit(page);

    const extraction = await extractOn(page);
    const values = pickValues(extraction, [
      { match: /firstName|first name/i, value: "Kavya" },
      { match: /lastName|last name/i, value: "Iyer" },
      { match: /userEmail|email/i, value: "kavya.iyer.burntest@example.com" },
      { match: /userNumber|mobile/i, value: "9876543210" },
      { match: /gender/i, value: "Female" },
    ]);

    const report = await fillOn(page, values);
    const first = await page.locator("#firstName").inputValue();
    const last = await page.locator("#lastName").inputValue();
    const email = await page.locator("#userEmail").inputValue();
    const mobile = await page.locator("#userNumber").inputValue();

    expect(first).toBe("Kavya");
    expect(last).toBe("Iyer");
    expect(email).toBe("kavya.iyer.burntest@example.com");
    expect(mobile).toBe("9876543210");
    expect(await page.evaluate(() => window.__BURN_SUBMIT_COUNT__ ?? 0)).toBe(0);
    expect(await page.evaluate(() => (document.getElementById("firstName") as HTMLInputElement).checkValidity())).toBe(
      true,
    );
    expect(await page.evaluate(() => (document.getElementById("userEmail") as HTMLInputElement).checkValidity())).toBe(
      true,
    );
    expect(report.filled).toBeGreaterThanOrEqual(4);

    await context.close();
  });
});

import { expect, test, type Page } from "@playwright/test";
import { profile, seed, settle } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

const send = (page: Page) => page.getByRole("button", { name: "Open in your email app" });

const note = "Hello, a question about one of your projects.";

async function fill(page: Page, email: string, message = note) {
  await page.getByRole("textbox", { name: "Your name" }).fill("Test Visitor");
  await page.getByRole("textbox", { name: "Your email" }).fill(email);
  await page.getByRole("textbox", { name: "What is it about?" }).fill(message);
}

test("an empty form shows both errors", async ({ page, context }) => {
  await seed(context);
  await page.goto("/contact/");
  await settle(page);
  await send(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Add an email address like you@company.com" })).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Write a line or two before sending." })).toBeVisible();
});

test("a bad email shows an error and nothing is opened", async ({ page, context }) => {
  await seed(context);
  await page.goto("/contact/");
  await settle(page);
  await fill(page, "not-an-email");
  await send(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Add an email address like you@company.com" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /ready|Nothing opened/ })).toHaveCount(0);
});

test("an email without its ending is told what is missing", async ({ page, context }) => {
  await seed(context);
  await page.goto("/contact/");
  await settle(page);
  await fill(page, "nobody@example");
  await send(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "missing its ending, like .com" })).toBeVisible();
});

test("a valid message hands off to a mailto: draft and never claims it was sent", async ({ page, context }) => {
  await seed(context);
  const mailtos: string[] = [];
  page.on("request", (r) => r.url().startsWith("mailto:") && mailtos.push(r.url()));
  await page.goto("/contact/");
  await settle(page);
  await fill(page, "visitor@example.com");
  await send(page).click();
  const result = page.getByRole("status").filter({ hasText: /Your email is ready|Nothing opened/ });
  await expect(result).toBeVisible({ timeout: 5000 });
  await expect(page.getByText(/\bsent\b/i)).toHaveCount(0);
  expect(mailtos.length, "a mailto: address was requested").toBeGreaterThan(0);
  const url = new URL(mailtos[0]);
  expect(decodeURIComponent(url.pathname)).toBe(profile.email);
  expect(url.searchParams.get("body")).toContain(note);
});

test("with a bad email, focus moves to the email field", async ({ page, context }) => {
  await seed(context);
  await page.goto("/contact/");
  await settle(page);
  await fill(page, "not-an-email");
  await send(page).click();
  await expect(page.getByRole("textbox", { name: "Your email" })).toBeFocused();
});

test("after a valid submit, focus moves to the result", async ({ page, context }) => {
  await seed(context);
  await page.goto("/contact/");
  await settle(page);
  await fill(page, "visitor@example.com");
  await send(page).click();
  await expect(page.getByRole("status").filter({ hasText: /Your email is ready|Nothing opened/ })).toBeFocused({ timeout: 5000 });
});

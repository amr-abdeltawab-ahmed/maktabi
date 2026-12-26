import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { featuredProject, projects, seed, settle } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

const texts = (page: Page, selector: string) => page.locator(selector).allInnerTexts();

test("system design: a diagram tab changes the shown diagram", async ({ page, context }) => {
  await seed(context);
  await page.goto("/system-design/");
  await settle(page);
  const tabs = page.getByRole("group", { name: "Diagrams" }).getByRole("button");
  expect(await tabs.count()).toBeGreaterThan(1);
  const before = await texts(page, "main h2");
  const second = tabs.nth(1);
  await second.click();
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => texts(page, "main h2")).not.toEqual(before);
});

test("system design: a diagram node changes the note beside it", async ({ page, context }) => {
  await seed(context);
  await page.goto("/system-design/");
  await settle(page);
  const note = page.locator('aside[aria-live="polite"] h3');
  await expect(note).toBeVisible();
  const nodes = page.getByRole("group", { name: /, diagram\./ }).locator("button[aria-pressed]");
  const index = await nodes.evaluateAll((els) => els.findIndex((e) => e.getAttribute("aria-pressed") === "false"));
  expect(index).toBeGreaterThanOrEqual(0);
  const target = nodes.nth(index);
  const label = (await target.innerText()).split("\n")[0].trim();
  await target.click();
  await expect(target).toHaveAttribute("aria-pressed", "true");
  await expect(note).toHaveText(label);
});

test("projects: category, search and technology filters change the list", async ({ page, context }) => {
  await seed(context);
  await page.goto("/projects/");
  await settle(page);
  const total = projects.length;
  const count = page.getByRole("status").filter({ hasText: "projects shown" });
  const cards = page.getByRole("tabpanel", { name: "Projects" }).locator("li");
  // The status line and the cards on screen must agree.
  const agree = async (expected?: (shown: number) => boolean) => {
    const [, shown, of] = (await count.innerText()).match(/(\d+) of (\d+) projects shown/)!;
    expect(Number(of)).toBe(total);
    expect(await cards.count()).toBe(Number(shown));
    if (expected) expect(expected(Number(shown))).toBe(true);
  };
  await expect(count).toContainText(`${total} of ${total} projects shown`);

  // The first category that is not "All".
  const category = page.getByRole("group", { name: "Category" }).getByRole("button").nth(1);
  await category.click();
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await agree((n) => n <= total);

  await page.getByRole("group", { name: "Category" }).getByRole("button", { name: /^All/ }).click();
  await expect(count).toContainText(`${total} of ${total} projects shown`);

  await page.getByRole("searchbox", { name: "Search projects" }).fill(featuredProject.title);
  await expect(count).toContainText(/[1-9]\d* of \d+ projects shown/);
  await agree((n) => n >= 1);

  await page.getByRole("searchbox", { name: "Search projects" }).fill("zzqqxx");
  await expect(page.getByRole("heading", { name: "No project matches that" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(count).toContainText(`${total} of ${total} projects shown`);

  const tech = page.getByRole("group", { name: "Technology" }).getByRole("button").first();
  await tech.click();
  await expect(tech).toHaveAttribute("aria-pressed", "true");
  await agree((n) => n <= total);
});

test("skills: a category chip shows its skills", async ({ page, context }) => {
  await seed(context);
  await page.goto("/skills/");
  await settle(page);
  const tab = page.getByRole("tab").nth(1);
  const name = (await tab.innerText()).trim();
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name })).toBeVisible();
});

test("open source: only kinds of work with entries get a tab, and one kind gets no tab bar", async ({ page, context }) => {
  const work = JSON.parse(readFileSync("content/open-source.json", "utf8"));
  const others = ["libraries", "contributions"].filter((kind) => work[kind].length);
  await seed(context);
  await page.goto("/open-source/");
  await settle(page);
  await expect(page.getByRole("link", { name: work.repositories[0].name, exact: true })).toBeVisible();
  await expect(page.getByText("None listed yet.")).toHaveCount(0);
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(others.length ? others.length + 1 : 0);
  await expect(page.getByRole("tablist")).toHaveCount(others.length ? 1 : 0);
  if (!others.length) return;
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel").getByRole("link", { name: work[others[0]][0].name, exact: true })).toBeVisible();
});

test("experience: a timeline role shows its details", async ({ page, context }) => {
  await seed(context);
  await page.goto("/experience/");
  await settle(page);
  const target = page.locator('button[aria-pressed][title*=","]').nth(1);
  const company = (await target.innerText()).trim();
  await target.click();
  await expect(target).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { level: 2, name: company })).toBeVisible();
});

test("coffee: a cup and its sips change the quote", async ({ page, context }) => {
  await seed(context);
  await page.goto("/coffee/");
  await settle(page);
  const quote = page.locator("blockquote");
  const cups = page.getByRole("group", { name: "Choose a cup" }).getByRole("button");
  const start = await quote.innerText();
  await cups.nth(1).click();
  await expect(cups.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => quote.innerText()).not.toEqual(start);
  const afterCup = await quote.innerText();
  await page.getByRole("button", { name: "Another sip" }).click();
  await expect.poll(() => quote.innerText()).not.toEqual(afterCup);
});

import { expect, test } from "@playwright/test";
import { sectionRoutes } from "./helpers";

test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });

for (const route of sectionRoutes) {
  test(`${route} shows its content without JavaScript`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const text = await page.locator("main").innerText();
    expect(text.trim().length, "main has text").toBeGreaterThan(40);
  });
}

test("the home page has a text route to the projects without JavaScript", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Projects", exact: true }).first()).toHaveAttribute("href", "/projects/");
});

test("links work without JavaScript", async ({ page }) => {
  await page.goto("/skills/");
  await page.getByRole("link", { name: /See these in projects/ }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await page.goto("/projects/");
  await page.locator('main a[href^="/projects/"]').first().click();
  await expect(page).toHaveURL(/\/projects\/[a-z-]+\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});


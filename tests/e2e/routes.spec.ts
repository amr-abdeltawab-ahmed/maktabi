import { expect, test } from "@playwright/test";
import { allRoutes, messages, seed, viewports, watch } from "./helpers";

for (const route of allRoutes) {
  test(`${route} renders at every viewport without errors`, async ({ page, context }) => {
    await seed(context);
    const problems = watch(page);
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const response = await page.goto(route);
      expect(response?.status(), `${vp.name}: status`).toBe(200);
      const h1s = await page.locator("h1").evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== "none").length);
      expect(h1s, `${vp.name}: visible or sr-only h1 count`).toBe(1);
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(sideways, `${vp.name}: sideways scroll`).toBe(false);
    }
    expect(problems, "console errors, page errors and responses >= 400").toEqual([]);
  });
}

test("an unknown address shows the not-found page", async ({ page, context }) => {
  await seed(context);
  const response = await page.goto("/no-such-page/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeAttached();
  await expect(page.getByText(messages.notFoundTitle)).toBeVisible();
});

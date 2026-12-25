import { expect, test, type Page } from "@playwright/test";
import { featuredProject, messages, openRoom, projectPath, seed, settle, watch } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

const rail = (page: Page) => page.getByRole("navigation", { name: "Sections" });

test("the live room starts on / without page errors", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  const problems = watch(page);
  await page.goto("/");
  await openRoom(page);
  expect(problems).toEqual([]);
});

test("quick clicks through sections end on the office", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  const problems = watch(page);
  await page.goto("/");
  await openRoom(page);
  await rail(page).getByRole("link", { name: "Skills" }).click();
  await rail(page).getByRole("link", { name: "About me" }).click();
  await rail(page).getByRole("link", { name: "Contact" }).click();
  await page.locator('a[aria-label="Office"]:visible').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Skills\./ })).toBeVisible();
  await openRoom(page);
  expect(problems).toEqual([]);
});

test("a lost WebGL context shows the stopped message, and Restart brings the room back", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  await page.goto("/");
  await openRoom(page);
  await page.locator("canvas").first().dispatchEvent("webglcontextlost");
  await expect(page.getByText("The 3D room stopped. Your page is safe.")).toBeVisible();
  await page.getByRole("button", { name: "Restart" }).click();
  await expect(page.getByText("The 3D room stopped. Your page is safe.")).toHaveCount(0);
  await openRoom(page);
});

test("day and night switch the live room", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  await page.goto("/");
  await openRoom(page);
  await page.getByRole("button", { name: "Switch between day and night" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-time", "day");
  await page.getByRole("button", { name: "Switch between day and night" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-time");
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("a section still opens from its lamp", async ({ page, context }) => {
    await seed(context, { graphics: "low" });
    await page.goto("/");
    await openRoom(page);
    await page.getByRole("link", { name: /^Skills\./ }).click();
    await expect(page).toHaveURL(/\/skills\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

for (const route of ["/", "/skills/"]) {
  test(`Three.js is not requested in still mode on ${route}`, async ({ page, context }) => {
    await seed(context, { graphics: "still" });
    const checks: Promise<string | null>[] = [];
    page.on("response", (r) => {
      if (!/\.js(\?|$)/.test(r.url())) return;
      checks.push(r.text().then((body) => (body.includes("WebGLRenderer") ? r.url() : null), () => null));
    });
    await page.goto(route);
    await settle(page);
    const hits = (await Promise.all(checks)).filter(Boolean);
    expect(hits, "scripts that contain WebGLRenderer").toEqual([]);
    await expect(page.locator(".stage[data-room=live]")).toHaveCount(0);
  });
}


test("Reset camera is enabled while the live room is on", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  await page.goto("/");
  await openRoom(page);
  await expect(page.getByRole("button", { name: "Reset camera" })).toBeEnabled();
});

test("skipping 3D on the way to a project page shows no stopped message", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  await page.goto("/");
  await openRoom(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("switch", { name: "Skip 3D, use pictures", exact: true }).click();
  await page.keyboard.press("Escape");
  await page.goto(projectPath(featuredProject));
  await settle(page);
  await page.waitForTimeout(1500);
  await expect(page.getByText("The 3D room stopped. Your page is safe.")).toHaveCount(0);
});

test("switching day and night after loading leaves no progress card", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  await page.goto("/");
  await openRoom(page);
  await page.getByRole("button", { name: "Switch between day and night" }).click();
  await page.getByRole("button", { name: "Switch between day and night" }).click();
  await page.waitForTimeout(1500);
  await expect(page.getByText(messages.loadingTitle)).toHaveCount(0);
  await expect(page.locator("progress")).toHaveCount(0);
});

test("the room stays visible on / after quick section changes", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  await page.goto("/");
  await openRoom(page);
  await rail(page).getByRole("link", { name: "Skills" }).click();
  await rail(page).getByRole("link", { name: "About me" }).click();
  await page.locator('a[aria-label="Office"]:visible').click();
  await expect(page).toHaveURL(/\/$/);
  await openRoom(page);
  await expect
    .poll(() => page.locator(".stage").evaluate((el) => getComputedStyle(el).opacity))
    .toBe("1");
});

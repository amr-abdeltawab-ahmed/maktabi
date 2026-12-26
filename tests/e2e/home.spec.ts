import { expect, test } from "@playwright/test";
import { featuredProject, messages, projectPath, seed, settle } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

test("first visit shows the introduction, and Skip hides it for good", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: messages.introTitle })).toBeVisible();
  await page.getByRole("button", { name: messages.introSkip }).click();
  await expect(page.getByRole("heading", { name: messages.introTitle })).toHaveCount(0);
  await page.reload();
  await settle(page);
  await expect(page.getByRole("heading", { name: messages.introTitle })).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("amr-office")!).state.introSeen)).toBe(true);
});

test("lastRead shows Welcome back with a working Continue", async ({ page, context }) => {
  await seed(context, { lastRead: { href: "/skills/", title: "Skills" } });
  await page.goto("/");
  const status = page.getByRole("status").filter({ hasText: messages.welcomeBack });
  await expect(status).toContainText("Skills");
  await status.getByRole("link", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/skills\/$/);
});

test("after a project page, the office offers that project again", async ({ page, context }) => {
  // The card shows the short title when a project has one.
  const project = featuredProject.shortTitle ?? featuredProject.title;
  await seed(context);
  await page.goto(projectPath(featuredProject));
  await settle(page);
  await page.goto("/");
  await expect(page.getByRole("status").filter({ hasText: messages.welcomeBack })).toContainText(project);
});

test("visited lamps are marked data-visited", async ({ page, context }) => {
  await seed(context);
  await page.goto("/skills/");
  await settle(page);
  await page.goto("/");
  await expect(page.getByRole("link", { name: /^Skills\./ })).toHaveAttribute("data-visited");
  await expect(page.getByRole("link", { name: /^Projects\./ })).not.toHaveAttribute("data-visited");
});

test("the Featured project lamp links to the first featured project", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  const lamp = page.getByRole("link", { name: /^Featured project\./ });
  await expect(lamp).toHaveAttribute("href", projectPath(featuredProject));
  // The lamp is labelled "Featured project. <short title>".
  await expect(lamp).toHaveAccessibleName(`Featured project. ${featuredProject.shortTitle ?? featuredProject.title}`);
});

for (const [width, height] of [[1200, 800], [1440, 900], [1600, 900], [2560, 1080]]) {
  test(`every label is inside the stage at ${width}x${height}`, async ({ page, context }) => {
    await seed(context, { labels: true });
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const rail = (await page.locator(".rail").boundingBox())!;
    const labels = page.locator(".lamps:not(.lamps-phone) .lamp-label");
    await expect(labels.first()).toBeVisible();
    for (const label of await labels.all()) {
      const box = (await label.boundingBox())!;
      const name = await label.innerText();
      expect(box.x, name).toBeGreaterThanOrEqual(rail.width);
      expect(box.y, name).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, name).toBeLessThanOrEqual(width);
      expect(box.y + box.height, name).toBeLessThanOrEqual(height);
    }
  });
}

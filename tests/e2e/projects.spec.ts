import { expect, test } from "@playwright/test";
import { projectPath, projects, seed, settle, watch } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

for (const project of projects) {
  test(`${project.slug} opens with its title, repository link and a loaded cover`, async ({ page, context }) => {
    await seed(context);
    const problems = watch(page);
    const response = await page.goto(projectPath(project));
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: project.title })).toBeAttached();
    if (project.links?.repo) {
      await expect(page.getByRole("link", { name: "Repository", exact: true }).first()).toHaveAttribute("href", project.links.repo);
    }
    if (project.cover) {
      const cover = page.getByRole("img", { name: project.coverAlt ?? `Cover of ${project.title}` });
      await cover.scrollIntoViewIfNeeded();
      await expect
        .poll(() => cover.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    }
    expect(problems).toEqual([]);
  });
}

test("no filter on /projects leaves an empty list", async ({ page, context }) => {
  await seed(context);
  await page.goto("/projects/");
  await settle(page);
  const cards = page.getByRole("tabpanel", { name: "Projects" }).locator("li");
  const empty = page.getByRole("heading", { name: "No project matches that" });

  const categories = page.getByRole("group", { name: "Category" }).getByRole("button");
  for (let i = 0; i < (await categories.count()); i++) {
    await categories.nth(i).click();
    await expect(cards.first(), `category ${i + 1} shows cards`).toBeVisible();
    await expect(empty).toHaveCount(0);
  }
  await page.getByRole("group", { name: "Category" }).getByRole("button", { name: /^All/ }).click();

  const technologies = page.getByRole("group", { name: "Technology" }).getByRole("button");
  for (let i = 0; i < (await technologies.count()); i++) {
    const tech = technologies.nth(i);
    await tech.click();
    await expect(tech).toHaveAttribute("aria-pressed", "true");
    await expect(cards.first(), `technology ${i + 1} shows cards`).toBeVisible();
    await expect(empty).toHaveCount(0);
    await tech.click();
    await expect(tech).toHaveAttribute("aria-pressed", "false");
  }
});

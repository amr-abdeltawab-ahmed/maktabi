import { expect, test } from "@playwright/test";
import { seed, settle, watch } from "./helpers";

test.use({ viewport: { width: 390, height: 844 } });

test("the bottom bar links navigate and its search button opens search", async ({ page, context }) => {
  await seed(context);
  const problems = watch(page);
  await page.goto("/");
  await settle(page);
  const bar = page.getByRole("navigation", { name: "Main" });
  await bar.getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await bar.getByRole("link", { name: "Career" }).click();
  await expect(page).toHaveURL(/\/experience\/$/);
  await bar.getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible();
  expect(problems).toEqual([]);
});

test("About on a phone: Read all expands the rest of the sheet", async ({ page, context }) => {
  await seed(context);
  await page.goto("/about/");
  await settle(page);
  const readAll = page.getByRole("link", { name: "Read all" });
  await expect(readAll).toBeVisible();
  await readAll.click();
  await expect(page).toHaveURL(/\/about\/#more$/);
  await expect(readAll).toBeHidden();
  await expect(page.locator("#more")).toBeVisible();
});

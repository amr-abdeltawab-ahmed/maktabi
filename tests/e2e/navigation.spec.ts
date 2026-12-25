import { expect, test, type Page } from "@playwright/test";
import { certified, designs, profile, seed, settle, site } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

const aboutHeading = (profile.about as { greeting: string }).greeting;
const lamp = (page: Page, name: RegExp) => page.getByRole("link", { name });
const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const search = (page: Page) => page.getByRole("dialog", { name: "Search" });
const searchBox = (page: Page) => page.getByRole("combobox", { name: "Search the office" });

/**
 * Tabs through a dialog once around and once backwards. Focus may reach BODY
 * (the browser's own controls sit outside the page), but never another element
 * of the page, and it must come back into the dialog after leaving it.
 */
async function expectFocusContained(page: Page, dialogName: string | RegExp) {
  const dialog = page.getByRole("dialog", { name: dialogName });
  await expect(dialog).toBeVisible();
  // Some dialogs load their content after opening, so wait for focus to land on a control.
  const where = () =>
    dialog.evaluate((d) => {
      const a = document.activeElement;
      if (!a || a === document.body) return "outside-browser";
      if (a === d) return "dialog";
      return d.contains(a) ? "inside" : "outside-page";
    });
  await expect.poll(where, { message: `focus moves into ${String(dialogName)}` }).toBe("inside");
  for (const key of ["Tab", "Shift+Tab"]) {
    let returned = false;
    let left = false;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press(key);
      const state = await where();
      expect(state, `after ${key} ${i + 1}: focus must not reach the page behind ${String(dialogName)}`).not.toBe("outside-page");
      if (state === "outside-browser") left = true;
      if (state === "inside" && left) returned = true;
    }
    expect(returned || !left, `focus comes back into the dialog after leaving it with ${key}`).toBe(true);
  }
}

test("a lamp opens its section with focus on the heading, and going back focuses the lamp", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await lamp(page, /^Skills\./).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/skills\/$/);
  await expect(page.locator("main h1")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/$/);
  await expect(lamp(page, /^Skills\./)).toBeFocused();
});

test("focus stays inside the search dialog", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await page.keyboard.press("Control+k");
  await expect(searchBox(page)).toBeFocused();
  await expectFocusContained(page, "Search");
});

test("focus stays inside the settings dialog", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expectFocusContained(page, "Settings");
});

test("focus stays inside the certificate dialog", async ({ page, context }) => {
  await seed(context);
  await page.goto("/achievements/");
  await settle(page);
  await page.getByRole("button", { name: "View certificate" }).first().click();
  await expectFocusContained(page, / certificate$/);
});

test("back and forward show the right heading each time", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await lamp(page, /^Skills\./).click();
  await expect(page).toHaveURL(/\/skills\/$/);
  await expect(heading(page)).toHaveAccessibleName(site.pages.skills.title);
  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "About me" }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(heading(page)).toHaveAccessibleName(aboutHeading);

  await page.goBack();
  await expect(page).toHaveURL(/\/skills\/$/);
  await expect(heading(page)).toHaveAccessibleName(site.pages.skills.title);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(heading(page)).toHaveAccessibleName(profile.name);
  await page.goForward();
  await expect(page).toHaveURL(/\/skills\/$/);
  await expect(heading(page)).toHaveAccessibleName(site.pages.skills.title);
});

test("search picks another system design, and back and forward follow", async ({ page, context }) => {
  await seed(context);
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await page.goto("/system-design/");
  await settle(page);
  const first = page.getByRole("heading", { level: 2 }).first();
  const start = await first.innerText();
  const target = designs.find((d) => d.title !== start)!;
  const hash = new RegExp(`/system-design/#${target.id}$`);
  await page.keyboard.press("Control+k");
  await searchBox(page).pressSequentially(target.searchTitle ?? target.title);
  await page.getByRole("option", { name: target.searchTitle ?? target.title }).click();
  await expect(search(page)).toBeHidden();
  await expect(page).toHaveURL(hash);
  await expect(first).toHaveText(target.title);
  await page.goBack();
  await expect(page).toHaveURL(/\/system-design\/$/);
  await expect(first).toHaveText(start);
  await page.goForward();
  await expect(page).toHaveURL(hash);
  await expect(first).toHaveText(target.title);
  expect(problems).toEqual([]);
});

test("search picks the certificate twice, and each pick opens it", async ({ page, context }) => {
  await seed(context);
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await page.goto("/achievements/");
  await settle(page);
  const certificate = page.getByRole("dialog", { name: `${certified.title} certificate` });
  for (let round = 1; round <= 2; round++) {
    await page.keyboard.press("Control+k");
    await searchBox(page).pressSequentially(certified.title);
    await page.getByRole("option", { name: certified.title }).click();
    await expect(certificate, `round ${round}: certificate opens`).toBeVisible();
    await page.getByRole("button", { name: "Close certificate" }).click();
    await expect(certificate, `round ${round}: certificate closes`).toBeHidden();
  }
  expect(problems).toEqual([]);
});

test("Tab to Close search and Enter closes it without leaving the page", async ({ page, context }) => {
  await seed(context);
  await page.goto("/skills/");
  await settle(page);
  await page.keyboard.press("Control+k");
  await expect(searchBox(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Close search" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search(page)).toBeHidden();
  await expect(page).toHaveURL(/\/skills\/$/);
});

import { expect, test } from "@playwright/test";
import { featuredProject, projects, seed, settle, watch } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

const searchDialog = (page: import("@playwright/test").Page) => page.getByRole("dialog", { name: "Search" });
const searchBox = (page: import("@playwright/test").Page) => page.getByRole("combobox", { name: "Search the office" });
const terminal = (page: import("@playwright/test").Page) => page.getByRole("textbox", { name: "Terminal command" });
const log = (page: import("@playwright/test").Page) => page.getByRole("log", { name: "Terminal output" });

test("Ctrl+K opens search, typing lists results, Enter opens one", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await page.keyboard.press("Control+k");
  await expect(searchDialog(page)).toBeVisible();
  await expect(searchBox(page)).toBeFocused();
  await searchBox(page).pressSequentially(featuredProject.title);
  await expect(page.getByRole("option").first()).toBeVisible();
  await page.keyboard.press("Enter");
  await expect.poll(() => new URL(page.url()).pathname).not.toBe("/");
  await expect(searchDialog(page)).toBeHidden();
});

test("Escape closes search and focus returns to the button that opened it", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  const opener = page.getByRole("button", { name: /Search projects, skills/ });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(searchDialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(searchDialog(page)).toBeHidden();
  await expect(opener).toBeFocused();
});

test("T opens the terminal; help, open and unknown commands work", async ({ page, context }) => {
  await seed(context);
  const problems = watch(page);
  await page.goto("/");
  await settle(page);
  await page.keyboard.press("t");
  await expect(terminal(page)).toBeFocused();
  await terminal(page).pressSequentially("help");
  await page.keyboard.press("Enter");
  await expect(log(page)).toContainText("open <project>");
  await terminal(page).pressSequentially("nosuch");
  await page.keyboard.press("Enter");
  await expect(log(page)).toContainText("Unknown command: nosuch");
  await terminal(page).pressSequentially(`open ${projects[0].slug}`);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/projects/${projects[0].slug}/$`));
  expect(problems).toEqual([]);
});

test("R goes to the recruiter view", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await page.keyboard.press("r");
  await expect(page).toHaveURL(/\/recruiter\/$/);
});

test("L shows labels", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await page.keyboard.press("l");
  await expect(page.locator("html")).toHaveAttribute("data-labels", "");
});

test("T, R and L do nothing while typing in the contact form", async ({ page, context }) => {
  await seed(context);
  await page.goto("/contact/");
  await settle(page);
  const name = page.getByRole("textbox", { name: "Your name" });
  await name.click();
  await name.pressSequentially("trl");
  await expect(name).toHaveValue("trl");
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-labels");
});

test("single-key shortcuts do nothing when shortcuts are off", async ({ page, context }) => {
  await seed(context, { shortcuts: false });
  await page.goto("/");
  await settle(page);
  // A working control proves the listener exists: Ctrl+K still opens search.
  await page.keyboard.press("Control+k");
  await expect(searchDialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(searchDialog(page)).toBeHidden();
  await page.keyboard.press("t");
  await page.keyboard.press("l");
  await page.keyboard.press("r");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.locator('[data-home-card][aria-label="Terminal"]')).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-labels");
});

test("Escape on a section returns to the office", async ({ page, context }) => {
  await seed(context);
  await page.goto("/skills/");
  await settle(page);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/$/);
});

test("the terminal opens at full size twice from a section, with focus in its input both times", async ({ page, context }) => {
  await seed(context);
  await page.goto("/skills/");
  await settle(page);
  for (let round = 1; round <= 2; round++) {
    await page.keyboard.press("t");
    await expect(terminal(page), `round ${round}`).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Terminal" }), `round ${round}: closed`).toBeHidden();
  }
});

test("Escape closes the floating terminal on / while its input has focus", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await page.keyboard.press("t");
  await expect(terminal(page)).toBeFocused();
  await expect(page.locator('[data-home-card][aria-label="Terminal"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-home-card][aria-label="Terminal"]')).toHaveCount(0);
});

test("the Terminal tab on /projects/ runs commands", async ({ page, context }) => {
  await seed(context);
  await page.goto("/projects/");
  await settle(page);
  await page.getByRole("tab", { name: "Terminal" }).click();
  await terminal(page).pressSequentially("help");
  await page.keyboard.press("Enter");
  await expect(log(page)).toContainText("open <project>");
});

test("the Sound hint does not appear on /coffee/ when sound is already on", async ({ page, context }) => {
  await seed(context, { sound: true });
  await page.goto("/coffee/");
  await settle(page);
  await page.waitForTimeout(1500);
  await expect(page.getByText("Sound is off. Turn it on for keys and coffee.")).toHaveCount(0);
});

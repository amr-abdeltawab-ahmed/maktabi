import { expect, test, type Page } from "@playwright/test";
import { messages, seed, settle } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

async function openSettings(page: Page) {
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
}

async function reloadAndSettle(page: Page) {
  await page.reload();
  await settle(page);
}

test("day and night change the light and survive a reload", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await openSettings(page);
  await page.getByRole("group", { name: "Office light" }).getByRole("button", { name: "Day", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-time", "day");
  await reloadAndSettle(page);
  await expect(page.locator("html")).toHaveAttribute("data-time", "day");
  await openSettings(page);
  await page.getByRole("group", { name: "Office light" }).getByRole("button", { name: "Night", exact: true }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-time");
  await reloadAndSettle(page);
  await expect(page.locator("html")).not.toHaveAttribute("data-time");
});

// "Camera follows pointer" is disabled on the home page until the live room runs, so it has its own test.
const switches = ["Sound", "Reduce motion", "Always show labels", "Single-key shortcuts", "Skip 3D, use pictures"];

test("each switch changes and persists across a reload", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  const expected: Record<string, string> = {};
  for (const label of switches) {
    await openSettings(page);
    const toggle = page.getByRole("switch", { name: label, exact: true });
    const before = await toggle.getAttribute("aria-checked");
    await toggle.click();
    expected[label] = before === "true" ? "false" : "true";
    await expect(toggle, label).toHaveAttribute("aria-checked", expected[label]);
    await page.getByRole("button", { name: "Close settings" }).click();
  }
  await reloadAndSettle(page);
  await openSettings(page);
  for (const label of switches) {
    await expect.soft(page.getByRole("switch", { name: label, exact: true }), label).toHaveAttribute("aria-checked", expected[label]);
  }
});

const segments: [string, string[]][] = [
  ["Office light", ["Day", "Night", "My local time"]],
  ["Graphics", ["Auto", "High", "Low"]],
];

for (const [group, options] of segments) {
  for (const option of options) {
    test(`${group}: ${option} changes and persists`, async ({ page, context }) => {
      await seed(context);
      await page.goto("/");
      await settle(page);
      await openSettings(page);
      await page.getByRole("group", { name: group }).getByRole("button", { name: option, exact: true }).click();
      await expect(page.getByRole("group", { name: group }).getByRole("button", { name: option, exact: true })).toHaveAttribute("aria-pressed", "true");
      await reloadAndSettle(page);
      await openSettings(page);
      await expect(page.getByRole("group", { name: group }).getByRole("button", { name: option, exact: true })).toHaveAttribute("aria-pressed", "true");
    });
  }
}

test("Show the introduction again shows the introduction", async ({ page, context }) => {
  await seed(context);
  await page.goto("/");
  await settle(page);
  await openSettings(page);
  await page.getByRole("button", { name: "Show the introduction again" }).click();
  await expect(page.getByRole("heading", { name: messages.introTitle })).toBeVisible();
});

test("with the picture in place, Reset camera and Camera follows pointer are disabled", async ({ page, context }) => {
  await seed(context, { graphics: "still" });
  await page.goto("/");
  await settle(page);
  await expect(page.getByRole("button", { name: "Reset camera" })).toBeDisabled();
  await openSettings(page);
  await expect(page.getByRole("switch", { name: "Camera follows pointer", exact: true })).toBeDisabled();
});

test("Camera follows pointer changes and persists once the live room is on", async ({ page, context }) => {
  await seed(context, { graphics: "low" });
  await page.goto("/");
  await settle(page);
  await openSettings(page);
  const toggle = page.getByRole("switch", { name: "Camera follows pointer", exact: true });
  await expect(toggle).toBeEnabled({ timeout: 30_000 });
  const before = await toggle.getAttribute("aria-checked");
  await toggle.click();
  const after = before === "true" ? "false" : "true";
  await expect(toggle).toHaveAttribute("aria-checked", after);
  await reloadAndSettle(page);
  await openSettings(page);
  await expect(page.getByRole("switch", { name: "Camera follows pointer", exact: true })).toBeEnabled({ timeout: 30_000 });
  await expect(page.getByRole("switch", { name: "Camera follows pointer", exact: true })).toHaveAttribute("aria-checked", after);
});

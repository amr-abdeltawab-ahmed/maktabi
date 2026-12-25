import { expect, test } from "@playwright/test";
import { messages, seed, settle, site } from "./helpers";

test.use({ viewport: { width: 1440, height: 900 } });

test("without WebGL the office says 3D is off and lists every section", async ({ page, context }) => {
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof original>) {
      return /webgl/i.test(String(args[0])) ? null : original.apply(this, args);
    } as typeof original;
  });
  await seed(context, { graphics: "auto" });
  await page.goto("/");
  await settle(page);
  await expect(page.getByRole("heading", { name: messages.fallbackTitle })).toBeVisible();
  const list = page.getByRole("navigation", { name: "All sections" });
  await expect(list).toBeVisible();
  await list.getByRole("link", { name: /^Skills/ }).click();
  await expect(page).toHaveURL(/\/skills\/$/);
});

test("Try 3D again reports when WebGL still cannot start", async ({ page, context }) => {
  await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<typeof original>) {
      return /webgl/i.test(String(args[0])) ? null : original.apply(this, args);
    } as typeof original;
  });
  await seed(context, { graphics: "auto" });
  await page.goto("/");
  await settle(page);
  await page.getByRole("button", { name: messages.fallbackRetry }).click();
  await expect(page.getByText(site.messages.retryFailed)).toBeVisible();
});

test("data saver waits for the visitor, then loads the room", async ({ page, context }) => {
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "connection", { get: () => ({ saveData: true }), configurable: true });
  });
  await seed(context, { graphics: "auto" });
  await page.goto("/");
  await settle(page);
  await expect(page.getByRole("heading", { name: messages.saverTitle })).toBeVisible();
  await page.getByRole("button", { name: messages.saverLoad }).click();
  await expect(page.locator(".stage[data-room=live]")).toBeAttached({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: messages.saverTitle })).toHaveCount(0);
});

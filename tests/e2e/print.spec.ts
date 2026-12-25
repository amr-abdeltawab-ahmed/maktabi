import { writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { profile, seed, settle } from "./helpers";

test.use({ viewport: { width: 1200, height: 1600 } });

test("the recruiter view prints as a portrait CV of one to three pages", async ({ page, context }, testInfo) => {
  await seed(context);
  await page.goto("/recruiter/");
  await settle(page);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: profile.name })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Experience" })).toBeVisible();

  const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true });
  const file = testInfo.outputPath("recruiter.pdf");
  await writeFile(file, pdf);
  await testInfo.attach("recruiter.pdf", { path: file, contentType: "application/pdf" });

  const text = pdf.toString("latin1");
  const pages = (text.match(/\/Type\s*\/Page\b/g) ?? []).length;
  expect(pages, "page count").toBeGreaterThanOrEqual(1);
  expect(pages, "page count").toBeLessThanOrEqual(3);
  const box = text.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
  expect(box, "page size in the PDF").not.toBeNull();
  expect(Number(box![1]), "width is less than height (portrait)").toBeLessThan(Number(box![2]));
});

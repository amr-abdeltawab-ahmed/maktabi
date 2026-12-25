import { expect, type BrowserContext, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";

const content = (name: string) => JSON.parse(readFileSync(`content/${name}.json`, "utf8"));
export const site = content("site");
export const messages: Record<string, string> = site.messages;
export const profile = content("profile");
const office = content("office");
export type Project = {
  slug: string;
  title: string;
  shortTitle?: string;
  featured?: boolean;
  order?: number;
  cover?: string | null;
  coverAlt?: string;
  links?: { repo?: string | null; demo?: string | null };
};
/** Every project, read from content, so tests do not depend on which projects exist. */
// Sorted by "order", as the site does, so the first featured project is the same one the office links to.
export const projects: Project[] = readdirSync("content/projects")
  .map((f) => JSON.parse(readFileSync(`content/projects/${f}`, "utf8")) as Project)
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const projectSlugs = projects.map((p) => p.slug);
/** The project the Featured project lamp opens; the first project when none is featured. */
export const featuredProject: Project = projects.find((p) => p.featured) ?? projects[0];
export const projectPath = (p: Project) => `/projects/${p.slug}/`;
export type Design = { id: string; title: string; searchTitle?: string };
export const designs: Design[] = readdirSync("content/system-designs").map((f) => JSON.parse(readFileSync(`content/system-designs/${f}`, "utf8")));
/** The first achievement that has a certificate, and its search text. */
export const certified = (JSON.parse(readFileSync("content/achievements.json", "utf8")) as { title: string; certificate?: unknown }[]).find((a) => a.certificate)!;
const zoneRoutes: string[] = office.zones.filter((z: { surface: string }) => z.surface !== "page").map((z: { route: string }) => `${z.route}/`);
export const sectionRoutes = [...zoneRoutes, "/recruiter/"];
export const allRoutes = ["/", ...zoneRoutes, ...projectSlugs.map((s) => `/projects/${s}/`), "/recruiter/"];

export const viewports = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "820x1180", width: 820, height: 1180 },
  { name: "390x844", width: 390, height: 844 },
  { name: "844x390", width: 844, height: 390 },
];

export type Prefs = Record<string, unknown>;

/** Seeds localStorage once per tab, so reloads keep what the test changes. */
export async function seed(context: BrowserContext, prefs: Prefs = {}) {
  const state = { introSeen: true, graphics: "still", ...prefs };
  await context.addInitScript((value) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem("amr-office", JSON.stringify({ state: value, version: 0 }));
  }, state);
}

/** Collects console errors, page errors and failed responses. */
export function watch(page: Page) {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("response", (r) => r.status() >= 400 && problems.push(`HTTP ${r.status()}: ${r.url()}`));
  return problems;
}

export async function openRoom(page: Page) {
  await expect(page.locator(".stage[data-room=live]")).toBeAttached({ timeout: 30_000 });
}


/** Waits until the page has finished loading and its scripts have run. */
export const settle = (page: Page) => page.waitForLoadState("networkidle");


import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { loadContent } from "../../src/lib/content.ts";

function copy() {
  const root = mkdtempSync(join(tmpdir(), "content-"));
  cpSync("content", join(root, "content"), { recursive: true });
  symlinkSync(resolve("public"), join(root, "public"));
  return root;
}

function edit(root: string, file: string, change: (data: Record<string, unknown>) => void) {
  const path = join(root, "content", file);
  const data = JSON.parse(readFileSync(path, "utf8"));
  change(data);
  writeFileSync(path, JSON.stringify(data));
}

function load(root: string) {
  try {
    return loadContent(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function broken(file: string, change: (data: Record<string, unknown>) => void) {
  const root = copy();
  edit(root, file, change);
  return () => load(root);
}

test("the real content is valid", () => {
  const content = loadContent();
  assert.ok(content.projects.length);
  assert.equal(content.systemDesigns.length, 4);
});

const { slug } = loadContent().projects[0];

test("errors name the file and the field", () => {
  assert.throws(broken("profile.json", (d) => (d.email = "nope")), /content\/profile\.json: email/);
  assert.throws(broken(`projects/${slug}.json`, (d) => (d.related = ["missing"])), new RegExp(`projects/${slug}\\.json: related: unknown id "missing"`));
  assert.throws(broken(`projects/${slug}.json`, (d) => (d.extra = 1)), new RegExp(`${slug}\\.json`));
});

test("a missing local CV warns and counts as none, a URL is kept", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  assert.equal(broken("profile.json", (d) => (d.cv = "/missing.pdf"))().profile.cv, null);
  assert.match(String(warn.mock.calls[0].arguments[0]), /public\/missing\.pdf does not exist/);
  assert.equal(broken("profile.json", (d) => (d.cv = "https://example.com/cv.pdf"))().profile.cv, "https://example.com/cv.pdf");
});

test("the gallery lamp follows the featured project", () => {
  const { projects } = loadContent();
  const last = projects[projects.length - 1];
  // Only the named project is featured; "" leaves none.
  const lamp = (featured: string) => {
    const root = copy();
    for (const p of projects) edit(root, `projects/${p.slug}.json`, (d) => (d.featured = p.slug === featured));
    return load(root).office.zones.find((z) => z.id === "gallery");
  };
  assert.equal(lamp(last.slug)?.route, `/projects/${last.slug}`);
  assert.equal(lamp(last.slug)?.hint, last.shortTitle ?? last.title);
  assert.equal(lamp(""), undefined);
});

test("a link to a page that does not exist is refused", () => {
  const link = (href: string) => broken("achievements.json", (d) => ((d as unknown as { action: { href: string } }[])[0].action.href = href));
  assert.throws(link("/projects/missing"), /content\/achievements\.json: [a-z0-9-]+\.action\.href: no page at "\/projects\/missing"/);
  assert.doesNotThrow(link(`/projects/${slug}/#top`));
  assert.doesNotThrow(link("/recruiter/"));
});

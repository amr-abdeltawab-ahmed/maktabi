import assert from "node:assert/strict";
import { test } from "node:test";
import { complete, run } from "../../src/lib/commands.ts";
import { loadContent } from "../../src/lib/content.ts";
import { officeData } from "../../src/lib/officeData.ts";

const data = { ...officeData(loadContent()), day: false };
const out = (input: string) => run(input, data);
const { slug } = data.projects.find((p) => p.personal)!;

test("every command in help answers", () => {
  for (const { a } of out("help").lines) for (const name of a.replace(/ [<[].*/, "").split(", ")) assert.ok(!out(name).lines[0]?.a.startsWith("Unknown"), name);
});

test("lists come from the content", () => {
  assert.ok(out("projects").lines.some((l) => l.href === `/projects/${slug}/`));
  assert.ok(out("  SEARCH   laravel ").lines.some((l) => l.b === "Laravel"));
  assert.equal(out("search kotlin").lines[0].error, true);
  assert.equal(out("contact").lines[0].href, `mailto:${data.email}`);
});

test("actions", () => {
  assert.deepEqual(out(`open ${slug}`).action, { type: "go", href: `/projects/${slug}/` });
  assert.equal(out("open nothing").action, undefined);
  assert.deepEqual(out("theme").action, { type: "theme", time: "day" });
  assert.deepEqual(out("theme local").action, { type: "theme", time: "local" });
  assert.equal(out("theme pink").action, undefined);
  assert.equal(out("clear").action?.type, "clear");
  assert.equal(out("exit").action?.type, "close");
  assert.equal(out("sudo rm -rf /").lines[0].a, "Permission granted.");
  assert.equal(out("git blame").lines[0].a, "blame");
});

test("unknown commands suggest the nearest one", () => {
  assert.equal(out("skils").lines[0].b, "Did you mean skills?");
  assert.equal(out("qqqqqqqq").lines[0].b, "Type help to see what works");
  assert.deepEqual(out("   ").lines, []);
});

test("Tab completion", () => {
  assert.equal(complete("sk", data)[0], "skills");
  assert.ok(complete(`open ${slug[0]}`, data).includes(`open ${slug}`));
  assert.deepEqual(complete("", data), []);
  assert.deepEqual(complete("zzz", data), []);
});

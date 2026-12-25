import assert from "node:assert/strict";
import { test } from "node:test";
import { loadContent } from "../../src/lib/content.ts";
import { buildSearchIndex, search, searchGroups } from "../../src/lib/search.ts";
import { isFilled, segments } from "../../src/lib/text.ts";

const content = loadContent();
const index = buildSearchIndex(content);
const project = content.projects.find((p) => !p.experience)!;

test("every group has entries", () => {
  for (const group of searchGroups) assert.ok(index.some((e) => e.group === group), group);
});

test("plain filter, all words, any case", () => {
  assert.ok(search(index, project.title.toUpperCase()).some((e) => e.title === project.title));
  assert.ok(search(index, project.title.split(" ").reverse().join(" ")).some((e) => e.href === `/projects/${project.slug}/`));
  assert.deepEqual(search(index, "kotlin"), []);
  assert.deepEqual(search(index, "  "), []);
});

test("placeholders can be hidden", () => {
  assert.equal(segments("a [b] **c**").length, 4);
  assert.equal(isFilled("[x]", false), false);
  assert.equal(isFilled("[x]", true), true);
});

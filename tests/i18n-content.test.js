import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { contentUnits, contentRows, contentStatus, checkContent, planContentImport, applyContentImport, problemOf } from "../scripts/i18n/content.js";

const EN_ARTICLE = "---\ntitle: Loop\nsection: basics\norder: 1\nsummary: One.\nrelated: [a, b]\n---\n\nText [x](#/learn/lab).\n\n## Head\n";

function setup() {
  const root = mkdtempSync(join(tmpdir(), "i18n-content-"));
  const put = (rel, text) => {
    const file = join(root, ...rel.split("/"));
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, text);
  };
  put("public/content/articles/en/loop.md", EN_ARTICLE);
  put("public/content/articles/en/index.json", "[]");
  put("public/content/pages/en/privacy.md", "---\ntitle: Privacy\n---\n\n## Summary\n");
  put("public/runs/r1.detail.en.json", JSON.stringify({ about: "A", how: "H" }));
  put("public/runs/r1.explanations.en.json", JSON.stringify({ 0: "Zero", 3: "Three" }));
  return { root, put };
}

test("the units are the articles, the pages and every field of the run texts", () => {
  const { root } = setup();
  assert.deepEqual(contentUnits(root).map((u) => u.id), ["article:loop", "page:privacy", "run:r1:detail:about", "run:r1:detail:how", "run:r1:expl:0", "run:r1:expl:3"]);
});

test("status counts what is missing, rows carry English, reference and text", () => {
  const { root, put } = setup();
  put("public/content/articles/sk/loop.md", EN_ARTICLE.replace("Loop", "Slučka"));
  put("public/content/articles/cs/loop.md", "cs text");
  assert.equal(contentStatus(root, "sk").done, 1);
  assert.equal(contentStatus(root, "sk").total, 6);
  const row = contentRows(root, "sk", "cs")[0];
  assert.deepEqual([row.id, row.ref, row.text.includes("Slučka")], ["article:loop", "cs text", true]);
});

test("a translation keeps section, order, related, links and headings", () => {
  const unit = contentUnits(setup().root)[0];
  assert.equal(problemOf(unit, EN_ARTICLE.replace("Loop", "Slučka")), null);
  assert.equal(problemOf(unit, EN_ARTICLE.replace("related: [a, b]", "related: [a]")), "front matter related");
  assert.equal(problemOf(unit, EN_ARTICLE.replace("#/learn/lab", "#/learn/other")), "links");
  assert.equal(problemOf(unit, EN_ARTICLE.replace("## Head", "Head")), "headings");
  assert.equal(problemOf(unit, " "), "empty");
});

test("check lists a missing text and a text that broke the structure", () => {
  const { root, put } = setup();
  put("public/content/articles/sk/loop.md", EN_ARTICLE.replace("order: 1", "order: 2"));
  const kinds = checkContent(root, "sk").map((p) => `${p.kind}:${p.id}`);
  assert.ok(kinds.includes("front matter order:article:loop"));
  assert.ok(kinds.includes("missing:page:privacy"));
});

test("import rejects what breaks the structure and writes the rest, keeping the key order of English", () => {
  const { root } = setup();
  const rows = [
    { id: "article:loop", text: EN_ARTICLE.replace("Loop", "Slučka") },
    { id: "page:privacy", text: "no front matter" },
    { id: "run:r1:detail:how", text: "Ako" },
    { id: "run:r1:detail:about", text: "O" },
    { id: "nope", text: "x" },
  ];
  const plan = planContentImport(root, "sk", rows);
  assert.deepEqual(plan.rejected.map((r) => `${r.id}:${r.reason}`), ["page:privacy:front matter", "nope:unknown id"]);
  assert.equal(plan.changes.length, 3);
  applyContentImport(root, "sk", plan.changes);
  assert.equal(readFileSync(join(root, "public", "runs", "r1.detail.sk.json"), "utf8"), '{\n  "about": "O",\n  "how": "Ako"\n}\n');
  assert.equal(contentStatus(root, "sk").done, 3);
});

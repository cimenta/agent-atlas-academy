import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { uiPath } from "../scripts/i18n/layout.js";
import { findTerms, summarize } from "../scripts/i18n/terms.js";

function setup(rules) {
  const root = mkdtempSync(join(tmpdir(), "i18n-terms-"));
  const put = (file, text) => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  put(uiPath(root, "en"), JSON.stringify({ a: "Evaluator" }));
  put(uiPath(root, "sk"), JSON.stringify({ a: "Hodnotiteľ posúdil návrh.", b: "Hodnotiť je sloveso, evaluator je v poriadku." }));
  put(join(root, "public/content/articles/en/loop.md"), "---\ntitle: Loop\n---\n\nText\n");
  put(join(root, "public/content/articles/sk/loop.md"), "---\ntitle: Slučka s hodnotiteľom\n---\n\nHodnotiteľovi sa to páči.\n");
  put(join(root, "i18n", "terms.sk.json"), JSON.stringify({ rules }));
  return root;
}

test("an avoided translation is found in every layer, with the term to use", () => {
  const root = setup([{ term: "evaluator", use: "evaluator", avoid: ["hodnotite[ľl]\\w*"] }]);
  const hits = findTerms(root, "sk");
  assert.deepEqual(hits.map((h) => `${h.id}|${h.match}|${h.use}`).sort(), ["article:loop|Hodnotiteľovi|evaluator", "article:loop|hodnotiteľom|evaluator", "a|Hodnotiteľ|evaluator"]);
});

test("a verb that only starts like the term is not a hit, and a rule can be a warning only", () => {
  const root = setup([{ term: "evaluator", use: "evaluator", avoid: ["hodnotite[ľl]\\w*"] }, { term: "x", use: "x", avoid: ["páči"], warn: true }]);
  const hits = findTerms(root, "sk");
  assert.equal(hits.some((h) => h.id === "b"), false);
  const s = summarize(hits);
  assert.deepEqual([s.enforced, s.warnings], [3, 1]);
});

test("a language without a terms file has no hits", () => {
  const root = setup([]);
  assert.deepEqual(findTerms(root, "cs"), []);
});

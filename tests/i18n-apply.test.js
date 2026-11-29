import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { uiPath } from "../scripts/i18n/layout.js";
import { groupByLanguage, planLanguage, writePlan } from "../scripts/i18n/apply.js";

function setup() {
  const root = mkdtempSync(join(tmpdir(), "i18n-apply-"));
  const put = (file, text) => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  put(uiPath(root, "en"), JSON.stringify({ a: "Hello {n}", b: "Bye" }));
  put(uiPath(root, "cs"), JSON.stringify({ a: "Ahoj {n}", b: "Nashle" }));
  put(uiPath(root, "sk"), JSON.stringify({ a: "Ahoj {n}" }));
  put(join(root, "public/content/articles/en/loop.md"), "---\ntitle: Loop\nsection: basics\norder: 1\nrelated: [a]\n---\n\nText\n");
  return { root };
}

test("rows are grouped by language; a row with no or an unknown language is rejected", () => {
  const { byLanguage, rejected } = groupByLanguage([{ id: "a", lang: "sk", text: "x" }, { id: "b", lang: "cs", text: "y" }, { id: "c", text: "z" }, { id: "d", lang: "xx", text: "z" }, { id: "e", lang: "sk", text: "w" }]);
  assert.deepEqual([...byLanguage.keys()], ["sk", "cs"]);
  assert.equal(byLanguage.get("sk").length, 2);
  assert.deepEqual(rejected.map((r) => `${r.id}:${r.reason}`), ["c:no language", "d:unknown language xx"]);
});

test("one batch changes the interface and an article of different languages, and rejects what breaks the structure", () => {
  const { root } = setup();
  const sk = planLanguage(root, "sk", [{ id: "ui:b", text: "Ahoj" }, { id: "a", text: "Ahoj" }, { id: "article:loop", text: "---\ntitle: Slučka\nsection: basics\norder: 1\nrelated: [a]\n---\n\nText\n" }]);
  assert.deepEqual(sk.rejected.map((r) => `${r.id}:${r.reason}`), ["a:placeholder"]);
  assert.equal(sk.changes.length, 2);
  const cs = planLanguage(root, "cs", [{ id: "b", text: "Čau" }]);
  writePlan(root, "sk", sk);
  writePlan(root, "cs", cs);
  assert.equal(JSON.parse(readFileSync(uiPath(root, "sk"), "utf8")).b, "Ahoj");
  assert.equal(JSON.parse(readFileSync(uiPath(root, "cs"), "utf8")).b, "Čau");
  assert.match(readFileSync(join(root, "public/content/articles/sk/loop.md"), "utf8"), /Slučka/);
});

test("English can be changed the same way", () => {
  const { root } = setup();
  const en = planLanguage(root, "en", [{ id: "b", text: "Goodbye" }]);
  writePlan(root, "en", en);
  assert.equal(JSON.parse(readFileSync(uiPath(root, "en"), "utf8")).b, "Goodbye");
});

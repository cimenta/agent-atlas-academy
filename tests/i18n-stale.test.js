import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { uiPath } from "../scripts/i18n/layout.js";
import { hashOf, sourceMap, syncIds, staleIds, syncFile } from "../scripts/i18n/stale.js";
import { planLanguage, writePlan } from "../scripts/i18n/apply.js";

function setup() {
  const root = mkdtempSync(join(tmpdir(), "i18n-stale-"));
  const put = (file, text) => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  put(uiPath(root, "en"), JSON.stringify({ a: "Hello", b: "Bye", "p.one": "1 run", "p.other": "{n} runs" }));
  put(uiPath(root, "sk"), JSON.stringify({ a: "Ahoj", b: "Zbohom", "p.one": "1 beh", "p.few": "{n} behy", "p.other": "{n} behov" }));
  put(join(root, "public/content/articles/en/loop.md"), "---\ntitle: Loop\n---\n\nText\n");
  put(join(root, "public/content/articles/sk/loop.md"), "---\ntitle: Slučka\n---\n\nText\n");
  return { root, put };
}

test("the hash ignores line endings and spaces at the ends", () => {
  assert.equal(hashOf("a\r\nb \n"), hashOf("a\nb"));
  assert.notEqual(hashOf("a"), hashOf("b"));
});

test("the source map holds the English of every text the language has, plural forms from the .other form", () => {
  const { root } = setup();
  const map = sourceMap(root, "sk");
  assert.equal(map.get("p.few"), "{n} runs");
  assert.equal(map.get("article:loop").includes("Loop"), true);
  assert.equal(map.has("page:privacy"), false);
});

test("without a baseline every text is unknown; after sync none; after English changes the text is stale", () => {
  const { root, put } = setup();
  assert.equal(staleIds(root, "sk").unknown.length, 6);
  assert.equal(staleIds(root, "sk").stale.length, 0);
  syncIds(root, "sk");
  assert.deepEqual([staleIds(root, "sk").stale, staleIds(root, "sk").unknown], [[], []]);
  put(uiPath(root, "en"), JSON.stringify({ a: "Hello there", b: "Bye", "p.one": "1 run", "p.other": "{n} runs" }));
  put(join(root, "public/content/articles/en/loop.md"), "---\ntitle: Loop\n---\n\nChanged\n");
  assert.deepEqual(staleIds(root, "sk").stale.sort(), ["a", "article:loop"]);
});

test("syncing some ids leaves the others alone", () => {
  const { root, put } = setup();
  syncIds(root, "sk");
  put(uiPath(root, "en"), JSON.stringify({ a: "New", b: "New too", "p.one": "1 run", "p.other": "{n} runs" }));
  syncIds(root, "sk", ["a"]);
  assert.deepEqual(staleIds(root, "sk").stale, ["b"]);
});

test("a change written by apply is in sync, English has no baseline", () => {
  const { root, put } = setup();
  syncIds(root, "sk");
  put(uiPath(root, "en"), JSON.stringify({ a: "Hello there", b: "Bye", "p.one": "1 run", "p.other": "{n} runs" }));
  const plan = planLanguage(root, "sk", [{ id: "a", text: "Ahoj tam" }]);
  writePlan(root, "sk", plan);
  assert.deepEqual(staleIds(root, "sk").stale, []);
  writePlan(root, "en", planLanguage(root, "en", [{ id: "b", text: "Goodbye" }]));
  assert.equal(existsSync(syncFile(root, "en")), false);
  assert.deepEqual(staleIds(root, "sk").stale, ["b"]);
  assert.equal(JSON.parse(readFileSync(syncFile(root, "sk"), "utf8")).a, hashOf("Hello there"));
});

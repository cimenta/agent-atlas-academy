import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { uiPath, readUi } from "../scripts/i18n/layout.js";
import { checkUi } from "../scripts/i18n/check.js";
import { uiStatus } from "../scripts/i18n/status.js";
import { scaffoldUi } from "../scripts/i18n/scaffold.js";
import { exportRows, parseExport, planImport, applyImport } from "../scripts/i18n/exchange.js";

const en = { a: "Hello", b: "{n} runs", "plural.one": "1 run", "plural.other": "{n} runs", help: "### Title {#anchor}\n\nText\n\n{related: x, y}" };
const kinds = (problems) => problems.map((p) => `${p.kind}:${p.id}`).sort();

test("uiPath and readUi follow the registry", () => {
  const root = mkdtempSync(join(tmpdir(), "i18n-"));
  mkdirSync(join(root, "public", "lang", "sk"), { recursive: true });
  writeFileSync(join(root, "public", "lang", "sk", "ui.json"), JSON.stringify({ a: "Ahoj" }));
  assert.equal(uiPath(root, "sk"), join(root, "public", "lang", "sk", "ui.json"));
  assert.deepEqual(readUi(root, "sk"), { a: "Ahoj" });
  assert.deepEqual(readUi(root, "cs"), {});
});

test("check finds a missing id, an extra id and an empty text", () => {
  const sk = { a: "", b: "{n} behy", "plural.one": "1 beh", "plural.few": "{n} behy", "plural.other": "{n} behov", help: "### Titul {#anchor}\n\nText\n\n{related: x, y}", zzz: "x" };
  assert.deepEqual(kinds(checkUi(en, sk, "sk")), ["empty:a", "extra:zzz"]);
  const lacking = { b: "{n} behy", "plural.one": "1", "plural.few": "{n}", "plural.other": "{n}", help: "### T {#anchor}\n\nx\n\n{related: x, y}" };
  assert.deepEqual(kinds(checkUi(en, lacking, "sk")), ["missing:a"]);
});

test("check finds a lost or an added placeholder", () => {
  const base = { a: "Ahoj", "plural.one": "1", "plural.few": "{n}", "plural.other": "{n}", help: en.help };
  assert.deepEqual(kinds(checkUi(en, { ...base, b: "behy" }, "sk")), ["placeholder:b"]);
  assert.deepEqual(kinds(checkUi(en, { ...base, b: "{m} behy" }, "sk")), ["placeholder:b"]);
});

test("check finds a lost anchor or a changed related line", () => {
  const base = { a: "Ahoj", b: "{n}", "plural.one": "1", "plural.few": "{n}", "plural.other": "{n}" };
  assert.deepEqual(kinds(checkUi(en, { ...base, help: "### Titul\n\nText\n\n{related: x, y}" }, "sk")), ["markup:help"]);
  assert.deepEqual(kinds(checkUi(en, { ...base, help: "### Titul {#anchor}\n\nText\n\n{related: x}" }, "sk")), ["markup:help"]);
});

test("check needs the plural forms of the language", () => {
  const base = { a: "Ahoj", b: "{n}", help: en.help };
  assert.deepEqual(kinds(checkUi(en, { ...base, "plural.one": "1", "plural.other": "{n}" }, "sk")), ["plural:plural"]);
  assert.deepEqual(kinds(checkUi(en, { ...base, "plural.one": "1", "plural.other": "{n}" }, "en")), []);
});

test("status counts the finished texts and lists the missing ones", () => {
  const s = uiStatus(en, { a: "Ahoj", b: "" });
  assert.equal(s.total, 5);
  assert.equal(s.done, 1);
  assert.deepEqual(s.missing.sort(), ["b", "help", "plural.one", "plural.other"].sort());
});

test("scaffold keeps the translated text, adds empty texts and the plural forms of the language", () => {
  const out = scaffoldUi(en, { a: "Ahoj", old: "stary" }, "sk");
  assert.equal(out.a, "Ahoj");
  assert.equal(out.old, "stary");
  assert.equal(out.b, "");
  assert.equal(out["plural.few"], "");
  assert.deepEqual(Object.keys(scaffoldUi(en, null, "en")).sort(), Object.keys(en).sort());
});

test("export has a row for every id, the reference only when asked", () => {
  const rows = exportRows(en, { a: "Ahoj" }, null, "sk");
  assert.ok(rows.every((r) => !("ref" in r)));
  assert.deepEqual(rows.find((r) => r.id === "a"), { id: "a", en: "Hello", text: "Ahoj" });
  assert.equal(rows.find((r) => r.id === "plural.few").en, "{n} runs");
  const withRef = exportRows(en, { a: "Ahoj" }, { a: "Ahoj cs" }, "sk");
  assert.equal(withRef.find((r) => r.id === "a").ref, "Ahoj cs");
});

test("import rejects an unknown id, an empty text and a placeholder mismatch, and a file of another language", () => {
  const rows = [{ id: "a", en: "Hello", text: "Zdravim" }, { id: "nope", en: "", text: "x" }, { id: "b", en: "{n} runs", text: "" }, { id: "plural.other", en: "", text: "behy" }];
  const plan = planImport(en, { a: "Ahoj", b: "{n}" }, rows, "sk");
  assert.deepEqual(plan.changes, [{ id: "a", from: "Ahoj", to: "Zdravim" }]);
  assert.deepEqual(plan.rejected.map((r) => `${r.id}:${r.reason}`), ["nope:unknown id", "b:empty", "plural.other:placeholder"]);
  assert.throws(() => parseExport({ format: 1, language: "cs", rows: [] }, "sk"), /language/);
  assert.throws(() => parseExport({ format: 2, language: "sk", rows: [] }, "sk"), /format/);
  assert.deepEqual(parseExport({ format: 1, language: "sk", rows }, "sk"), rows);
});

test("import applies only the accepted changes and an unchanged round trip changes nothing", () => {
  const current = { a: "Ahoj", b: "{n} behy" };
  const same = planImport(en, current, exportRows(en, current, null, "sk"), "sk");
  assert.deepEqual(same.changes, []);
  const plan = planImport(en, current, [{ id: "a", en: "", text: "Cau" }, { id: "b", en: "", text: "" }], "sk");
  assert.deepEqual(applyImport(current, plan.changes), { a: "Cau", b: "{n} behy" });
});

import { readFileSync } from "node:fs";
test("the Slovak glossary has the agreed terms", () => {
  const glossary = JSON.parse(readFileSync(new URL("../i18n/glossary.sk.json", import.meta.url), "utf8"));
  for (const term of ["agent", "run", "pattern", "handoff", "supervisor", "router", "evaluator", "debate", "provider", "key", "token", "memory", "tool", "student", "library", "replay", "template", "simple view", "full view", "step", "limit", "guardrail"]) {
    assert.equal(typeof glossary[term], "string", term);
    assert.ok(glossary[term].trim() !== "", term);
  }
  assert.equal(glossary.student, "študent");
});

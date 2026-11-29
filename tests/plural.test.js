import { test } from "node:test";
import assert from "node:assert/strict";
import { pluralKey, tPlural } from "../public/js/plural.js";

test("Czech and Slovak plural forms", () => {
  for (const lang of ["cs", "sk"]) {
    assert.equal(pluralKey(lang, 1), "one", lang);
    for (const n of [2, 3, 4]) assert.equal(pluralKey(lang, n), "few", `${lang} ${n}`);
    for (const n of [0, 5, 11, 100]) assert.equal(pluralKey(lang, n), "other", `${lang} ${n}`);
    assert.equal(pluralKey(lang, 1.5), "many", lang);
  }
});

test("English plural forms", () => {
  assert.equal(pluralKey("en", 1), "one");
  assert.equal(pluralKey("en", 2), "other");
  assert.equal(pluralKey("en", 0), "other");
});

test("tPlural picks the form of the language and falls back to other", () => {
  const table = { "r.one": "1 běh", "r.few": "{n} běhy", "r.other": "{n} běhů" };
  const t = (key, params = {}) => (key in table ? table[key].replace("{n}", params.n) : key);
  assert.equal(tPlural(t, "r", 1, "cs"), "1 běh");
  assert.equal(tPlural(t, "r", 3, "cs"), "3 běhy");
  assert.equal(tPlural(t, "r", 7, "cs"), "7 běhů");
  assert.equal(tPlural(t, "r", 3, "en"), "3 běhů");
  assert.equal(tPlural(t, "r", 1.5, "cs"), "1.5 běhů");
});

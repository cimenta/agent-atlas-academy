import { test } from "node:test";
import assert from "node:assert/strict";
import { blockOf, splitLong, packInto, uiUnits } from "../scripts/i18n/pack.js";

const LANGS = ["en", "cs", "sk"];

test("a block shows every language under one id and says what is missing", () => {
  const block = blockOf("ui:a", { en: "Hello", cs: "Ahoj" }, LANGS);
  assert.equal(block, "### ui:a\n<en>\nHello\n</en>\n<cs>\nAhoj\n</cs>\n<sk>\n(missing)\n</sk>\n");
});

test("a long text is cut at headings in every language, only when the counts agree", () => {
  const mk = (a, b) => `${a}\n\n## One\n\n${b}\n\n## Two\n\nend`;
  const parts = splitLong("x", { en: mk("a", "b"), cs: mk("á", "é"), sk: mk("ä", "ë") }, 10);
  assert.deepEqual(parts.map((p) => p.id), ["x#1", "x#2", "x#3"]);
  assert.equal(parts[1].texts.sk.startsWith("## One"), true);
  const uneven = splitLong("x", { en: mk("a", "b"), cs: "no headings but long enough", sk: mk("ä", "ë") }, 10);
  assert.deepEqual(uneven.map((p) => p.id), ["x"]);
  assert.deepEqual(splitLong("x", { en: "short" }, 10).map((p) => p.id), ["x"]);
});

test("blocks are packed into files up to a size, in order, none cut", () => {
  const files = packInto(["aaaa", "bbbb", "cc", "dddddd"], 8);
  assert.deepEqual(files, [["aaaa", "bbbb"], ["cc", "dddddd"]]);
  assert.deepEqual(packInto(["tooooolong"], 4), [["tooooolong"]]);
});

test("the interface units take English keys first, then keys only another language has", () => {
  const units = uiUnits({ en: { a: "A", b: "B" }, cs: { a: "Á" }, sk: { a: "Ä", "b.few": "x" } });
  assert.deepEqual(units.map((u) => u.id), ["ui:a", "ui:b", "ui:b.few"]);
  assert.equal(units[0].texts.cs, "Á");
});

test("a language text whose English changed is marked stale, also in a part of a long text", () => {
  const block = blockOf("ui:a#2", { en: "x", cs: "y", sk: "z" }, LANGS, { sk: new Set(["ui:a"]) });
  assert.match(block, /<sk stale>/);
  assert.doesNotMatch(block, /<cs stale>/);
});

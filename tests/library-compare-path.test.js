import { test } from "node:test";
import assert from "node:assert/strict";
import { compareSteps, drawComparePath } from "../public/js/library-compare-path.js";

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener() {}
  append(...nodes) { this.children.push(...nodes); }
  find(pred, out = []) { for (const c of this.children) if (c instanceof El) { if (pred(c)) out.push(c); c.find(pred, out); } return out; }
  get text() { return this.children.map((c) => c.text).join(" "); }
}
const doc = { createElement: (tag) => new El(tag), createTextNode: (text) => ({ text }) };
const t = (k, p) => (p ? `${k}|${Object.values(p).join(",")}` : k);
const sets = [{ id: "note", article: "x", simple: true, runs: [] }, { id: "trip", article: "y", simple: false, runs: [] }];
const cards = (root) => root.find((e) => e.attrs["data-ui"] === "compare-step");

test("the steps are the Simple set, the reading article, then the other sets", () => {
  assert.deepEqual(compareSteps(sets).map((s) => [s.kind, s.id, s.simple]), [["set", "note", true], ["article", "how-to-compare-runs", true], ["set", "trip", false]]);
  assert.deepEqual(compareSteps(sets.slice(1)).map((s) => s.id), ["how-to-compare-runs", "trip"]);
  assert.deepEqual(compareSteps([]).map((s) => s.id), ["how-to-compare-runs"]);
});

test("Full: three cards, none locked, linking to the set, the article and the other set", () => {
  const root = drawComparePath({ doc, t, sets, simple: false });
  assert.equal(cards(root).length, 3);
  assert.equal(root.find((e) => "data-lock" in e.attrs).length, 0);
  assert.deepEqual(root.find((e) => e.tag === "a" && e.attrs["data-ui"] === "compare-open").map((a) => a.attrs.href), ["#/play/compare/note", "#/learn/how-to-compare-runs", "#/play/compare/trip"]);
});

test("Simple: the Full set step is locked and has no link", () => {
  const root = drawComparePath({ doc, t, sets, simple: true });
  const [a, b, c] = cards(root);
  assert.equal("data-lock" in c.attrs, true);
  assert.equal("data-lock" in a.attrs || "data-lock" in b.attrs, false);
  assert.equal(c.find((e) => e.tag === "a").length, 0);
  assert.equal(root.find((e) => e.tag === "a").length, 2);
});

test("a set step shows its question", () => {
  assert.match(drawComparePath({ doc, t, sets, simple: false }).text, /compare\.set\.note\.stepQuestion/);
});

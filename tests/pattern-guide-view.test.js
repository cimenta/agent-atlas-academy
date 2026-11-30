import { test } from "node:test";
import assert from "node:assert/strict";
import { drawGuide } from "../public/js/pattern-guide-view.js";

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  find(pred, out = []) { for (const c of this.children) if (c instanceof El) { if (pred(c)) out.push(c); c.find(pred, out); } return out; }
  get text() { return this.children.map((c) => c.text).join(" "); }
}
const doc = { createElement: (tag) => new El(tag), createTextNode: (text) => ({ text }) };
const t = (k, p) => (p ? `${k}|${Object.values(p).join(",")}` : k);
const ui = (root, name) => root.find((e) => e.attrs["data-ui"] === name);
const runs = [{ id: "sequential-simple" }, { id: "sequential-complex" }, { id: "router-simple" }];
const draw = (over = {}) => drawGuide({ doc, t, runs, simple: false, problem: "all", onProblem() {}, ...over });
const card = (root, pattern) => ui(root, "guide-card").find((c) => c.attrs["data-pattern"] === pattern);

test("every problem shows the ten patterns; one problem shows only its own", () => {
  assert.equal(ui(draw(), "guide-card").length, 10);
  assert.deepEqual(ui(draw({ problem: "dep" }), "guide-card").map((c) => c.attrs["data-pattern"]), ["sequential", "planexec"]);
});

test("a problem pill calls onProblem with the problem, and All is among the pills", () => {
  const seen = [];
  const root = draw({ onProblem: (p) => seen.push(p) });
  const pills = ui(root, "guide-problem");
  assert.equal(pills.length, 5);
  pills.find((b) => b.attrs["data-problem"] === "who").listeners.click[0]({});
  assert.deepEqual(seen, ["who"]);
});

test("an example is a link to the run when it is recorded, and a plain note when it is not", () => {
  const root = draw();
  const complexOf = (id) => ui(card(root, id), "guide-example").find((e) => e.attrs["data-kind"] === "complex");
  assert.equal(complexOf("sequential").tag, "a");
  assert.equal(complexOf("sequential").attrs.href, "#/play/run/sequential-complex");
  const evaluatorComplex = complexOf("evaluator");
  assert.equal(evaluatorComplex.tag, "span");
  assert.match(evaluatorComplex.text, /guide\.notRecorded/);
});

test("each card links to Create and to its article", () => {
  const c = card(draw(), "router");
  assert.equal(c.find((e) => e.attrs.href === "#/play/create").length, 1);
  assert.equal(c.find((e) => e.attrs.href === "#/learn/router").length, 1);
});

test("in Simple the six patterns beyond the first four are locked, and every complex example is locked", () => {
  const root = draw({ simple: true });
  const locked = ui(root, "guide-card").filter((c) => "data-lock" in c.attrs).map((c) => c.attrs["data-pattern"]);
  assert.deepEqual(locked, ["supervisor", "handoff", "voting", "debate", "mapreduce", "planexec"]);
  const complex = ui(root, "guide-example").filter((e) => e.attrs["data-kind"] === "complex");
  assert.equal(complex.length, 10);
  assert.ok(complex.every((e) => "data-lock" in e.attrs));
});

test("in Full nothing is locked", () => {
  assert.equal(draw().find((e) => "data-lock" in e.attrs).length, 0);
});

test("answering the three questions shows the pattern that recommend gives", () => {
  const root = draw();
  const answer = (q, v) => ui(root, `guide-${q}-${v}`)[0].listeners.change[0]({});
  assert.equal(ui(root, "guide-result")[0].text, "");
  answer("q1", "y");
  answer("q2", "n");
  assert.equal(ui(root, "guide-result")[0].text, "");
  answer("q3", "y");
  assert.match(ui(root, "guide-result")[0].text, /guide\.chooser\.result\.evaluator/);
  answer("q2", "y");
  assert.match(ui(root, "guide-result")[0].text, /guide\.chooser\.result\.router/);
});

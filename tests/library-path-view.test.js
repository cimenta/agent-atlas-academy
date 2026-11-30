import { test } from "node:test";
import assert from "node:assert/strict";
import { drawPath, drawFilterBar } from "../public/js/library-path-view.js";

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  append(...nodes) { this.children.push(...nodes); }
  find(pred, out = []) { for (const c of this.children) if (c instanceof El) { if (pred(c)) out.push(c); c.find(pred, out); } return out; }
  get text() { return this.children.map((c) => c.text).join(" "); }
}
const doc = { createElement: (tag) => new El(tag), createElementNS: (ns, tag) => new El(tag), createTextNode: (text) => ({ text }) };
const t = (k, p) => (p ? `${k}|${Object.values(p).join(",")}` : k);
const ui = (root, name) => root.find((e) => e.attrs["data-ui"] === name);

const items = [
  { id: "a", title: "Alpha", pattern: "sequential", level: 1, paths: { patterns: 1 }, tags: ["basics"] },
  { id: "b", title: "Beta", pattern: "parallel", level: 1, paths: { patterns: 2 }, tags: ["basics", "cost"], kind: "pair" },
  { id: "c", title: "Gamma", pattern: "debate", level: 2, paths: { patterns: 3 }, tags: ["cost"] },
  { id: "d", title: "Delta", pattern: "router", level: 2, paths: { patterns: 4 }, tags: [] },
];
const base = (over = {}) => ({ doc, t, items, goal: "patterns", tags: [], done: new Set(), tagLabel: (x) => x, teachesOf: (i) => `teaches ${i.id}`, filterBar: new El("div"), onGoal() {}, onToggleDone() {}, onOpen() {}, ...over });

test("the levels are tabs, the empty level has none, and only the steps of the chosen level are listed", () => {
  const root = drawPath(base());
  const tabs = ui(root, "path-level-tab");
  assert.equal(tabs.length, 2);
  assert.match(tabs[0].text, /path\.level\.1/);
  assert.match(tabs[1].text, /path\.level\.2/);
  assert.equal(tabs[0].attrs["aria-selected"], "true");
  assert.equal(tabs[1].attrs["aria-selected"], "false");
  assert.deepEqual(ui(root, "path-step").map((s) => s.attrs["data-run"]), ["a", "b"]);
  assert.match(ui(root, "path-step")[0].text, /Alpha/);
  assert.deepEqual(ui(drawPath(base({ level: 2 })), "path-step").map((s) => s.attrs["data-run"]), ["c", "d"]);
});

test("a level without runs falls back to the first level that has runs", () => {
  assert.deepEqual(ui(drawPath(base({ level: 3 })), "path-step").map((s) => s.attrs["data-run"]), ["a", "b"]);
});

test("a tab calls onLevel with its level", () => {
  const log = [];
  const root = drawPath(base({ onLevel: (l) => log.push(l) }));
  ui(root, "path-level-tab")[1].listeners.click[0]();
  assert.deepEqual(log, [2]);
});

test("simple: the tabs of the harder levels are locked and do nothing, and level 1 is shown even when level 2 was chosen", () => {
  const log = [];
  const root = drawPath(base({ simple: true, level: 2, onLevel: (l) => log.push(l) }));
  const tabs = ui(root, "path-level-tab");
  assert.equal("data-lock" in tabs[0].attrs, false);
  assert.equal("data-lock" in tabs[1].attrs, true);
  assert.equal((tabs[1].listeners.click ?? []).length, 0);
  assert.deepEqual(ui(root, "path-step").map((s) => s.attrs["data-run"]), ["a", "b"]);
  assert.deepEqual(log, []);
});

test("simple: the goals other than the patterns are locked and do not call onGoal", () => {
  const log = [];
  const goals = ui(drawPath(base({ simple: true, onGoal: (g) => log.push(g) })), "path-goal");
  assert.equal("data-lock" in goals[0].attrs, false);
  for (const g of goals.slice(1, 4)) {
    assert.equal("data-lock" in g.attrs, true, g.attrs["data-goal"]);
    assert.equal((g.listeners.click ?? []).length, 0);
  }
  assert.equal(goals[4].attrs["data-goal"], "compare");
  assert.equal("data-lock" in goals[4].attrs, false);
  goals[0].listeners.click[0]();
  assert.deepEqual(log, ["patterns"]);
});

test("tags keep only the steps that carry them, and a goal left empty says so", () => {
  const some = drawPath(base({ tags: ["cost"] }));
  assert.deepEqual(ui(some, "path-step").map((s) => s.attrs["data-run"]), ["b"]);
  assert.deepEqual(ui(drawPath(base({ tags: ["cost"], level: 2 })), "path-step").map((s) => s.attrs["data-run"]), ["c"]);
  const none = drawPath(base({ tags: ["nothing"] }));
  assert.equal(ui(none, "path-step").length, 0);
  assert.equal(ui(none, "path-empty").length, 1);
});

test("the Continue box is there only when something is done and a step is left", () => {
  assert.equal(ui(drawPath(base()), "path-next").length, 0);
  const some = drawPath(base({ done: new Set(["patterns:a"]) }));
  assert.equal(ui(some, "path-next").length, 1);
  assert.match(ui(some, "path-next")[0].text, /Beta/);
  const all = drawPath(base({ done: new Set(["patterns:a", "patterns:b", "patterns:c", "patterns:d"]) }));
  assert.equal(ui(all, "path-next").length, 0);
  assert.equal(ui(all, "path-all-done").length, 1);
});

test("a done step has a green Open button, and Open comes before Done in the right column", () => {
  const root = drawPath(base({ done: new Set(["patterns:a"]) }));
  const [first, second] = ui(root, "path-step");
  assert.match(first.attrs.class, /done/);
  assert.doesNotMatch(second.attrs.class, /done/);
  const right = first.find((e) => String(e.attrs.class) === "pright")[0];
  const buttons = right.find((e) => e.tag === "button");
  assert.equal(buttons[0].attrs["data-ui"], "step-open");
  assert.equal(buttons[1].attrs["data-ui"], "step-done");
  assert.match(buttons[1].text, /path\.undo/);
  assert.match(second.find((e) => e.attrs["data-ui"] === "step-done")[0].text, /path\.done/);
});

test("in the row of the step the level dots come before the step number and then Open", () => {
  const row = ui(drawPath(base()), "path-step")[0].find((e) => String(e.attrs.class) === "prow")[0];
  const kinds = row.children.map((c) => c.attrs["data-ui"]);
  assert.deepEqual(kinds, ["run-level", "run-step", "step-open"]);
});

test("the buttons call back with the goal and the run", () => {
  const log = [];
  const root = drawPath(base({ onToggleDone: (...a) => log.push(["done", ...a]), onOpen: (id) => log.push(["open", id]), onGoal: (g) => log.push(["goal", g]) }));
  ui(root, "step-done")[0].listeners.click[0]();
  ui(root, "step-open")[1].listeners.click[0]();
  ui(root, "path-goal")[1].listeners.click[0]();
  assert.deepEqual(log, [["done", "patterns", "a", true], ["open", "b"], ["goal", "save"]]);
});

test("the five goals are buttons with the chosen one pressed and a progress bar", () => {
  const goals = ui(drawPath(base({ done: new Set(["patterns:a"]) })), "path-goal");
  assert.equal(goals.length, 5);
  assert.equal(goals[0].attrs["aria-pressed"], "true");
  assert.equal(goals[1].attrs["aria-pressed"], "false");
  assert.match(goals[0].find((e) => e.tag === "i")[0].attrs.style, /width:25%/);
});

test("a goal without runs says so", () => {
  const root = drawPath(base({ goal: "wrong" }));
  assert.equal(ui(root, "path-step").length, 0);
  assert.equal(ui(root, "path-empty").length, 1);
});

test("the filter bar shows the chosen tags, removes one, clears all, and switches the list to the goal", () => {
  const log = [];
  const bar = drawFilterBar({ doc, t, tags: ["cost", "basics"], goal: "patterns", onlyGoal: true, tagLabel: (x) => x.toUpperCase(), onRemove: (x) => log.push(["remove", x]), onClear: () => log.push(["clear"]), onOnlyGoal: (on) => log.push(["only", on]) });
  const chips = ui(bar, "tag-chip");
  assert.equal(chips.length, 2);
  assert.match(chips[0].text, /COST/);
  chips[0].listeners.click[0]();
  ui(bar, "tags-clear")[0].listeners.click[0]();
  const box = ui(bar, "only-goal")[0];
  assert.equal(box.attrs.checked, "");
  box.checked = false;
  box.listeners.change[0]({ target: box });
  assert.deepEqual(log, [["remove", "cost"], ["clear"], ["only", false]]);
  const empty = drawFilterBar({ doc, t, tags: [], goal: "patterns", onlyGoal: false, tagLabel: (x) => x, onRemove() {}, onClear() {}, onOnlyGoal() {} });
  assert.equal(ui(empty, "tag-chip").length, 0);
  assert.equal(ui(empty, "tags-clear").length, 0);
  assert.equal(ui(empty, "filter-chips").length, 0, "the blue frame is only there while a tag is chosen");
  assert.equal(ui(empty, "only-goal").length, 1, "the checkbox is always there");
  assert.doesNotMatch(empty.text, /path\.filterNone/);
  const names = bar.children.map((c) => c.attrs?.["data-ui"] ?? c.tag);
  assert.deepEqual([names[0], names[1]], ["only-goal-row", "filter-chips"], "the checkbox row is above the blue frame");
});

test("with no goal chosen only the goals and the hint show: no steps, no legend, no empty notice, no limit checkbox", () => {
  const root = drawPath(base({ goal: "" }));
  assert.equal(ui(root, "path-goal").length, 5);
  assert.ok(ui(root, "path-goal").every((b) => b.attrs["aria-pressed"] === "false"));
  assert.equal(ui(root, "path-step").length, 0);
  assert.equal(ui(root, "path-level-tab").length, 0);
  assert.equal(ui(root, "path-legend").length, 0);
  assert.equal(ui(root, "path-empty").length, 0);
  assert.match(root.text, /path\.hint/);
  const bar = drawFilterBar({ doc, t, tags: [], goal: "", onlyGoal: false, tagLabel: (x) => x, onRemove() {}, onClear() {}, onOnlyGoal() {} });
  assert.equal(ui(bar, "only-goal").length, 0);
});

test("a goal card has a count chip and a chip with the study time that is left, and both explain themselves on hover", () => {
  const withTime = items.map((i, n) => ({ ...i, studyMinutes: 10 * (n + 1) }));
  const card = (done) => ui(drawPath(base({ items: withTime, done })), "path-goal")[0];
  const none = card(new Set());
  assert.equal(ui(none, "path-count")[0].text.trim(), "4", "only the number when nothing is done");
  assert.equal(ui(none, "path-time")[0].text.trim(), "1:40");
  assert.equal(ui(none, "path-time")[0].attrs["data-hover-badge"], "1:40");
  assert.equal(ui(none, "path-count")[0].attrs.tabindex, "0");
  const some = card(new Set(["patterns:a", "patterns:d"]));
  assert.match(ui(some, "path-count")[0].text, /path\.card\.someDone\|2,4/);
  assert.equal(ui(some, "path-time")[0].text.trim(), "0:50", "the time of Beta and Gamma is left");
  const all = card(new Set(["patterns:a", "patterns:b", "patterns:c", "patterns:d"]));
  assert.match(ui(all, "path-count")[0].text, /path\.card\.allDone/);
  assert.equal(ui(all, "path-time").length, 0);
});

test("the heading above the goals and the sentence with the count are gone; the hint shows only while no goal is chosen", () => {
  const root = drawPath(base());
  assert.equal(root.find((e) => e.tag === "h2").length, 0);
  assert.equal(ui(root, "path-hint").length, 0);
  assert.doesNotMatch(root.text, /path\.summary/);
  assert.equal(ui(drawPath(base({ goal: "" })), "path-hint").length, 1);
});

const sets = [{ id: "note", article: "a", simple: true, runs: [] }, { id: "trip", article: "b", simple: false, runs: [] }];

test("the goal Compare is the fifth goal, and choosing it shows the compare path instead of the runs", () => {
  const root = drawPath(base({ goal: "compare", sets }));
  assert.equal(ui(root, "path-goal").length, 5);
  assert.equal(ui(root, "path-goal")[4].attrs["aria-pressed"], "true");
  assert.equal(ui(root, "compare-path").length, 1);
  assert.equal(ui(root, "path-level-tab").length, 0);
  assert.equal(ui(root, "path-step").length, 0);
  assert.equal(ui(drawPath(base({ sets })), "compare-path").length, 0);
});

test("the goal Compare has the same card class as the other goals and no limit-to-goal checkbox", () => {
  const root = drawPath(base({ goal: "compare", sets }));
  assert.equal(ui(root, "path-goal")[4].attrs.class, "path-goal");
  assert.equal(ui(drawFilterBar({ doc, t, tags: [], goal: "compare", onlyGoal: false, tagLabel: (x) => x, onRemove() {}, onClear() {}, onOnlyGoal() {} }), "only-goal-row").length, 0);
});

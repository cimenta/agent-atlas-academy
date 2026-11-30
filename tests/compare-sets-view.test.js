import { test } from "node:test";
import assert from "node:assert/strict";
import { drawSets, aboutButton } from "../public/js/compare-sets-view.js";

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
const sets = [
  { id: "note", article: "compare-note-three-patterns", simple: true, runs: [{ id: "a", pattern: "sequential" }, { id: "b", pattern: "router" }] },
  { id: "trip", article: "compare-trip-four-patterns", simple: false, runs: [{ id: "c", pattern: "supervisor" }] },
];
const rec = (id, pattern, over = {}) => ({ id, pattern, recorded: true, agents: 3, calls: 4, tokens: 1200, timeMs: 9000, cost: 0.004, free: false, ...over });
const missing = (id, pattern) => ({ id, pattern, recorded: false, agents: null, calls: null, tokens: null, timeMs: null, cost: null, free: false });
const ui = (root, name) => root.find((e) => e.attrs["data-ui"] === name);
const draw = (over = {}) => drawSets({ doc, t, sets, current: sets[0], rows: [rec("a", "sequential"), rec("b", "router")], missing: [], simple: false, onSet() {}, ...over });
const lock = (e) => "data-lock" in e.attrs;

test("a pill for each set; none locked in Full", () => {
  const pills = ui(draw(), "set-pill");
  assert.deepEqual(pills.map((p) => p.attrs["data-set"]), ["note", "trip"]);
  assert.ok(pills.every((p) => !lock(p)));
});

test("a pill calls onSet; in Simple the Full set is locked and has no listener", () => {
  const seen = [];
  const full = ui(draw({ onSet: (id) => seen.push(id) }), "set-pill");
  full[1].listeners.click[0]({});
  assert.deepEqual(seen, ["trip"]);
  const simple = ui(draw({ simple: true }), "set-pill");
  assert.equal(lock(simple[1]), true);
  assert.equal(simple[1].listeners.click, undefined);
  assert.equal(lock(simple[0]), false);
});

test("the table has a row for each run, and the Tokens and Cost cells are locked in Simple only", () => {
  const rows = ui(draw({ simple: true }), "set-row");
  assert.equal(rows.length, 2);
  for (const row of rows) {
    const cells = row.find((e) => e.tag === "td");
    assert.deepEqual(cells.map(lock), [false, false, false, true, false, true, false]);
  }
  assert.equal(draw().find(lock).length, 0);
});

test("runs that are not recorded show the note and a row without numbers", () => {
  const root = draw({ rows: [missing("a", "sequential"), missing("b", "router")], missing: ["a", "b"] });
  assert.match(ui(root, "set-missing")[0].text, /compare\.notRecorded/);
  for (const row of ui(root, "set-row")) assert.match(row.text, /compare\.notRecordedRow/);
});

test("with one run recorded only that row has numbers", () => {
  const root = draw({ rows: [rec("a", "sequential"), missing("b", "router")], missing: ["b"] });
  const [first, second] = ui(root, "set-row");
  assert.match(first.text, /1,?200|1200/);
  assert.doesNotMatch(second.text, /1,?200|1200/);
  assert.match(second.text, /compare\.notRecordedRow/);
});

test("an unknown cost or time shows a dash", () => {
  const root = draw({ rows: [rec("a", "sequential", { cost: null, timeMs: null }), rec("b", "router")] });
  assert.match(ui(root, "set-row")[0].text, /—/);
});

test("a pick button shows the answer for its pattern", () => {
  const root = draw();
  const buttons = ui(root, "set-pick");
  assert.deepEqual(buttons.map((b) => b.attrs["data-pattern"]), ["sequential", "router"]);
  buttons[1].listeners.click[0]({});
  assert.match(ui(root, "set-pick-out")[0].text, /compare\.set\.note\.pick\.router/);
});

test("the article link moved into the ? card and the line about own runs stays", () => {
  assert.equal(ui(draw(), "set-article").length, 0);
  const own = ui(draw(), "set-own")[0];
  assert.equal(own.find((e) => e.attrs.href === "#/play").length, 1);
  const lockedOwn = ui(draw({ simple: true }), "set-own")[0];
  assert.equal(lock(lockedOwn), true);
  assert.equal(lockedOwn.find((e) => e.tag === "a").length, 0);
});

test("the question shows when a run is recorded", () => {
  assert.equal(ui(draw(), "set-question").length, 1);
});

test("a seventh column What you get shows the note of a recorded row, in Simple too", () => {
  for (const simple of [false, true]) {
    const root = draw({ simple });
    const heads = root.find((e) => e.tag === "th");
    assert.equal(heads.length, 7);
    assert.equal(heads[6].text.trim(), "compare.col.note");
    assert.equal(lock(heads[6]), false);
    const rows = ui(root, "set-row");
    assert.equal(rows[0].find((e) => e.tag === "td")[6].text.trim(), "compare.set.note.note.sequential");
    assert.equal(rows[1].find((e) => e.tag === "td")[6].text.trim(), "compare.set.note.note.router");
  }
});

test("a row that is not recorded spans the numbers and the note, six cells", () => {
  const root = draw({ rows: [missing("a", "sequential"), rec("b", "router")] });
  const cell = ui(root, "set-row")[0].find((e) => e.attrs.colspan)[0];
  assert.equal(cell.attrs.colspan, "6");
});

test("two tabs, Table first; the table pane holds table, question and picks", () => {
  const root = draw({ player: new El("section"), hasPlayer: true, tab: "table" });
  const tabs = ui(root, "set-tab-table").concat(ui(root, "set-tab-player"));
  assert.deepEqual(tabs.map((b) => b.attrs["aria-selected"]), ["true", "false"]);
  assert.equal(ui(root, "set-table").length, 1);
  assert.equal(ui(root, "set-question").length, 1);
  assert.equal(ui(root, "set-pills").length, 1);
});

test("the Player tab shows the player and hides the table; pills and task stay above", () => {
  const player = new El("section");
  player.attrs["data-ui"] = "set-side";
  const root = draw({ player, hasPlayer: true, tab: "player" });
  assert.equal(ui(root, "set-side").length, 1);
  assert.equal(ui(root, "set-table").length, 0);
  assert.equal(ui(root, "set-question").length, 0);
  assert.equal(ui(root, "set-task").length, 1);
  assert.equal(ui(root, "set-pills").length, 1);
});

test("clicking a tab calls onTab with its name", () => {
  const seen = [];
  const root = draw({ player: new El("section"), hasPlayer: true, onTab: (n) => seen.push(n) });
  ui(root, "set-tab-player")[0].listeners.click[0]({});
  assert.deepEqual(seen, ["player"]);
});

test("without a player there are no tabs", () => {
  assert.equal(ui(draw(), "set-tabs").length, 0);
});

test("the ? button opens a card with the article link, and Escape closes it", () => {
  const body = new El("body");
  const handlers = {};
  const d = { ...doc, body, addEventListener: (type, fn) => { handlers[type] = fn; }, removeEventListener: (type) => { delete handlers[type]; } };
  El.prototype.remove = function () { body.children = body.children.filter((c) => c !== this); };
  const button = aboutButton({ doc: d, t, current: sets[0] });
  assert.equal(body.children.length, 0);
  button.listeners.click[0]({});
  const card = ui(body, "set-about-card")[0] ?? body.children[0];
  assert.equal(body.children.length, 1);
  assert.equal(body.find((e) => e.attrs["data-ui"] === "set-article")[0].attrs.href, "#/learn/compare-note-three-patterns");
  assert.match(body.text, /compare\.set\.note\.about/);
  handlers.keydown({ key: "Escape" });
  assert.equal(body.children.length, 0);
  assert.ok(card);
});

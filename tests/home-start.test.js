import { test } from "node:test";
import assert from "node:assert/strict";
import { startCard } from "../public/js/pages.js";

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  append(...nodes) { this.children.push(...nodes); }
  find(pred, out = []) { for (const c of this.children) if (c instanceof El) { if (pred(c)) out.push(c); c.find(pred, out); } return out; }
  get text() { return this.children.map((c) => c.text).join(" "); }
}
const doc = { createElement: (tag) => new El(tag), createTextNode: (text) => ({ text }) };
const t = (k, p) => (p ? `${k}|${Object.values(p).join(",")}` : k);
const items = [
  { id: "a", title: "Alpha", level: 1, paths: { patterns: 1 } },
  { id: "b", title: "Beta", level: 1, paths: { patterns: 2 } },
  { id: "x", title: "Other", level: 1, paths: { save: 1 } },
];
const ui = (root, name) => root.find((e) => e.attrs["data-ui"] === name);
const card = (over = {}) => startCard({ doc, t, items, done: new Set(), onStart() {}, ...over });

test("a library without runs on the path of patterns has no card", () => {
  assert.equal(card({ items: [{ id: "x", title: "X", level: 1, paths: { save: 1 } }] }), null);
  assert.equal(card({ items: [] }), null);
});

test("nothing done shows the empty text and the Start button", () => {
  const root = card();
  assert.match(root.attrs.class, /home-start/);
  assert.match(root.text, /home\.start\.empty/);
  assert.match(ui(root, "start-go")[0].text, /home\.start\.button/);
});

test("one done step shows Continue and the title of the next step", () => {
  const root = card({ done: new Set(["patterns:a"]) });
  assert.match(root.text, /Beta/);
  assert.match(ui(root, "start-go")[0].text, /home\.start\.continue/);
});

test("steps done for other goals do not count", () => {
  const root = card({ done: new Set(["save:x"]) });
  assert.match(root.text, /home\.start\.empty/);
});

test("all done shows the done text, and the button still opens the path", () => {
  const root = card({ done: new Set(["patterns:a", "patterns:b"]) });
  assert.match(root.text, /home\.start\.done/);
  assert.equal(ui(root, "start-go").length, 1);
});

test("the whole card is a button: a click or Enter on it calls onStart, other keys do not", () => {
  let calls = 0;
  const root = card({ onStart: () => { calls += 1; } });
  assert.equal(root.attrs.role, "button");
  root.listeners.click[0]({});
  root.listeners.keydown[0]({ target: root, key: "Enter", preventDefault() {} });
  root.listeners.keydown[0]({ target: root, key: "a", preventDefault() {} });
  root.listeners.keydown[0]({ target: {}, key: "Enter", preventDefault() {} });
  assert.equal(calls, 2);
});

test("the button and the link call onStart", () => {
  let calls = 0;
  const root = card({ onStart: () => { calls += 1; } });
  ui(root, "start-go")[0].listeners.click[0]({ preventDefault() {} });
  ui(root, "start-more")[0].listeners.click[0]({ preventDefault() {} });
  assert.equal(calls, 2);
});

const teaches = (item) => (item.id === "b" ? "Look at the second one" : item.id === "a" ? "Look at the first one" : "");

test("simple: nothing done says the first path has the runs, with what to watch first", () => {
  const root = card({ simple: true, teachesOf: teaches });
  assert.match(root.text, /home\.start\.simpleEmpty/);
  assert.equal(ui(root, "start-watch").length, 1);
  assert.match(ui(root, "start-watch")[0].text, /home\.start\.watch/);
  assert.match(ui(root, "start-watch")[0].text, /Look at the first one/);
});

test("simple: one done shows how many are done, the next title and what to watch in it", () => {
  const root = card({ simple: true, done: new Set(["patterns:a"]), teachesOf: teaches });
  assert.match(root.text, /home\.start\.simpleNext/);
  assert.match(root.text, /Beta/);
  assert.match(ui(root, "start-watch")[0].text, /Look at the second one/);
});

test("simple: all done says so, and there is no line about what to watch", () => {
  const root = card({ simple: true, done: new Set(["patterns:a", "patterns:b"]), teachesOf: teaches });
  assert.match(root.text, /home\.start\.simpleDone/);
  assert.equal(ui(root, "start-watch").length, 0);
});

test("simple: a run without a teaches line has no what-to-watch element", () => {
  const root = card({ simple: true, items: [{ id: "z", title: "Zed", level: 1, paths: { patterns: 1 } }], teachesOf: teaches });
  assert.equal(ui(root, "start-watch").length, 0);
});

test("simple: the More goals link is locked and does not start the path", () => {
  let calls = 0;
  const root = card({ simple: true, t: (k) => k, onStart: () => { calls += 1; } });
  const more = ui(root, "start-more")[0];
  assert.equal("data-lock" in more.attrs, true);
  assert.match(more.attrs.class, /lock/);
  assert.equal((more.listeners.click ?? []).length, 0);
  assert.equal(calls, 0);
});

test("full: the More goals link is not locked", () => {
  const more = ui(card(), "start-more")[0];
  assert.equal("data-lock" in more.attrs, false);
});

test("simple: the first path is the beginner level only, so it is done when level 1 is done and harder runs do not count", () => {
  const withHarder = [...items, { id: "c", title: "Gamma", level: 2, paths: { patterns: 3 } }];
  const done = new Set(["patterns:a", "patterns:b"]);
  assert.match(card({ simple: true, items: withHarder, done }).text, /home\.start\.simpleDone/);
  assert.match(card({ simple: true, items: withHarder }).text, /home\.start\.simpleEmpty\|2/);
  assert.match(card({ items: withHarder, done }).text, /Gamma/);
});

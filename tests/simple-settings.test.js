import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { settingsTabLocked, harnessSubLocked, statTileLocked, openSettingsTab } from "../public/js/simple-parts.js";
import { renderResult } from "../public/js/result-page.js";
import { outcomeNotice } from "../public/js/outcome-view.js";

class Node {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.handlers = {}; }
  setAttribute(k, v) { this.attrs[k] = v; }
  set className(v) { this.attrs.class = v; }
  append(...nodes) { this.children.push(...nodes); }
  appendChild(n) { this.children.push(n); return n; }
  replaceChildren(...nodes) { this.children = nodes; }
  addEventListener(type, fn) { this.handlers[type] = fn; }
  click() { return this.handlers.click?.(); }
  get firstChild() { return this.children[0]; }
  set textContent(value) { this.children = [{ tag: "#text", textContent: String(value), find: () => [] }]; }
  get textContent() { return this.children.map((c) => (typeof c === "string" ? c : c.textContent)).join(""); }
  find(pred, out = []) { for (const c of this.children) if (c.tag !== "#text") { if (pred(c)) out.push(c); c.find(pred, out); } return out; }
}
const doc = {
  createElement: (tag) => new Node(tag),
  createTextNode: (text) => ({ tag: "#text", textContent: String(text), find: () => [] }),
  createDocumentFragment: () => new Node("#fragment"),
  defaultView: { print() {}, navigator: {} },
  body: new Node("body"),
};
const t = (key, params) => (params ? `${key} ${JSON.stringify(params)}` : key);
const run = JSON.parse(readFileSync(new URL("../public/runs/sequential-simple.json", import.meta.url), "utf8"));
const settingsOf = (viewMode) => ({ get: () => ({ viewMode }) });
const byUi = (root, name) => root.find((n) => n.attrs["data-ui"] === name);
const locked = (n) => "data-lock" in n.attrs;

test("in Simple only the Keys and Harness tabs of Settings are open", () => {
  for (const id of ["key", "harness"]) assert.equal(settingsTabLocked(id, true), false);
  for (const id of ["skills", "general", "data", "shortcuts", "security"]) assert.equal(settingsTabLocked(id, true), true);
  for (const id of ["key", "harness", "skills", "general", "data", "shortcuts", "security"]) assert.equal(settingsTabLocked(id, false), false);
});

test("a locked tab asked for in the address opens Keys instead", () => {
  assert.equal(openSettingsTab("shortcuts", true, true), "key");
  assert.equal(openSettingsTab("skills", true, true), "key");
  assert.equal(openSettingsTab("shortcuts", false, true), "shortcuts");
  assert.equal(openSettingsTab("skills", false, true), "skills");
  assert.equal(openSettingsTab("skills", false, false), "key");
  assert.equal(openSettingsTab(undefined, false, true), "key");
});

test("in Simple only the limits tab of the Harness is open", () => {
  assert.equal(harnessSubLocked("limits", true), false);
  for (const id of ["retries", "fallback", "cost", "guards", "tools", "format", "fixed"]) assert.equal(harnessSubLocked(id, true), true);
  assert.equal(harnessSubLocked("fixed", false), false);
});

test("in Simple the statistics tiles for time, cost and calls stay open", () => {
  for (const id of ["time", "cost", "calls"]) assert.equal(statTileLocked(id, true), false);
  for (const id of ["input", "output", "searches", "largest", "refused", "loop"]) assert.equal(statTileLocked(id, true), true);
  assert.equal(statTileLocked("input", false), false);
});

test("the Statistics tab in Simple locks the other tiles and both tables, Full locks nothing", () => {
  const mount = (viewMode) => {
    const main = new Node("main");
    renderResult({ doc, t, lang: "en", main, settings: settingsOf(viewMode) }, run);
    byUi(main, "result-tab-stats")[0].click();
    return main;
  };
  const simple = mount("simple");
  const tiles = byUi(simple, "stats-tiles")[0].children;
  assert.deepEqual(tiles.slice(0, 6).map(locked), [false, false, true, true, true, false]);
  assert.ok(tiles.slice(6).every(locked));
  assert.equal(locked(byUi(simple, "stats-agents")[0]), true);
  assert.equal(simple.find(locked).filter((n) => n.attrs["data-ui"] === "stats-limits").length, byUi(simple, "stats-limits").length);
  assert.equal(mount("full").find(locked).length, 0);
});

test("the technical line of a stopped run is locked in Simple, the plain sentence stays", () => {
  const events = [{ type: "warning", limit: "tokens", providerMessage: "429 Too Many Requests {code: rate_limit}" }];
  const make = (simple) => outcomeNotice({ doc, t, outcome: "failed", events, cost: null, simple });
  const simple = make(true);
  assert.equal(locked(byUi(simple, "outcome-provider")[0]), true);
  assert.equal(simple.find((n) => n.attrs.class?.includes("outcome-text")).length, 1);
  assert.equal(simple.find((n) => n.attrs.class?.includes("outcome-text") && locked(n)).length, 0);
  assert.equal(locked(byUi(make(false), "outcome-provider")[0]), false);
});

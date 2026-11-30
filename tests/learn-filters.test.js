import { test } from "node:test";
import assert from "node:assert/strict";
import { renderLearn } from "../public/js/pages.js";

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.value = ""; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  find(pred, out = []) { for (const c of this.children) if (c instanceof El) { if (pred(c)) out.push(c); c.find(pred, out); } return out; }
  get text() { return this.children.map((c) => c.text).join(" "); }
}
const doc = { createElement: (tag) => new El(tag), createTextNode: (text) => ({ text }), title: "" };
const t = (k, p) => (p ? `${k}|${Object.values(p).join(",")}` : k);
const articles = ["basics", "orchestration", "memory", "tools-and-output", "control-and-cost", "security"].map((section, i) => ({ slug: `a-${section}`, title: `Article ${section}`, section, order: i, summary: "s" }));
const fetchFn = async (url) => {
  if (url.endsWith("/content/articles/en/index.json")) return { ok: true, json: async () => articles };
  if (url === "/runs/index.json") return { ok: true, json: async () => ({ runs: [{ id: "sequential-simple" }] }) };
  return { ok: false };
};
async function learn({ viewMode, section } = {}) {
  const main = new El("main");
  const ctx = { doc, t, lang: "en", fetchFn, isStale: () => false, main, section, settings: { get: () => ({ viewMode }) } };
  await renderLearn(ctx);
  return main;
}
const buttons = (root) => root.find((e) => e.tag === "button" && "data-section" in e.attrs);
const ids = (root) => buttons(root).map((b) => b.attrs["data-section"]);
const pressed = (root) => buttons(root).filter((b) => b.attrs["aria-pressed"] === "true").map((b) => b.attrs["data-section"]);

test("the filters are All articles, Which pattern?, then the sections", async () => {
  const root = await learn({ viewMode: "full" });
  assert.deepEqual(ids(root), ["all", "pattern", "basics", "orchestration", "memory", "tools-and-output", "control-and-cost", "security"]);
  assert.match(buttons(root)[1].attrs.class, /special/);
  assert.match(buttons(root)[1].text, /\b10\b/);
});

test("Full opens on All articles, and Simple opens on Which pattern?", async () => {
  assert.deepEqual(pressed(await learn({ viewMode: "full" })), ["all"]);
  assert.deepEqual(pressed(await learn({ viewMode: "simple" })), ["pattern"]);
});

test("the address learn/which-pattern opens the guide in Full too", async () => {
  const root = await learn({ viewMode: "full", section: "pattern" });
  assert.deepEqual(pressed(root), ["pattern"]);
  assert.equal(root.find((e) => e.attrs["data-ui"] === "guide-card").length, 10);
});

test("in Simple the sections beyond basics and orchestration are locked, Full has none locked", async () => {
  const simple = await learn({ viewMode: "simple" });
  const locked = buttons(simple).filter((b) => "data-lock" in b.attrs).map((b) => b.attrs["data-section"]);
  assert.deepEqual(locked, ["memory", "tools-and-output", "control-and-cost", "security"]);
  assert.equal((await learn({ viewMode: "full" })).find((e) => "data-lock" in e.attrs).length, 0);
});

test("a locked section has no click listener, an open one has", async () => {
  const root = await learn({ viewMode: "simple" });
  const by = (id) => buttons(root).find((b) => b.attrs["data-section"] === id);
  assert.equal(by("memory").listeners.click, undefined);
  assert.equal(typeof by("basics").listeners.click[0], "function");
});

test("choosing a filter shows the guide for Which pattern? and the list for the others", async () => {
  const root = await learn({ viewMode: "full" });
  buttons(root)[1].listeners.click[0]({});
  await new Promise((r) => setTimeout(r));
  assert.equal(root.find((e) => e.attrs["data-ui"] === "guide-card").length, 10);
  buttons(root).find((b) => b.attrs["data-section"] === "basics").listeners.click[0]({});
  assert.equal(root.find((e) => e.attrs["data-ui"] === "guide-card").length, 0);
});

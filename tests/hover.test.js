import { test } from "node:test";
import assert from "node:assert/strict";
import { adoptTitle, hoverInfoOf, splitTitle } from "../public/js/hover.js";

const el = (attrs = {}, text = "") => {
  const a = { ...attrs };
  return { textContent: text, getAttribute: (k) => (k in a ? a[k] : null), setAttribute: (k, v) => { a[k] = String(v); }, removeAttribute: (k) => { delete a[k]; }, a };
};

test("splitTitle makes a title and a text from Name: what it does, and keeps short and long texts whole", () => {
  assert.deepEqual(splitTitle("Share: sends the run to the library"), { title: "Share", text: "sends the run to the library" });
  assert.deepEqual(splitTitle("Delete"), { title: "Delete" });
  assert.deepEqual(splitTitle("This is a long sentence with no colon that explains what the button does"), { text: "This is a long sentence with no colon that explains what the button does" });
  assert.deepEqual(splitTitle("  "), { title: "" });
});

test("a native title is adopted: the card text is kept, the browser tooltip is removed and an icon button keeps its name", () => {
  const button = el({ title: "Export: saves the run as a file" });
  adoptTitle(button);
  assert.equal(button.a.title, undefined);
  assert.equal(button.a["data-hover-title"], "Export");
  assert.equal(button.a["data-hover-text"], "saves the run as a file");
  assert.equal(button.a["aria-label"], "Export: saves the run as a file");
  const labelled = el({ title: "Close", "aria-label": "Close dialog" });
  adoptTitle(labelled);
  assert.equal(labelled.a["aria-label"], "Close dialog");
  const worded = el({ title: "Load" }, "Load");
  adoptTitle(worded);
  assert.equal(worded.a["aria-label"], undefined);
  const own = el({ title: "Other", "data-hover-title": "Mine" });
  adoptTitle(own);
  assert.equal(own.a["data-hover-title"], "Mine");
});

test("hoverInfoOf reads the data-hover attributes, ignores a broken row list and returns null for an element with nothing to say", () => {
  const info = hoverInfoOf(el({ "data-hover-title": "Writer", "data-hover-badge": "Agent 2 of 2", "data-hover-text": "Writes it.", "data-hover-hint": "Click", "data-hover-rows": JSON.stringify([["Model", "Fast"], ["bad"]]) }));
  assert.deepEqual(info, { title: "Writer", badge: "Agent 2 of 2", text: "Writes it.", hint: "Click", rows: [["Model", "Fast"]] });
  assert.deepEqual(hoverInfoOf(el({ "data-hover-title": "X", "data-hover-rows": "{nope" })).rows, undefined);
  assert.equal(hoverInfoOf(el({})), null);
});

// A card that has a link behind it stays open while the pointer travels to the link, and the link clicks the element.
import { installHover } from "../public/js/hover.js";

class Node2 {
  constructor(tag, attrs = {}) { this.tag = tag; this.a = { ...attrs }; this.children = []; this.parent = null; this.listeners = {}; this.classList = { add() {}, remove() {} }; this.clicks = 0; }
  getAttribute(k) { return k in this.a ? this.a[k] : null; }
  setAttribute(k, v) { this.a[k] = String(v); }
  removeAttribute(k) { delete this.a[k]; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  append(...nodes) { for (const n of nodes) { if (n && typeof n === "object") { n.parent = this; this.children.push(n); } } }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); this.parent = null; }
  contains(n) { for (let x = n; x; x = x.parent) if (x === this) return true; return false; }
  closest(sel) { for (let x = this; x; x = x.parent) if (x.matches?.(sel)) return x; return null; }
  matches(sel) {
    return sel.split(",").some((part) => {
      const x = part.trim();
      const attr = x.match(/^\[([\w-]+)(?:="(.*)")?\]$/);
      if (attr) return attr[2] === undefined ? this.getAttribute(attr[1]) !== null : this.getAttribute(attr[1]) === attr[2];
      return x === this.tag + "[href]" ? this.getAttribute("href") !== null : x === this.tag;
    });
  }
  find(pred, out = []) { for (const c of this.children) { if (pred(c)) out.push(c); c.find?.(pred, out); } return out; }
  click() { this.clicks++; }
  getBoundingClientRect() { return { left: 10, top: 100, width: 20, height: 20, bottom: 120 }; }
  get isConnected() { return true; }
  get style() { return {}; }
}
function setup() {
  const body = new Node2("body");
  const handlers = {};
  const doc = { body, defaultView: { innerWidth: 800 }, createElement: (tag) => new Node2(tag), createTextNode: (text) => ({ text }), addEventListener: (type, fn) => { (handlers[type] ??= []).push(fn); }, querySelector: () => null };
  const timers = [];
  const clock = { setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout: (id) => { timers[id - 1] = null; } };
  installHover({ doc, clock, delayMs: 0 });
  const fire = (type, ev) => (handlers[type] ?? []).forEach((fn) => fn(ev));
  const flush = () => { for (let i = 0; i < timers.length; i++) { const fn = timers[i]; timers[i] = null; fn?.(); } };
  return { body, fire, flush };
}

test("a card with a link stays while the pointer moves from the link element into the card, and closes after it leaves", () => {
  const { body, fire, flush } = setup();
  const link = new Node2("a", { href: "#/learn/x", "data-hover-title": "About", "data-hover-text": "Text", "data-hover-hint": "Click to read" });
  body.append(link);
  fire("mouseover", { target: link });
  flush();
  const card = body.children.find((c) => c.tag === "div");
  assert.ok(card);
  fire("mouseout", { target: link, relatedTarget: body });
  fire("mouseover", { target: card });
  flush();
  assert.ok(body.children.includes(card), "the card is still there");
  fire("mouseout", { target: card, relatedTarget: body });
  flush();
  assert.ok(!body.children.includes(card), "the card closes after the pointer left it");
});

test("clicking the link in the card clicks the element and closes the card", () => {
  const { body, fire, flush } = setup();
  const link = new Node2("a", { href: "#/learn/x", "data-hover-title": "About", "data-hover-hint": "Click to read" });
  body.append(link);
  fire("mouseover", { target: link });
  flush();
  const card = body.children.find((c) => c.tag === "div");
  const inCard = card.find((n) => n.getAttribute?.("data-ui") === "hover-link")[0];
  assert.equal(inCard.getAttribute("href"), "#/learn/x");
  fire("pointerdown", { target: inCard });
  assert.ok(body.children.includes(card), "a press on the link does not close the card");
  inCard.listeners.click[0]({ preventDefault() {} });
  assert.equal(link.clicks, 1);
  assert.ok(!body.children.includes(card));
});

test("a card without a link (no hint, or the element is not a button or link) closes at once", () => {
  const { body, fire, flush } = setup();
  const plain = new Node2("span", { "data-hover-title": "Info", "data-hover-hint": "Just a hint" });
  body.append(plain);
  fire("mouseover", { target: plain });
  flush();
  const card = body.children.find((c) => c.tag === "div");
  assert.equal(card.find((n) => n.getAttribute?.("data-ui") === "hover-link").length, 0);
  fire("mouseout", { target: plain, relatedTarget: body });
  assert.ok(!body.children.includes(card));
});

test("a click closes the card; the next pointer move shows it again when no action is running", () => {
  const { body, fire, flush } = setup();
  const button = new Node2("button", { "data-hover-title": "Share", "data-hover-text": "Sends it." });
  body.append(button);
  fire("mouseover", { target: button });
  flush();
  assert.ok(body.children.some((c) => c.tag === "div"));
  fire("click", { target: button });
  flush();
  assert.ok(!body.children.some((c) => c.tag === "div"), "the click closed the card");
  fire("pointermove", { target: button });
  flush();
  assert.ok(body.children.some((c) => c.tag === "div"), "a pointer move shows it again");
});

test("while the action is running (aria-busy) the card does not come back; when it ends the next move shows it", () => {
  const { body, fire, flush } = setup();
  const button = new Node2("button", { "data-hover-title": "Run", "data-hover-text": "Runs it." });
  body.append(button);
  fire("mouseover", { target: button });
  flush();
  fire("click", { target: button });
  button.setAttribute("aria-busy", "true");
  fire("pointermove", { target: button });
  fire("mouseover", { target: button });
  flush();
  assert.ok(!body.children.some((c) => c.tag === "div"), "no card while busy");
  button.setAttribute("aria-busy", "false");
  fire("pointermove", { target: button });
  flush();
  assert.ok(body.children.some((c) => c.tag === "div"), "the card is back after the action");
});

test("a pointer move with the pointer standing still after a click (Firefox) does not bring the card back; a real move does", () => {
  const { body, fire, flush } = setup();
  const button = new Node2("button", { "data-hover-title": "Play", "data-hover-text": "Plays it." });
  body.append(button);
  fire("mouseover", { target: button });
  flush();
  fire("click", { target: button, clientX: 50, clientY: 60 });
  fire("pointermove", { target: button, clientX: 50, clientY: 61 });
  flush();
  assert.ok(!body.children.some((c) => c.tag === "div"), "still pointer: no card");
  fire("pointermove", { target: button, clientX: 70, clientY: 60 });
  flush();
  assert.ok(body.children.some((c) => c.tag === "div"), "a real move: the card is back");
});

test("moving the focus to the link in the card does not close the card", () => {
  const { body, fire, flush } = setup();
  const link = new Node2("a", { href: "#/x", "data-hover-title": "About", "data-hover-hint": "Read" });
  body.append(link);
  fire("mouseover", { target: link });
  flush();
  const card = body.children.find((c) => c.tag === "div");
  const inCard = card.find((n) => n.getAttribute?.("data-ui") === "hover-link")[0];
  fire("focusout", { target: link, relatedTarget: inCard });
  assert.ok(body.children.includes(card));
});

test("a mouseover with the pointer standing still after a click (the button was drawn again) does not show the card", () => {
  const { body, fire, flush } = setup();
  const button = new Node2("button", { "data-hover-title": "Play", "data-hover-text": "Plays it." });
  body.append(button);
  fire("mouseover", { target: button, clientX: 5, clientY: 5 });
  flush();
  fire("click", { target: button, clientX: 50, clientY: 60 });
  const again = new Node2("button", { "data-hover-title": "Pause", "data-hover-text": "Pauses it." });
  body.append(again);
  fire("mouseover", { target: again, clientX: 50, clientY: 60 });
  flush();
  assert.ok(!body.children.some((c) => c.tag === "div"));
});

test("moving slowly out over elements with nothing to show still closes a card with a link, once, after the grace", () => {
  const { body, fire, flush } = setup();
  const link = new Node2("a", { href: "#/x", "data-hover-title": "About", "data-hover-hint": "Read" });
  const plain = new Node2("span");
  const dead = new Node2("th", { title: "" });
  body.append(link, plain, dead);
  fire("mouseover", { target: link });
  flush();
  const card = body.children.find((c) => c.tag === "div");
  fire("mouseout", { target: link, relatedTarget: plain });
  fire("mouseover", { target: plain });
  fire("pointermove", { target: plain });
  fire("mouseover", { target: dead });
  fire("pointermove", { target: dead });
  flush();
  assert.ok(!body.children.includes(card));
});

test("an element that has nothing to show does not keep the open card of the element before it", () => {
  const { body, fire, flush } = setup();
  const link = new Node2("a", { href: "#/x", "data-hover-title": "About", "data-hover-hint": "Read" });
  const empty = new Node2("section", { "data-hover-title": "", "data-hover-text": "" });
  body.append(link, empty);
  fire("mouseover", { target: link });
  flush();
  const card = body.children.find((c) => c.tag === "div");
  fire("mouseover", { target: empty });
  flush();
  assert.ok(!body.children.includes(card));
});

test("installHover works without a clock argument, as main.js calls it: the card of a link closes after the grace", async () => {
  const body = new Node2("body");
  const handlers = {};
  const doc = { body, defaultView: { innerWidth: 800 }, createElement: (tag) => new Node2(tag), createTextNode: (text) => ({ text }), addEventListener: (type, fn) => { (handlers[type] ??= []).push(fn); }, querySelector: () => null };
  installHover({ doc, delayMs: 0 });
  const fire = (type, ev) => (handlers[type] ?? []).forEach((fn) => fn(ev));
  const link = new Node2("a", { href: "#/x", "data-hover-title": "About", "data-hover-hint": "Read" });
  body.append(link);
  fire("mouseover", { target: link });
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(body.children.some((c) => c.tag === "div"));
  fire("mouseout", { target: link, relatedTarget: body });
  await new Promise((r) => setTimeout(r, 400));
  assert.ok(!body.children.some((c) => c.tag === "div"));
});

test("a ? that is not clickable (data-hover-href) shows a card whose link opens the page; the ? itself has no link", () => {
  const body = new Node2("body");
  const handlers = {};
  const location = { hash: "" };
  const doc = { body, defaultView: { innerWidth: 800, location }, createElement: (tag) => new Node2(tag), createTextNode: (text) => ({ text }), addEventListener: (type, fn) => { (handlers[type] ??= []).push(fn); }, querySelector: () => null };
  const timers = [];
  installHover({ doc, delayMs: 0, clock: { setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout: (id) => { timers[id - 1] = null; } } });
  const fire = (type, ev) => (handlers[type] ?? []).forEach((fn) => fn(ev));
  const icon = new Node2("span", { "data-hover-title": "About", "data-hover-text": "Text", "data-hover-hint": "Click here", "data-hover-href": "#/learn/x" });
  body.append(icon);
  fire("mouseover", { target: icon });
  for (const fn of timers.splice(0)) fn?.();
  const card = body.children.find((c) => c.tag === "div");
  const link = card.find((n) => n.getAttribute?.("data-ui") === "hover-link")[0];
  assert.equal(link.getAttribute("href"), "#/learn/x");
  assert.equal(icon.getAttribute("href"), null);
  link.listeners.click[0]({ preventDefault() {} });
  assert.equal(location.hash, "/learn/x");
  assert.equal(icon.clicks, 0);
});

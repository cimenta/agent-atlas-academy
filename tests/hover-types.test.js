import { test } from "node:test";
import assert from "node:assert/strict";
import { hoverTypeOf } from "../public/js/hover.js";
import { createSettingsStore, HOVER_TYPES } from "../public/js/storage/settings.js";

// A tiny element: attributes, a parent chain, and closest() over a list of simple selectors it understands.
const node = ({ tag = "div", attrs = {}, classes = [], parent = null } = {}) => {
  const self = {
    tag,
    parent,
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    matches(selector) {
      return selector.split(",").map((x) => x.trim()).some((part) => {
        let m = part.match(/^\[data-ui="([^"]+)"\](?: ([.\w[\]="-]+))?$/);
        if (m && !m[2]) return attrs["data-ui"] === m[1];
        if (m) return false;
        m = part.match(/^\[([\w-]+)\]$/);
        if (m) return m[1] in attrs;
        m = part.match(/^\.([\w-]+)$/);
        if (m) return classes.includes(m[1]);
        m = part.match(/^a\[href\]$/);
        if (m) return tag === "a" && "href" in attrs;
        m = part.match(/^\[role="([^"]+)"\]$/);
        if (m) return attrs.role === m[1];
        return part === tag;
      });
    },
    closest(selector) {
      for (let n = self; n; n = n.parent) if (n.matches(selector)) return n;
      return null;
    },
  };
  return self;
};

test("a hover card is of the kind its place says: header menu, player controls, buttons, fields, a long name and data", () => {
  const header = node({ attrs: { "data-ui": "site-header" } });
  assert.equal(hoverTypeOf(node({ tag: "a", attrs: { href: "#/play" }, parent: header })), "menu");
  const controls = node({ attrs: { "data-ui": "player-controls" } });
  assert.equal(hoverTypeOf(node({ tag: "button", parent: controls })), "player");
  assert.equal(hoverTypeOf(node({ tag: "button" })), "actions");
  assert.equal(hoverTypeOf(node({ tag: "select" })), "fields");
  assert.equal(hoverTypeOf(node({ tag: "span", classes: ["tag-word"] })), "library");
  assert.equal(hoverTypeOf(node({ tag: "span", attrs: { title: "A very long name that the list cut short" } })), "long");
  assert.equal(hoverTypeOf(node({ tag: "span", attrs: { "data-hover-title": "Researcher", "data-hover-rows": "[]" } })), "data");
  assert.equal(hoverTypeOf(node({ tag: "button", attrs: { "data-hover-type": "data" } })), "data");
});

test("the settings keep a master switch and one switch for each kind of hover card, all on until turned off", () => {
  const map = new Map();
  const storage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) };
  const store = createSettingsStore(storage);
  assert.equal(store.get().hoverHints, true);
  for (const type of HOVER_TYPES) assert.equal(store.get().hoverTypes[type], true);
  store.setHoverType("player", false);
  store.setHoverType("nonsense", false);
  assert.equal(createSettingsStore(storage).get().hoverTypes.player, false);
  assert.equal(createSettingsStore(storage).get().hoverTypes.menu, true);
  assert.equal(Object.keys(store.get().hoverTypes).length, HOVER_TYPES.length);
  store.setHoverHints(false);
  assert.equal(createSettingsStore(storage).get().hoverHints, false);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { isSimple, lockAttrs, installLockGuard } from "../public/js/simple-lock.js";

const t = (k) => k;

test("lockAttrs adds nothing when the part is not locked", () => {
  assert.deepEqual(lockAttrs(t, false), {});
  assert.deepEqual(lockAttrs(t, false, "tab"), { class: "tab" });
});

test("a locked part is greyed, not focusable, disabled for assistive tools and explains itself on hover", () => {
  const a = lockAttrs(t, true, "tab");
  assert.equal(a.class, "tab lock");
  assert.equal(a["aria-disabled"], "true");
  assert.equal(a.tabindex, "-1");
  assert.equal(a["data-hover-title"], "lock.title");
  assert.equal(a["data-hover-text"], "lock.text");
  assert.ok("data-lock" in a);
  assert.equal(lockAttrs(t, true).class, "lock");
});

test("isSimple is true only for the simple view", () => {
  assert.equal(isSimple({ get: () => ({ viewMode: "simple" }) }), true);
  assert.equal(isSimple({ get: () => ({ viewMode: "full" }) }), false);
  assert.equal(isSimple(undefined), false);
});

function fakeDoc() {
  const listeners = [];
  return {
    listeners,
    addEventListener: (type, fn, capture) => listeners.push({ type, fn, capture }),
    removeEventListener: (type, fn, capture) => {
      const i = listeners.findIndex((l) => l.type === type && l.fn === fn && l.capture === capture);
      if (i >= 0) listeners.splice(i, 1);
    },
  };
}
const event = (locked, extra = {}) => {
  const e = { target: { closest: (s) => (locked && s === "[data-lock]" ? {} : null) }, stopped: false, prevented: false, stopPropagation() { this.stopped = true; }, preventDefault() { this.prevented = true; }, ...extra };
  return e;
};
const run = (doc, type, e) => doc.listeners.filter((l) => l.type === type).forEach((l) => l.fn(e));

test("the guard stops a click on a locked part in the capture phase and lets other clicks through", () => {
  const doc = fakeDoc();
  installLockGuard(doc);
  assert.ok(doc.listeners.every((l) => l.capture === true));
  const locked = event(true);
  run(doc, "click", locked);
  assert.equal(locked.stopped && locked.prevented, true);
  const free = event(false);
  run(doc, "click", free);
  assert.equal(free.stopped || free.prevented, false);
});

test("the guard stops Enter and Space on a locked part, and no other key", () => {
  const doc = fakeDoc();
  installLockGuard(doc);
  for (const key of ["Enter", " "]) {
    const e = event(true, { key });
    run(doc, "keydown", e);
    assert.equal(e.stopped && e.prevented, true, key);
  }
  const other = event(true, { key: "a" });
  run(doc, "keydown", other);
  assert.equal(other.stopped || other.prevented, false);
});

test("the function returned by installLockGuard removes both listeners", () => {
  const doc = fakeDoc();
  const off = installLockGuard(doc);
  assert.equal(doc.listeners.length, 2);
  off();
  assert.equal(doc.listeners.length, 0);
});

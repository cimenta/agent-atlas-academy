import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGUAGES } from "../public/js/languages.js";
import { languageMenuOptions, moveFocus } from "../public/js/language-menu.js";
import { FLAGS, hasFlag } from "../public/js/flags.js";

test("the menu lists the complete languages in registry order", () => {
  assert.deepEqual(languageMenuOptions("en"), ["en", "cs", "sk"]);
});

test("a draft language in use stays in the menu so the student can see where they are", () => {
  LANGUAGES.sk.status = "draft";
  try {
    assert.deepEqual(languageMenuOptions("en"), ["en", "cs"]);
    assert.deepEqual(languageMenuOptions("sk"), ["en", "cs", "sk"]);
    assert.deepEqual(languageMenuOptions("xx"), ["en", "cs"]);
  } finally {
    LANGUAGES.sk.status = "complete";
  }
});

test("the focus moves with the arrows and wraps round", () => {
  assert.equal(moveFocus(0, 3, "ArrowDown"), 1);
  assert.equal(moveFocus(2, 3, "ArrowDown"), 0);
  assert.equal(moveFocus(0, 3, "ArrowUp"), 2);
  assert.equal(moveFocus(1, 3, "Home"), 0);
  assert.equal(moveFocus(1, 3, "End"), 2);
  assert.equal(moveFocus(1, 3, "a"), 1);
});

test("every language of the registry has a flag made of known shapes", () => {
  for (const code of Object.keys(LANGUAGES)) {
    assert.equal(hasFlag(code), true, code);
    for (const [tag, attrs] of FLAGS[code]) {
      assert.ok(["rect", "path"].includes(tag), `${code} ${tag}`);
      assert.equal(typeof attrs, "object");
    }
  }
  assert.equal(hasFlag("xx"), false);
});

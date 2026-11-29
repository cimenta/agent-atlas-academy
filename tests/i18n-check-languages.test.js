import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { listedLanguages } from "../public/js/languages.js";
import { readUi } from "../scripts/i18n/layout.js";
import { checkUi } from "../scripts/i18n/check.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Every language the site offers has the same ids, placeholders, anchors and plural forms as English (node scripts/i18n.js check).
test("every complete language passes the structure check", () => {
  const en = readUi(root, "en");
  for (const code of listedLanguages().filter((c) => c !== "en")) {
    const problems = checkUi(en, readUi(root, code), code);
    assert.deepEqual(problems.map((p) => `${code} ${p.kind} ${p.id}`), [], code);
  }
});

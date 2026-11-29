// Finds translations that are out of date: the English changed after the text of the language was written or last confirmed.
// app/i18n/sync-<code>.json keeps, for every id, a hash of the English text the translation was made from.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readUi } from "./layout.js";
import { sourceText } from "./plural-forms.js";
import { contentUnits, readUnit } from "./content.js";

export const hashOf = (text) => createHash("sha1").update(String(text).replace(/\r\n/g, "\n").trim()).digest("hex").slice(0, 10);
export const syncFile = (root, code) => join(root, "i18n", `sync-${code}.json`);
const readSync = (root, code) => (existsSync(syncFile(root, code)) ? JSON.parse(readFileSync(syncFile(root, code), "utf8")) : {});

// Map(id -> English text) of every text the language has. An interface text has its plain key, the rest article:, page:, run:.
export function sourceMap(root, code) {
  const en = readUi(root, "en");
  const map = new Map();
  for (const [key, text] of Object.entries(readUi(root, code))) {
    const source = sourceText(en, key);
    if (typeof text === "string" && text.trim() !== "" && source !== "") map.set(key, source);
  }
  for (const u of contentUnits(root)) if (readUnit(root, code, u).trim() !== "") map.set(u.id, u.en);
  return map;
}

// Records that the texts (all, or the listed ids) of the language match the English as it is now.
export function syncIds(root, code, ids) {
  const baseline = readSync(root, code);
  for (const [id, source] of sourceMap(root, code)) if (!ids || ids.includes(id)) baseline[id] = hashOf(source);
  const sorted = Object.fromEntries(Object.entries(baseline).sort(([a], [b]) => (a < b ? -1 : 1)));
  mkdirSync(dirname(syncFile(root, code)), { recursive: true });
  writeFileSync(syncFile(root, code), `${JSON.stringify(sorted, null, 2)}\n`);
  return Object.keys(sorted).length;
}

// stale: the English changed since the sync. unknown: the text has no record yet.
export function staleIds(root, code) {
  const baseline = readSync(root, code);
  const stale = [];
  const unknown = [];
  for (const [id, source] of sourceMap(root, code)) {
    if (!Object.hasOwn(baseline, id)) unknown.push(id);
    else if (baseline[id] !== hashOf(source)) stale.push(id);
  }
  return { stale, unknown };
}

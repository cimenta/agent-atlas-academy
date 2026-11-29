// Terminology of a language. app/i18n/terms.<code>.json = { rules: [ { term, use, avoid: [regex source...], warn?: true } ] }.
// "use" is the word the language keeps (in English, written the same in every language); "avoid" are translations that must not appear any more.
// A rule with warn: true is only reported (an ordinary word that may be right in some sentences).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readUi } from "./layout.js";
import { contentUnits, readUnit } from "./content.js";

export const termsFile = (root, code) => join(root, "i18n", `terms.${code}.json`);

export function readTerms(root, code) {
  const file = termsFile(root, code);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).rules ?? [] : [];
}

// Every text of the language: [{ id, text }]. An interface text has its plain key, the rest article:, page:, run:.
function texts(root, code) {
  const out = Object.entries(readUi(root, code)).filter(([, t]) => typeof t === "string").map(([id, text]) => ({ id, text }));
  for (const u of contentUnits(root)) out.push({ id: u.id, text: readUnit(root, code, u) });
  return out.filter((t) => t.text !== "");
}

// Hit = { id, term, use, match, warn }
export function findTerms(root, code) {
  const rules = readTerms(root, code);
  if (rules.length === 0) return [];
  const hits = [];
  const all = texts(root, code);
  for (const rule of rules) {
    const re = new RegExp(`(?<![\\p{L}])(?:${rule.avoid.map((a) => a.replaceAll("\\w", "\\p{L}")).join("|")})(?![\\p{L}])`, "giu");
    for (const { id, text } of all) for (const m of text.matchAll(re)) hits.push({ id, term: rule.term, use: rule.use, match: m[0], warn: Boolean(rule.warn) });
  }
  return hits;
}

export function summarize(hits) {
  const byTerm = {};
  for (const h of hits) byTerm[h.term] = (byTerm[h.term] ?? 0) + 1;
  return { enforced: hits.filter((h) => !h.warn).length, warnings: hits.filter((h) => h.warn).length, byTerm };
}

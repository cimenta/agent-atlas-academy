// Changes of single texts, many languages in one batch: rows { id, lang, text }. The same checks as the import of an export file.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isKnownLanguage } from "../../public/js/languages.js";
import { readUi, uiPath } from "./layout.js";
import { planImport, applyImport } from "./exchange.js";
import { syncIds } from "./stale.js";
import { planContentImport, applyContentImport } from "./content.js";

const isContent = (row) => /^(article|page|run):/.test(String(row?.id));

// { byLanguage: Map(code -> rows), rejected: [{ id, reason }] }
export function groupByLanguage(rows) {
  const byLanguage = new Map();
  const rejected = [];
  for (const row of rows) {
    if (typeof row?.lang !== "string" || row.lang === "") rejected.push({ id: row?.id, reason: "no language" });
    else if (!isKnownLanguage(row.lang)) rejected.push({ id: row.id, reason: `unknown language ${row.lang}` });
    else byLanguage.set(row.lang, [...(byLanguage.get(row.lang) ?? []), row]);
  }
  return { byLanguage, rejected };
}

// The id of an interface text may carry the prefix ui: it has in the side by side pack. Nothing is written. { ui: { current, changes }, content: { changes }, changes, rejected }
export function planLanguage(root, code, rows) {
  const current = readUi(root, code);
  const ui = planImport(readUi(root, "en"), current, rows.filter((r) => !isContent(r)).map((r) => ({ ...r, id: String(r.id).replace(/^ui:/, "") })), code);
  const content = planContentImport(root, code, rows.filter(isContent));
  return { current, uiChanges: ui.changes, contentChanges: content.changes, changes: [...ui.changes, ...content.changes], rejected: [...ui.rejected, ...content.rejected] };
}

export function writePlan(root, code, plan) {
  if (plan.uiChanges.length > 0) {
    const file = uiPath(root, code);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify(applyImport(plan.current, plan.uiChanges), null, 2)}\n`);
  }
  if (plan.contentChanges.length > 0) applyContentImport(root, code, plan.contentChanges);
  // A text written now is made from the English as it is now (English itself has no record).
  if (code !== "en" && plan.changes.length > 0) syncIds(root, code, plan.changes.map((c) => c.id));
}

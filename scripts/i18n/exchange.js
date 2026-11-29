// One file for a translator or a reviewer: export the texts of a language as rows, import the changed rows back.
// Row = { id, en, ref?, text }. The file is { format: 1, language, rows }; it carries no prompt.
import { scaffoldUi } from "./scaffold.js";
import { placeholdersOf, markupOf } from "./check.js";
import { sourceText } from "./plural-forms.js";

export const EXPORT_FORMAT = 1;

export function exportRows(en, other, ref, code) {
  return Object.keys(scaffoldUi(en, other, code)).map((id) => ({ id, en: sourceText(en, id), ...(ref ? { ref: typeof ref[id] === "string" ? ref[id] : "" } : {}), text: typeof other?.[id] === "string" ? other[id] : "" }));
}

// The rows of an export file; throws when the file is of another format or another language.
export function parseExport(data, code) {
  if (data?.format !== EXPORT_FORMAT) throw new Error(`Unsupported file format: ${data?.format}`);
  if (data.language !== code) throw new Error(`The file is for language ${data.language}, not ${code}`);
  if (!Array.isArray(data.rows)) throw new Error("The file has no rows");
  return data.rows;
}

// Change = { id, from, to }; rejected = { id, reason }. Nothing is written here.
export function planImport(en, current, rows, code) {
  const known = new Set(Object.keys(scaffoldUi(en, current, code)));
  const changes = [];
  const rejected = [];
  for (const row of rows) {
    const reject = (reason) => rejected.push({ id: row?.id, reason });
    if (!known.has(row?.id)) {
      reject("unknown id");
      continue;
    }
    if (typeof row.text !== "string" || row.text.trim() === "") {
      reject("empty");
      continue;
    }
    const source = sourceText(en, row.id);
    if (placeholdersOf(source) !== placeholdersOf(row.text)) {
      reject("placeholder");
      continue;
    }
    if (markupOf(source) !== markupOf(row.text)) {
      reject("markup");
      continue;
    }
    if (row.text !== current[row.id]) changes.push({ id: row.id, from: current[row.id] ?? "", to: row.text });
  }
  return { changes, rejected };
}

export function applyImport(current, changes) {
  const out = { ...current };
  for (const change of changes) out[change.id] = change.to;
  return out;
}

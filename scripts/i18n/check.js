// Checks the structure of the interface texts of a language against English: ids, placeholders, markdown anchors, plural forms.
// It does not judge the quality of a translation.
import { pluralBases, requiredForms, isPluralFormKey, sourceText } from "./plural-forms.js";

export const placeholdersOf = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

// What must survive a translation of a markdown text: the anchors {#id}, the {related: ...} lines and the number of headings.
export const markupOf = (text) =>
  JSON.stringify([
    [...String(text).matchAll(/\{#[\w-]+\}/g)].map((m) => m[0]),
    [...String(text).matchAll(/^\{related:.*\}\s*$/gm)].map((m) => m[0].trim()),
    [...String(text).matchAll(/^#{1,6} /gm)].length,
  ]);

// Problem = { id, kind: "missing" | "extra" | "placeholder" | "markup" | "empty" | "plural", message }
export function checkUi(en, other, code) {
  const problems = [];
  const bases = pluralBases(en);
  const forms = requiredForms(code);
  const add = (id, kind, message) => problems.push({ id, kind, message });
  for (const id of Object.keys(en)) {
    if (isPluralFormKey(id, bases)) continue;
    if (!Object.hasOwn(other, id)) add(id, "missing", "no text");
  }
  for (const base of bases) {
    const lacking = forms.filter((form) => !Object.hasOwn(other, `${base}.${form}`));
    if (lacking.length > 0) add(base, "plural", `missing forms: ${lacking.join(", ")}`);
  }
  for (const [id, text] of Object.entries(other)) {
    if (!Object.hasOwn(en, id) && !isPluralFormKey(id, bases)) {
      add(id, "extra", "not in English");
      continue;
    }
    if (typeof text !== "string" || text.trim() === "") {
      add(id, "empty", "empty text");
      continue;
    }
    const source = sourceText(en, id);
    if (placeholdersOf(source) !== placeholdersOf(text)) add(id, "placeholder", `English has {${placeholdersOf(source)}}, this text has {${placeholdersOf(text)}}`);
    if (markupOf(source) !== markupOf(text)) add(id, "markup", "anchors, related line or headings differ from English");
  }
  return problems;
}

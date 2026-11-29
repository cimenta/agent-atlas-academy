// The skeleton of a language: every English id (kept text stays, new ids are empty) and the plural forms the language needs.
import { pluralBases, requiredForms } from "./plural-forms.js";

export function scaffoldUi(en, existing, code) {
  const out = {};
  for (const id of Object.keys(en)) out[id] = typeof existing?.[id] === "string" ? existing[id] : "";
  for (const [id, text] of Object.entries(existing ?? {})) if (!Object.hasOwn(out, id)) out[id] = text;
  for (const base of pluralBases(en)) for (const form of requiredForms(code)) if (!Object.hasOwn(out, `${base}.${form}`)) out[`${base}.${form}`] = "";
  return out;
}

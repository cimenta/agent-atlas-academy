// Where the texts of a language are. The registry (public/js/languages.js) names the file of the interface texts; wave 1 handles that layer only.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LANGUAGES, isKnownLanguage } from "../../public/js/languages.js";

export const uiPath = (root, code) => join(root, "public", ...LANGUAGES[code].ui.split("/"));

// The interface texts of a language as an object; {} when the file does not exist yet.
export function readUi(root, code) {
  if (!isKnownLanguage(code)) throw new Error(`Unknown language: ${code}. Add it to public/js/languages.js first.`);
  const file = uiPath(root, code);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}

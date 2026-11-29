// node scripts/pack-translations.js [outDir]
// Writes aaa-12-ui-N.md, aaa-13-articles-N.md and aaa-14-pages-runs-N.md: every text with English, Czech and Slovak side by side.
// Each file is about 400 kB or less. Used by pack-for-gemini.bat; it carries no prompt.
import { readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readUi } from "./i18n/layout.js";
import { contentUnits, readUnit } from "./i18n/content.js";
import { staleIds } from "./i18n/stale.js";
import { blockOf, splitLong, packInto, uiUnits } from "./i18n/pack.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(process.argv[2] ?? join(root, ".."));
const LANGS = ["en", "cs", "sk"];
const stale = Object.fromEntries(LANGS.filter((l) => l !== "en").map((l) => [l, new Set(staleIds(root, l).stale.flatMap((id) => (/^(article|page|run):/.test(id) ? [id] : [`ui:${id}`])))]));
const LIMIT = 400000;

const units = contentUnits(root).map((u) => ({ id: u.id, kind: u.kind, texts: Object.fromEntries(LANGS.map((l) => [l, l === "en" ? u.en : readUnit(root, l, u)])) }));
const layers = [
  ["aaa-12-ui", "the interface texts (key = id; plural forms end in .one .few .many .other)", uiUnits(Object.fromEntries(LANGS.map((l) => [l, readUi(root, l)])))],
  ["aaa-13-articles", "the articles (one whole markdown file each)", units.filter((u) => u.kind === "article")],
  ["aaa-14-pages-runs", "the legal pages and the texts of the library runs (run:<id>:detail|expl:<key>)", units.filter((u) => u.kind !== "article")],
];

for (const f of readdirSync(outDir)) if (/^aaa-1[234]-.*\.md$/.test(f)) unlinkSync(join(outDir, f));
for (const [name, about, list] of layers) {
  const blocks = list.flatMap((u) => splitLong(u.id, u.texts)).map((u) => blockOf(u.id, u.texts, LANGS, stale));
  const files = packInto(blocks, LIMIT);
  files.forEach((chunk, i) => {
    const head = `# Translations: ${about}\n\nEach block is one text with the same id in English <en>, Czech <cs> and Slovak <sk>. "(missing)" means there is no text. A text with # in its id is one part of a long text, cut at a heading. File ${i + 1} of ${files.length}.\n\n`;
    const file = join(outDir, `${name}-${i + 1}.md`);
    writeFileSync(file, head + chunk.join("\n"));
    console.log(`${file}: ${chunk.length} texts`);
  });
}

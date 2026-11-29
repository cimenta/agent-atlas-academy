// Tools for the languages of the site: the interface texts and the content (articles, pages, library run texts). One export file holds both.
//   node scripts/i18n.js status <code>
//   node scripts/i18n.js check [code]                   no code: every complete language
//   node scripts/i18n.js scaffold <code>                creates the file with an empty text for every English id (kept text stays)
//   node scripts/i18n.js export <code> [--with cs] [--out file]   one JSON file with rows { id, en, ref?, text }
//   node scripts/i18n.js import <code> <file> [--yes]  shows the changes and writes them after y (or with --yes)
//   node scripts/i18n.js stale <code>                   texts whose English changed after the translation (and texts with no record yet)
//   node scripts/i18n.js sync <code> [--ids a,b]        records that the texts match the English as it is now (all, or the listed ids)
//   node scripts/i18n.js terms <code>                   old translations of terms that stay in English (i18n/terms.<code>.json); exit 1 if any
//   node scripts/i18n.js apply <file> [--yes]          single changes for any languages: { "rows": [ { "id", "lang", "text" } ] }
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline/promises";
import { LANGUAGES, isKnownLanguage, listedLanguages } from "../public/js/languages.js";
import { readUi, uiPath } from "./i18n/layout.js";
import { checkUi } from "./i18n/check.js";
import { uiStatus } from "./i18n/status.js";
import { scaffoldUi } from "./i18n/scaffold.js";
import { contentStatus, checkContent, contentRows } from "./i18n/content.js";
import { EXPORT_FORMAT, exportRows, parseExport } from "./i18n/exchange.js";
import { staleIds, syncIds } from "./i18n/stale.js";
import { groupByLanguage, planLanguage, writePlan } from "./i18n/apply.js";
import { findTerms, summarize } from "./i18n/terms.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [command, ...rest] = process.argv.slice(2);
const flag = (name) => {
  const at = rest.indexOf(`--${name}`);
  return at === -1 ? null : (rest[at + 1] ?? "");
};
const positional = rest.filter((arg, i) => !arg.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--") && !["yes"].includes(rest[i - 1].slice(2))));
const need = (code) => {
  if (!isKnownLanguage(code)) {
    console.error(`Unknown language: ${code ?? "(none)"}. Languages: ${Object.keys(LANGUAGES).join(", ")}`);
    process.exit(2);
  }
  return code;
};
const writeUi = (code, texts) => {
  const file = uiPath(root, code);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(texts, null, 2)}\n`);
  return file;
};

const en = readUi(root, "en");

if (command === "status") {
  const code = need(positional[0]);
  const s = uiStatus(en, readUi(root, code));
  console.log(`${code}: ${s.done} of ${s.total} interface texts done${s.missing.length ? `; first missing: ${s.missing.slice(0, 5).join(", ")}` : ""}`);
  if (code !== "en") {
    const st = staleIds(root, code);
    console.log(`${code}: ${st.stale.length} out of date, ${st.unknown.length} with no record (see stale, sync)`);
  }
  const c = contentStatus(root, code);
  console.log(`${code}: ${c.done} of ${c.total} content texts done (articles, pages, run texts)${c.missing.length ? `; first missing: ${c.missing.slice(0, 5).join(", ")}` : ""}`);
} else if (command === "check") {
  const codes = positional[0] ? [need(positional[0])] : listedLanguages().filter((code) => code !== "en");
  let count = 0;
  for (const code of codes) {
    const termProblems = findTerms(root, code).filter((h) => !h.warn).map((h) => ({ kind: "term", id: h.id, message: `"${h.match}" should be ${h.use}` }));
    for (const p of [...checkUi(en, readUi(root, code), code), ...checkContent(root, code), ...termProblems]) {
      console.log(`${code} ${p.kind} ${p.id} ${p.message}`);
      count += 1;
    }
  }
  console.log(count === 0 ? `check: no problems (${codes.join(", ")})` : `check: ${count} problem${count === 1 ? "" : "s"}`);
  process.exit(count === 0 ? 0 : 1);
} else if (command === "terms") {
  const code = need(positional[0]);
  const hits = findTerms(root, code);
  for (const h of hits) console.log(`${h.warn ? "warn" : "term"} ${h.id} "${h.match}" -> ${h.use}`);
  const s = summarize(hits);
  for (const [term, n] of Object.entries(s.byTerm).sort((a, b) => b[1] - a[1])) console.log(`  ${term}: ${n}`);
  console.log(`terms: ${s.enforced} to change, ${s.warnings} warning${s.warnings === 1 ? "" : "s"} (${code})`);
  process.exit(s.enforced === 0 ? 0 : 1);
} else if (command === "scaffold") {
  const code = need(positional[0]);
  const file = writeUi(code, scaffoldUi(en, readUi(root, code), code));
  console.log(`scaffold: wrote ${file}`);
} else if (command === "export") {
  const code = need(positional[0]);
  const withCode = flag("with");
  const ref = withCode ? need(withCode) : null;
  const rows = [...exportRows(en, readUi(root, code), ref ? readUi(root, ref) : null, code), ...contentRows(root, code, ref)];
  const out = flag("out") || resolve(root, "i18n", `export-${code}.json`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify({ format: EXPORT_FORMAT, language: code, rows }, null, 2)}\n`);
  console.log(`export: ${rows.length} rows written to ${out}`);
} else if (command === "stale") {
  const code = need(positional[0]);
  const { stale, unknown } = staleIds(root, code);
  for (const id of stale) console.log(`stale ${id}`);
  if (unknown.length > 0) console.log(`${unknown.length} text(s) have no record yet (run: node scripts/i18n.js sync ${code} when they are checked); first: ${unknown.slice(0, 5).join(", ")}`);
  console.log(`stale: ${stale.length} out of date`);
  process.exit(stale.length === 0 ? 0 : 1);
} else if (command === "sync") {
  const code = need(positional[0]);
  if (code === "en") {
    console.error("English is the source and has no record.");
    process.exit(2);
  }
  const ids = flag("ids");
  console.log(`sync: ${syncIds(root, code, ids ? ids.split(",") : undefined)} record(s) in i18n/sync-${code}.json`);
} else if (command === "import" || command === "apply") {
  // import: a file of one language (the export format). apply: rows { id, lang, text } for any languages in one batch.
  let batches;
  if (command === "import") {
    const code = need(positional[0]);
    batches = [[code, parseExport(JSON.parse(readFileSync(positional[1], "utf8")), code)]];
  } else {
    const data = JSON.parse(readFileSync(positional[0], "utf8"));
    if (!Array.isArray(data?.rows)) {
      console.error('The file must be { "rows": [ { "id", "lang", "text" } ] }');
      process.exit(2);
    }
    const grouped = groupByLanguage(data.rows);
    for (const r of grouped.rejected) console.log(`rejected ${r.id}: ${r.reason}`);
    batches = [...grouped.byLanguage.entries()];
  }
  const plans = batches.map(([code, rows]) => [code, planLanguage(root, code, rows)]);
  let changes = 0;
  for (const [code, plan] of plans) {
    for (const c of plan.changes) console.log(`${code} ${c.id}: ${JSON.stringify(c.from)} -> ${JSON.stringify(c.to)}`);
    for (const r of plan.rejected) console.log(`rejected ${code} ${r.id}: ${r.reason}`);
    changes += plan.changes.length;
  }
  console.log(`${command}: ${changes} change(s), ${plans.reduce((n, [, p]) => n + p.rejected.length, 0)} rejected`);
  if (changes > 0) {
    let yes = flag("yes") !== null;
    if (!yes) {
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      yes = (await rl.question("Write these changes? y = yes: ")).trim().toLowerCase() === "y";
      rl.close();
    }
    if (yes) {
      for (const [code, plan] of plans) writePlan(root, code, plan);
      console.log(`${command}: wrote ${changes} change(s)`);
    } else console.log(`${command}: nothing written`);
  }
} else {
  console.error("Usage: node scripts/i18n.js status|check|scaffold|export|import|stale|sync <code> [options] | apply <file> [--yes]");
  process.exit(2);
}

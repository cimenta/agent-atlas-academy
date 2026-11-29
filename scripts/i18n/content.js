// The long texts of a language besides the interface: articles, the pages (privacy, terms, imprint) and the texts of the library runs.
// Every English text is a unit with an id: article:<slug>, page:<name>, run:<runId>:detail:<key>, run:<runId>:expl:<number>.
// A unit of an article or a page is one whole markdown file; a unit of a run is one field of a JSON file.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const read = (file) => readFileSync(file, "utf8");
const readJson = (file) => (existsSync(file) ? JSON.parse(read(file)) : {});
const names = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext) && f !== "index.json").map((f) => f.slice(0, -ext.length)).sort() : []);

const mdFile = (root, folder, code, name) => join(root, "public", "content", folder, code, `${name}.md`);
const runFile = (root, code, runId, part) => join(root, "public", "runs", `${runId}.${part === "detail" ? "detail" : "explanations"}.${code}.json`);

// Every unit of the English texts: { id, kind: "article" | "page" | "field", en }.
export function contentUnits(root) {
  const units = [];
  for (const [folder, kind] of [["articles", "article"], ["pages", "page"]]) {
    for (const name of names(join(root, "public", "content", folder, "en"), ".md")) units.push({ id: `${kind}:${name}`, kind, folder, name, en: read(mdFile(root, folder, "en", name)) });
  }
  for (const runId of names(join(root, "public", "runs"), ".detail.en.json").map((n) => n)) {
    for (const part of ["detail", "expl"]) {
      const data = readJson(runFile(root, "en", runId, part));
      for (const [key, en] of Object.entries(data)) units.push({ id: `run:${runId}:${part}:${key}`, kind: "field", runId, part, key, en });
    }
  }
  return units;
}

// The text of a unit in a language; "" when there is none yet.
export function readUnit(root, code, unit) {
  if (unit.kind === "field") {
    const value = readJson(runFile(root, code, unit.runId, unit.part))[unit.key];
    return typeof value === "string" ? value : "";
  }
  const file = mdFile(root, unit.folder, code, unit.name);
  return existsSync(file) ? read(file) : "";
}

const frontMatter = (text) => {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const lines = m ? m[1].split(/\r?\n/) : [];
  const get = (key) => lines.find((l) => l.startsWith(`${key}:`))?.slice(key.length + 1).trim() ?? null;
  return { has: Boolean(m), get };
};
const linksOf = (text) => [...String(text).matchAll(/\]\((#\/[^)\s]*)\)/g)].map((x) => x[1]).sort().join(",");
const headingsOf = (text) => [...String(text).matchAll(/^#{1,6} /gm)].length;

// null when the text keeps what a translation must keep, else a short reason. It does not judge the quality.
export function problemOf(unit, text) {
  if (typeof text !== "string" || text.trim() === "") return "empty";
  if (unit.kind === "field") return null;
  const a = frontMatter(unit.en);
  const b = frontMatter(text);
  if (a.has && !b.has) return "front matter";
  for (const key of ["section", "order", "related", "coming"]) if (a.get(key) !== b.get(key)) return `front matter ${key}`;
  if (a.get("title") !== null && !b.get("title")) return "front matter title";
  if (linksOf(unit.en) !== linksOf(text)) return "links";
  if (headingsOf(unit.en) !== headingsOf(text)) return "headings";
  return null;
}

// Rows of the export: { id, en, ref?, text }.
export function contentRows(root, code, withCode) {
  return contentUnits(root).map((u) => ({ id: u.id, en: u.en, ...(withCode ? { ref: readUnit(root, withCode, u) } : {}), text: readUnit(root, code, u) }));
}

// How much is done: { total, done, missing } for the units of the language.
export function contentStatus(root, code) {
  const units = contentUnits(root);
  const missing = units.filter((u) => readUnit(root, code, u).trim() === "").map((u) => u.id);
  return { total: units.length, done: units.length - missing.length, missing };
}

// Problems of the texts that exist: [{ id, kind, message }].
export function checkContent(root, code) {
  const out = [];
  for (const u of contentUnits(root)) {
    const text = readUnit(root, code, u);
    if (text.trim() === "") {
      out.push({ id: u.id, kind: "missing", message: "no text" });
      continue;
    }
    const reason = problemOf(u, text);
    if (reason) out.push({ id: u.id, kind: reason, message: `differs from English: ${reason}` });
  }
  return out;
}

// Nothing is written here. change = { id, from, to }, rejected = { id, reason }.
export function planContentImport(root, code, rows) {
  const byId = new Map(contentUnits(root).map((u) => [u.id, u]));
  const changes = [];
  const rejected = [];
  for (const row of rows) {
    const unit = byId.get(row?.id);
    if (!unit) {
      rejected.push({ id: row?.id, reason: "unknown id" });
      continue;
    }
    const reason = problemOf(unit, row.text);
    if (reason) {
      rejected.push({ id: row.id, reason });
      continue;
    }
    const from = readUnit(root, code, unit);
    if (row.text !== from) changes.push({ id: row.id, from, to: row.text });
  }
  return { changes, rejected };
}

// Writes the changes; JSON files keep the key order of the English file.
export function applyContentImport(root, code, changes) {
  const byId = new Map(contentUnits(root).map((u) => [u.id, u]));
  const jsonEdits = new Map();
  for (const c of changes) {
    const u = byId.get(c.id);
    if (u.kind === "field") {
      const file = runFile(root, code, u.runId, u.part);
      if (!jsonEdits.has(file)) jsonEdits.set(file, { u, values: {} });
      jsonEdits.get(file).values[u.key] = c.to;
    } else {
      const file = mdFile(root, u.folder, code, u.name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, c.to);
    }
  }
  for (const [file, { u, values }] of jsonEdits) {
    const current = readJson(file);
    const order = Object.keys(readJson(runFile(root, "en", u.runId, u.part)));
    const merged = { ...current, ...values };
    const out = {};
    for (const key of order) if (key in merged) out[key] = merged[key];
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  }
}

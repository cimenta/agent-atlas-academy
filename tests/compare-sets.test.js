import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadSets, setRows, missingRuns, pickKey, noteKey } from "../public/js/compare-sets.js";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const data = JSON.parse(read("../public/compare-sets.json"));
const en = JSON.parse(read("../public/locales/en.json"));
const real = (id) => JSON.parse(read(`../public/runs/${id}.json`));
const sets = data.sets;
const note = sets[0];

test("the data file has the two sets, the Simple one first", () => {
  assert.deepEqual(sets.map((s) => s.id), ["note", "trip"]);
  assert.deepEqual(sets.map((s) => s.simple), [true, false]);
  const ids = sets.flatMap((s) => s.runs.map((r) => r.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const s of sets) {
    assert.match(s.article, /^[a-z0-9-]+$/);
    for (const r of s.runs) { assert.match(r.id, /^[a-z0-9-]+$/); assert.ok(r.pattern); }
  }
  assert.deepEqual(note.runs.map((r) => r.pattern), ["sequential", "router", "evaluator"]);
});

test("setRows reads agents, calls, tokens, time and cost from the loaded runs", () => {
  const run = { ...real("sequential-simple"), id: note.runs[0].id };
  const [row] = setRows(note, [run]);
  assert.equal(row.recorded, true);
  assert.equal(row.pattern, "sequential");
  assert.equal(row.agents, run.design.nodes.length);
  assert.ok(row.calls > 0);
  assert.ok(row.tokens > 0);
});

test("a run that is not loaded is a row without numbers", () => {
  const rows = setRows(note, []);
  assert.equal(rows.length, 3);
  for (const r of rows) assert.deepEqual([r.recorded, r.agents, r.calls, r.tokens, r.timeMs, r.cost], [false, null, null, null, null, null]);
});

test("a cost that is unknown stays null, never NaN", () => {
  const run = { ...real("sequential-simple"), id: note.runs[0].id, apiCalls: undefined };
  for (const r of setRows(note, [run])) for (const v of [r.cost, r.timeMs, r.tokens]) assert.ok(v === null || Number.isFinite(v));
});

test("missingRuns lists only the ids that are not loaded", () => {
  const run = { id: note.runs[1].id };
  assert.deepEqual(missingRuns(note, [run]), [note.runs[0].id, note.runs[2].id]);
  assert.deepEqual(missingRuns(note, []).length, 3);
});

test("pickKey names the answer of a pattern in a set", () => {
  assert.equal(pickKey(note, { pattern: "router" }), "compare.set.note.pick.router");
});

test("loadSets gives the sets, or none when the file does not load", async () => {
  assert.deepEqual(await loadSets({ fetchFn: async () => ({ ok: false }) }), []);
  assert.deepEqual(await loadSets({ fetchFn: async () => { throw new Error("x"); } }), []);
  const got = await loadSets({ fetchFn: async () => ({ ok: true, json: async () => data }) });
  assert.equal(got.length, 2);
});

test("the texts of the sets exist", () => {
  for (const s of sets) {
    for (const k of ["title", "task", "question", "stepQuestion"]) assert.ok(en[`compare.set.${s.id}.${k}`], `${s.id} ${k}`);
    for (const r of s.runs) assert.ok(en[`compare.set.${s.id}.pick.${r.pattern}`], `${s.id} pick ${r.pattern}`);
  }
});

test("noteKey names the What you get text of a row", () => {
  assert.equal(noteKey(note, { pattern: "router" }), "compare.set.note.note.router");
});

test("every run of every set is recorded, has a note and a pick in all three languages, and its pattern matches the data file", () => {
  const index = JSON.parse(read("../public/runs/index.json")).runs;
  const cs = JSON.parse(read("../public/locales/cs.json"));
  const sk = JSON.parse(read("../public/lang/sk/ui.json"));
  for (const s of sets) {
    for (const r of s.runs) {
      const entry = index.find((x) => x.id === r.id);
      assert.ok(entry, `${r.id} is in the library`);
      assert.equal(entry.pattern, r.pattern, r.id);
      assert.equal(real(r.id).events.at(-1).outcome, "finished", r.id);
      for (const [name, texts] of [["en", en], ["cs", cs], ["sk", sk]]) {
        assert.ok(texts[noteKey(s, r)], `${name} note ${r.id}`);
        assert.ok(texts[pickKey(s, r)], `${name} pick ${r.id}`);
      }
    }
    assert.ok(new Set(s.runs.map((r) => real(r.id).recordedWith.provider)).size === 1, `${s.id}: one provider for the whole set`);
  }
});

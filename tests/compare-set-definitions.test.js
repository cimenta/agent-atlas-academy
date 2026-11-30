import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadDefinition } from "../public/js/create/definition.js";
import { validateDesign } from "../public/js/engine/patterns.js";
import { TAG_GROUPS } from "../public/js/library-tags.js";

const sets = JSON.parse(readFileSync(new URL("../public/compare-sets.json", import.meta.url), "utf8")).sets;
const dir = new URL("../demo-definitions/", import.meta.url);
const read = (id) => readFileSync(new URL(`library-${id}.json`, dir), "utf8");
const AGENTS = { "cmp-note-sequential": 3, "cmp-note-router": 3, "cmp-note-evaluator": 2, "cmp-trip-sequential": 3, "cmp-trip-supervisor": 5, "cmp-trip-planexec": 2, "cmp-trip-evaluator": 2 };
const tags = new Set(Object.values(TAG_GROUPS).flat());

for (const set of sets) {
  test(`every run of the set ${set.id} has a definition that loads, with the pattern of the data file`, () => {
    for (const run of set.runs) {
      const loaded = loadDefinition(read(run.id));
      assert.equal(loaded.ok, true, `${run.id} ${JSON.stringify(loaded)}`);
      const data = JSON.parse(read(run.id));
      assert.equal(validateDesign(data.design).ok, true, run.id);
      assert.equal(data.design.pattern, run.pattern, run.id);
      assert.equal(data.design.nodes.length, AGENTS[run.id], `${run.id} agents`);
      assert.ok(data.design.nodes.every((n) => n.agent !== "free" || n.instructions), `${run.id} free agents are told their part`);
    }
  });

  test(`the runs of the set ${set.id} share one task, one provider and one model tier, so the table compares patterns`, () => {
    const datas = set.runs.map((r) => JSON.parse(read(r.id)));
    assert.equal(new Set(datas.map((d) => d.task)).size, 1);
    const combos = new Set(datas.flatMap((d) => d.design.nodes.map((n) => `${n.slot}/${n.model}`)));
    assert.equal(combos.size, 1, [...combos].join(","));
  });

  test(`the runs of the set ${set.id} are in the list and the set, on no guided path, at the level of the set, with tags that exist and texts in two languages`, () => {
    for (const run of set.runs) {
      const { library, about } = JSON.parse(read(run.id));
      assert.equal(library.paths, undefined, run.id);
      assert.equal(library.level, set.simple ? 1 : 2, run.id);
      assert.ok(library.tags.length >= 3 && library.tags.every((t) => tags.has(t)), run.id);
      assert.ok(library.teaches.en && library.teaches.cs && library.teaches.en !== library.teaches.cs, run.id);
      assert.ok(about.en.title && about.cs.title && about.en.title !== about.cs.title, run.id);
      assert.doesNotMatch(JSON.stringify(about), /learner/i, run.id);
    }
  });
}

test("the evaluator runs carry rounds and criteria", () => {
  for (const id of ["cmp-note-evaluator", "cmp-trip-evaluator"]) {
    const { design } = JSON.parse(read(id));
    assert.ok(design.rounds >= 1 && design.criteria.length > 20, id);
  }
});

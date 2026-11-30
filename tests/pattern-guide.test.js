import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GUIDE_PATTERNS, PROBLEMS, recommend, guideExample } from "../public/js/pattern-guide.js";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const en = JSON.parse(read("../public/locales/en.json"));
const index = JSON.parse(read("../public/runs/index.json"));
const ids = (index.runs || index).map((r) => r.id);

test("the guide lists the ten patterns in order, with the problem and the route of each", () => {
  assert.deepEqual(GUIDE_PATTERNS.map((p) => p.id), ["sequential", "parallel", "router", "evaluator", "supervisor", "handoff", "voting", "debate", "mapreduce", "planexec"]);
  assert.deepEqual(GUIDE_PATTERNS.map((p) => p.problem), ["dep", "ind", "who", "qual", "who", "who", "qual", "qual", "ind", "dep"]);
  assert.deepEqual(GUIDE_PATTERNS.map((p) => p.route), ["fixed", "fixed", "model", "model", "model", "model", "fixed", "fixed", "fixed", "model"]);
  assert.deepEqual(GUIDE_PATTERNS.map((p) => p.simple), [true, true, true, true, false, false, false, false, false, false]);
  assert.deepEqual(PROBLEMS, ["dep", "ind", "who", "qual"]);
});

test("every pattern has an article, a name and its texts", () => {
  for (const p of GUIDE_PATTERNS) {
    assert.ok(fs.existsSync(new URL(`../public/content/articles/en/${p.article}.md`, import.meta.url)), `article ${p.article}`);
    assert.ok(en[`pattern.${p.id}`], `pattern.${p.id}`);
    for (const k of ["solves", "use1", "use2", "avoid1", "avoid2", "cost"]) assert.ok(en[`guide.p.${p.id}.${k}`], `guide.p.${p.id}.${k}`);
  }
});

test("every example is a recorded run of the library", () => {
  for (const p of GUIDE_PATTERNS) for (const id of Object.values(p.examples)) if (id) assert.ok(ids.includes(id), `${id} is not in the run index`);
  assert.equal(GUIDE_PATTERNS[0].examples.simple, "sequential-simple");
  for (const p of GUIDE_PATTERNS) for (const kind of ["simple", "complex"]) assert.ok(p.examples[kind], `${p.id} has a ${kind} example`);
});

test("recommend follows the three questions", () => {
  for (const dependsOnPrevious of [true, false]) for (const qualityWorthCost of [true, false]) assert.equal(recommend({ dependsOnPrevious, taskDecidesWho: true, qualityWorthCost }), "router");
  assert.equal(recommend({ dependsOnPrevious: true, taskDecidesWho: false, qualityWorthCost: true }), "evaluator");
  assert.equal(recommend({ dependsOnPrevious: true, taskDecidesWho: false, qualityWorthCost: false }), "sequential");
  for (const qualityWorthCost of [true, false]) assert.equal(recommend({ dependsOnPrevious: false, taskDecidesWho: false, qualityWorthCost }), "parallel");
});

test("guideExample gives the run id only when the run exists", () => {
  const runs = [{ id: "sequential-simple" }];
  assert.equal(guideExample(GUIDE_PATTERNS[0], "simple", runs), "sequential-simple");
  assert.equal(guideExample(GUIDE_PATTERNS[0], "complex", runs), null);
  assert.equal(guideExample(GUIDE_PATTERNS[0], "simple", []), null);
  assert.equal(guideExample(GUIDE_PATTERNS[6], "simple", runs), null);
});

test("the texts of the page exist", () => {
  for (const k of ["guide.title", "guide.intro", "guide.filter", "guide.problem.all", "guide.problem.dep", "guide.problem.ind", "guide.problem.who", "guide.problem.qual", "guide.route.fixed", "guide.route.model", "guide.routeNote", "guide.use", "guide.avoid", "guide.cost", "guide.examples", "guide.exSimple", "guide.exComplex", "guide.notRecorded", "guide.try", "guide.article", "guide.chooser.title", "guide.chooser.q1", "guide.chooser.q2", "guide.chooser.q3", "guide.chooser.yes", "guide.chooser.no", "guide.chooser.result.router", "guide.chooser.result.evaluator", "guide.chooser.result.sequential", "guide.chooser.result.parallel"]) assert.ok(en[k], k);
});

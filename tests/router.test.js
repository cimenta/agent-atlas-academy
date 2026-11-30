import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRoute } from "../public/js/router.js";

test("empty hashes open the home page", () => {
  for (const hash of ["", "#", "#/"]) assert.deepEqual(parseRoute(hash), { name: "home", params: {} }, hash);
  assert.deepEqual(parseRoute(undefined), { name: "home", params: {} });
});

test("#/play opens the Library view of Play", () => {
  assert.deepEqual(parseRoute("#/play"), { name: "play", params: { view: "library" } });
  assert.deepEqual(parseRoute("#/play/library"), { name: "play", params: { view: "library" } });
  assert.deepEqual(parseRoute("#/play/library/local-abc-12"), { name: "play", params: { view: "library", id: "local-abc-12" } });
  assert.deepEqual(parseRoute("#/play/replay"), { name: "play", params: { view: "replay" } });
  for (const hash of ["#/play/library/Bad_Id", "#/play/library/a/b", "#/play/replay/x"]) assert.deepEqual(parseRoute(hash), { name: "notfound", params: {} }, hash);
});

test("the Play sub-tabs have their own routes", () => {
  assert.deepEqual(parseRoute("#/play/create"), { name: "play", params: { view: "create" } });
  assert.deepEqual(parseRoute("#/play/result"), { name: "play", params: { view: "result" } });
  assert.deepEqual(parseRoute("#/play/result/local-abc-12"), { name: "play", params: { view: "result", id: "local-abc-12" } });
  assert.deepEqual(parseRoute("#/play/run/local-abc-12"), { name: "play", params: { view: "run", id: "local-abc-12" } });
});

test("run ids must be lowercase slugs and sub-routes cannot nest further", () => {
  for (const hash of ["#/play/run/UPPER", "#/play/run/a/b", "#/play/run", "#/play/result/a/b", "#/play/create/x", "#/play/run/a_b"]) {
    assert.equal(parseRoute(hash).name, "notfound", hash);
  }
});

test("the settings page has a route", () => {
  assert.deepEqual(parseRoute("#/settings"), { name: "settings", params: {} });
  assert.equal(parseRoute("#/settings/x").name, "notfound");
});

test("the simple pages are recognised", () => {
  assert.equal(parseRoute("#/help").name, "help");
  assert.equal(parseRoute("#/about").name, "about");
  assert.equal(parseRoute("#/learn").name, "learn");
});

test("an article route carries its slug", () => {
  assert.deepEqual(parseRoute("#/learn/sequential-chain"), {
    name: "article",
    params: { slug: "sequential-chain" },
  });
});

test("only the legal pages are accepted under #/page", () => {
  for (const name of ["privacy", "terms", "imprint"]) {
    assert.deepEqual(parseRoute(`#/page/${name}`), { name: "page", params: { name } });
  }
  assert.equal(parseRoute("#/page/secret").name, "notfound");
});

test("anything unexpected is not found", () => {
  for (const hash of [
    "#/nonsense",
    "#/learn/../etc",
    "#/learn/Bad_Slug",
    "#/learn/a/b",
    "#/learn/a/b/c",
    "#/play/x",
    "#/help/Bad_Slug",
    "#/help/a/b",
    "#/page",
    "#//",
    undefined,
    null,
    42,
  ]) {
    const expected = hash === undefined || hash === null || hash === 42 ? "home" : "notfound";
    assert.equal(parseRoute(hash).name, expected, String(hash));
  }
});

test("a help topic can be linked", () => {
  assert.deepEqual(parseRoute("#/help/bugs"), { name: "help", params: { topic: "bugs" } });
});

test("#/play/compare carries up to four run ids; duplicates and odd ids are dropped", () => {
  assert.deepEqual(parseRoute("#/play/compare?runs=a,b,c"), { name: "play", params: { view: "compare", ids: ["a", "b", "c"] } });
  assert.deepEqual(parseRoute("#/play/compare?runs=a,a,b"), { name: "play", params: { view: "compare", ids: ["a", "b"] } });
  assert.deepEqual(parseRoute("#/play/compare?runs=a,b,c,d,e,f"), { name: "play", params: { view: "compare", ids: ["a", "b", "c", "d"] } });
  assert.deepEqual(parseRoute("#/play/compare?runs=a,../x,b%20c,B_1"), { name: "play", params: { view: "compare", ids: ["a", "B_1"] } });
  assert.deepEqual(parseRoute("#/play/compare"), { name: "play", params: { view: "compare", ids: [] } });
  assert.deepEqual(parseRoute("#/play/compare?runs="), { name: "play", params: { view: "compare", ids: [] } });
});

test("the pattern guide of Learn has its own address, and an article keeps its own", () => {
  assert.deepEqual(parseRoute("#/learn/which-pattern"), { name: "learn", params: { section: "pattern" } });
  assert.deepEqual(parseRoute("#/learn/router"), { name: "article", params: { slug: "router" } });
  assert.deepEqual(parseRoute("#/learn"), { name: "learn", params: {} });
});

test("#/play/compare/<set> opens the Compare tab on a set; odd names are ignored", () => {
  assert.deepEqual(parseRoute("#/play/compare/trip"), { name: "play", params: { view: "compare", ids: [], set: "trip" } });
  assert.deepEqual(parseRoute("#/play/compare/Bad%20Id"), { name: "play", params: { view: "compare", ids: [] } });
  assert.deepEqual(parseRoute("#/play/compare?runs=a,b"), { name: "play", params: { view: "compare", ids: ["a", "b"] } });
});

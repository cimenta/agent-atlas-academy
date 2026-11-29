import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { parseFrontMatter } from "../public/js/markdown.js";

const root = new URL("../public/", import.meta.url);
const slugs = (lang) =>
  readdirSync(new URL(`content/articles/${lang}/`, root))
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.slice(0, -3))
    .sort();
const article = (lang, slug) => readFileSync(new URL(`content/articles/${lang}/${slug}.md`, root), "utf8");

test("every English article has a Czech article with the same slug", () => {
  assert.deepEqual(slugs("cs"), slugs("en"));
});

for (const slug of slugs("en")) {
  test(`cs/${slug} matches the English front matter structure`, () => {
    const en = parseFrontMatter(article("en", slug)).meta;
    const cs = parseFrontMatter(article("cs", slug)).meta;
    assert.ok(cs.title && String(cs.title).trim().length > 0, "Czech title is not empty");
    assert.ok(cs.summary && String(cs.summary).trim().length > 0, "Czech summary is not empty");
    assert.equal(cs.section, en.section);
    assert.equal(String(cs.order), String(en.order));
    assert.deepEqual(cs.related, en.related);
  });
}

test("Czech strings are translated except for an allow-list", () => {
  const en = JSON.parse(readFileSync(new URL("locales/en.json", root), "utf8"));
  const cs = JSON.parse(readFileSync(new URL("locales/cs.json", root), "utf8"));
  const allowed = new Set(["settings.dataHeading", "data.exportHeading", "skills.kind.role", "skills.pick.role", "path.detail", "path.level.3", "site.name", "lang.en", "lang.cs", "lang.sk", "player.speedOption", "result.agent", "editor.diagram", "editor.model", "kind.model", "sc.origin.short.model", "tl.legend.model", "stats.agent", "stats.model", "harness.title", "harness.fixed.time.value", "harness.fixed.agents.value", "harness.fixed.request.value", "harness.fixed.pauses.value", "settings.timeoutSeconds", "stats.limits.agent", "stats.limits.ofAgent", "lab.stepTime", "player.stopReason.limit", "create.step.diagram", "create.col.agent", "replay.repeatedTimes", "diagram.hover.arrowTitle", "settings.tabLimit", "settings.tabInfo", "data.dur.min", "data.dur.hour", // terms that stay in English on purpose (app/i18n/terms.cs.json)
    "pattern.supervisor", "pattern.handoff", "pattern.router", "agent.planner.label", "agent.supervisor.label", "agent.evaluator.label", "agent.router.label", "kind.handoff", "insp.handoffTo", "agent.splitter.label", "agent.worker.label", "agent.reducer.label", "agent.executor.label", "tag.handoff", "tag.supervisor", "sc.handoff"]);
  const same = Object.keys(en).filter((key) => en[key] === cs[key] && !allowed.has(key));
  assert.deepEqual(same, []);
});

test("no Czech file contains an owner placeholder", () => {
  for (const slug of slugs("cs")) {
    assert.ok(!article("cs", slug).includes("[[OWNER"), slug);
  }
});

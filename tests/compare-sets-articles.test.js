import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const url = (p) => new URL(`../public/${p}`, import.meta.url);
const sets = JSON.parse(fs.readFileSync(url("compare-sets.json"), "utf8")).sets;
const index = (lang) => JSON.parse(fs.readFileSync(url(`content/articles/${lang}/index.json`), "utf8"));

test("each set has an article in every language, listed in its index", () => {
  for (const lang of ["en", "cs", "sk"]) {
    const list = index(lang);
    for (const set of sets) {
      assert.ok(fs.existsSync(url(`content/articles/${lang}/${set.article}.md`)), `${lang} ${set.article}`);
      const entry = list.find((e) => e.slug === set.article);
      assert.ok(entry, `${lang} index ${set.article}`);
      assert.equal(entry.section, "orchestration");
      assert.ok(entry.title && entry.summary);
    }
  }
});

test("the English article links back to its set and its related articles exist", () => {
  const list = index("en");
  for (const set of sets) {
    const text = fs.readFileSync(url(`content/articles/en/${set.article}.md`), "utf8");
    assert.ok(text.includes(`#/play/compare/${set.id}`), `${set.id} link back`);
    for (const slug of list.find((e) => e.slug === set.article).related) assert.ok(list.some((e) => e.slug === slug), `related ${slug}`);
  }
});

test("no article of a set says learner", () => {
  for (const lang of ["en", "cs", "sk"]) for (const set of sets) assert.doesNotMatch(fs.readFileSync(url(`content/articles/${lang}/${set.article}.md`), "utf8"), /learner/i);
});

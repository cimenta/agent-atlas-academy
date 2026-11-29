import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGUAGES, listedLanguages, isKnownLanguage, languageInfo, intlLocale } from "../public/js/languages.js";

test("the listed languages are the complete ones", () => {
  assert.deepEqual(listedLanguages(), ["en", "cs", "sk"]);
});

test("intlLocale gives the Intl locale of a language and English for an unknown one", () => {
  assert.equal(intlLocale("cs"), "cs-CZ");
  assert.equal(intlLocale("sk"), "sk-SK");
  assert.equal(intlLocale("xx"), "en-US");
});

test("isKnownLanguage accepts only codes of the registry", () => {
  assert.equal(isKnownLanguage("sk"), true);
  assert.equal(isKnownLanguage("../x"), false);
  assert.equal(isKnownLanguage("toString"), false);
  assert.equal(isKnownLanguage(undefined), false);
});

test("every entry has all fields", () => {
  for (const [code, info] of Object.entries(LANGUAGES)) {
    for (const field of ["name", "intl", "wiki", "promptName", "listSeparator", "status", "ui"]) assert.equal(typeof info[field], "string", `${code}.${field}`);
    assert.equal(typeof info.charsPerToken, "number", `${code}.charsPerToken`);
    assert.ok(info.ui.endsWith(".json"));
    assert.ok(["complete", "draft"].includes(info.status));
  }
});

test("prompt names and characters per token", () => {
  assert.equal(LANGUAGES.cs.promptName, "Czech");
  assert.equal(LANGUAGES.cs.charsPerToken, 2.6);
  assert.equal(LANGUAGES.en.charsPerToken, 4);
  assert.equal(languageInfo("xx").promptName, "English");
});

// The code that used to name the languages reads the registry.
import { systemPromptFor } from "../public/js/engine/prompts.js";
import { charsPerToken } from "../public/js/engine/estimate.js";
import { wikipediaText } from "../public/js/engine/web-tools.js";
import { cleanLibraryMeta } from "../public/js/create/definition.js";

test("the agents answer in the language of the registry", () => {
  assert.match(systemPromptFor({ id: "a", agent: "researcher" }, { language: "sk" }), /Answer in Slovak\./);
  assert.match(systemPromptFor({ id: "a", agent: "researcher" }, { language: "cs" }), /Answer in Czech\./);
  assert.match(systemPromptFor({ id: "a", agent: "researcher" }, { language: "xx" }), /Answer in English\./);
});

test("characters per token come from the registry and an unknown language counts as English", () => {
  assert.equal(charsPerToken("sk"), 2.7);
  assert.equal(charsPerToken("cs"), 2.6);
  assert.equal(charsPerToken("xx"), 4);
});

test("the Wikipedia tool accepts the languages of the registry", async () => {
  const urls = [];
  const page = { query: { pages: { 1: { title: "Praha", extract: "Praha je hlavné mesto.", index: 1 } } } };
  const fetchImpl = async (url) => (urls.push(url), { ok: true, status: 200, headers: { get: () => "application/json" }, json: async () => page, text: async () => JSON.stringify(page) });
  await wikipediaText({ query: "Praha", language: "sk" }, { fetchImpl });
  assert.ok(urls[0].startsWith("https://sk.wikipedia.org/"));
  await assert.rejects(() => wikipediaText({ query: "Praha", language: "xx" }, { fetchImpl }), /must be one of: en, cs, sk/);
});

test("a library run keeps its sentence in every language of the registry", () => {
  const meta = cleanLibraryMeta({ level: 2, kind: "pair", twin: "a-b", paths: { patterns: 3 }, tags: ["basics"], teaches: { en: "One", sk: "Jedna" } });
  assert.deepEqual(meta.teaches, { en: "One", sk: "Jedna" });
});

import { condenseInstruction } from "../public/js/engine/condense.js";
import { TOOLS } from "../public/js/engine/tools.js";

test("the condense instruction names the language of the registry", () => {
  assert.match(condenseInstruction("sk"), /Answer in Slovak\./);
  assert.match(condenseInstruction("xx"), /Answer in English\./);
});

test("the Wikipedia tool schema lists the languages of the registry", () => {
  const wiki = Object.values(TOOLS).find((tool) => tool.label === "Wikipedia");
  assert.deepEqual(wiki.schema.properties.language.enum, ["en", "cs", "sk"]);
});

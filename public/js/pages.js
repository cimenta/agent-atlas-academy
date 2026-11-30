import { h } from "./dom.js";
import { parseMarkdown } from "./markdown.js";
import { pickHomeRun } from "./play-model.js";
import { renderBlocks } from "./render.js";
import { SECTION_ORDER, loadArticle, loadArticleIndex, loadPage } from "./content.js";
import { mountReplay } from "./replay/view.js";
import { blocksToText, readingMinutes, searchArticles } from "./learn-search.js";
import { markText } from "./text-search.js";
import { createMiniReplay } from "./mini-replay.js";
import { LEVELS, goalLevels, nextStep } from "./library-path.js";
import { loadProgress } from "./library-progress.js";
import { statsTable } from "./library-stats.js";
import { isSimple, lockAttrs } from "./simple-lock.js";
import { drawGuide } from "./pattern-guide-view.js";
import { GUIDE_PATTERNS } from "./pattern-guide.js";

const RUN_ID = /^[a-z0-9-]+$/;
const LOOP_WAIT_MS = 4000;

const markdown = (ctx, text) => renderBlocks(parseMarkdown(text), ctx.doc);
const show = (ctx, ...nodes) => ctx.main.replaceChildren(...nodes);

export function setTitle(ctx, title) {
  ctx.doc.title = title ? `${title} · ${ctx.t("site.name")}` : ctx.t("site.name");
}

export async function getJson(ctx, url) {
  const response = await ctx.fetchFn(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

export async function loadExplanations(ctx, id) {
  for (const lang of [ctx.lang, "en"]) {
    try {
      return await getJson(ctx, `/runs/${id}.explanations.${lang}.json`);
    } catch {
      // try the next language
    }
  }
  return {};
}

export function renderNotFound(ctx) {
  const { doc, t } = ctx;
  setTitle(ctx, t("error.notFound"));
  show(
    ctx,
    h(doc, "h1", {}, t("error.notFound")),
    h(doc, "p", {}, t("error.notFoundBody")),
    h(doc, "p", {}, h(doc, "a", { href: "#/" }, t("error.goHome"))),
  );
}

// The card of the home page that sends a student to the recommended path: Start, Continue with the next step, or a word that the goal is done.
// Null when the library has no run on the goal Patterns of teamwork. done: Set of "<goal>:<runId>".
// simple: the text of the Simple view (the first path, how many are done, and a line about what to watch in the next run, from teachesOf).
export function startCard({ doc, t, items, done, onStart, simple = false, teachesOf = () => "" }) {
  const steps = goalLevels(items, "patterns");
  // The Simple view offers the beginner level only, so its first path is level 1.
  const all = (simple ? [1] : LEVELS).flatMap((level) => steps[level]);
  if (all.length === 0) return null;
  const finished = all.filter((item) => done.has(`patterns:${item.id}`)).length;
  const next = simple ? all.find((item) => !done.has(`patterns:${item.id}`)) ?? null : nextStep(items, "patterns", done);
  const total = all.length;
  const text = simple
    ? !next ? t("home.start.simpleDone") : finished === 0 ? t("home.start.simpleEmpty", { total }) : t("home.start.simpleNext", { done: finished, total, title: next.title })
    : !next ? t("home.start.done") : finished === 0 ? t("home.start.empty") : t("home.start.next", { done: finished, total, title: next.title });
  const watchText = simple && next ? teachesOf(next) : "";
  const watch = watchText ? h(doc, "span", { class: "start-watch", "data-ui": "start-watch" }, t("home.start.watch", { text: watchText })) : null;
  const go = h(doc, "span", { class: "start-go", "data-ui": "start-go" }, t(finished > 0 && next ? "home.start.continue" : "home.start.button"));
  // In the Simple view the other goals are a Full-view part: greyed and explained on hover, with no action of its own.
  const more = h(doc, "a", { href: "#/play", "data-ui": "start-more", ...lockAttrs(t, simple) }, t("home.start.more"));
  const root = h(doc, "section", { class: "home-start", "data-ui": "home-start", role: "button", tabindex: "0", "aria-label": `${t("home.start.title")}: ${text}` }, h(doc, "div", { class: "home-start-text" }, h(doc, "b", {}, t("home.start.title")), h(doc, "span", {}, text), ...(watch ? [watch] : [])), h(doc, "div", { class: "home-start-actions" }, go, more));
  // The whole card is one big button; the inner controls stop the click so onStart runs once.
  for (const control of simple ? [go] : [go, more]) {
    control.addEventListener("click", (event) => {
      event?.preventDefault?.();
      event?.stopPropagation?.();
      onStart();
    });
  }
  root.addEventListener("click", () => onStart());
  root.addEventListener("keydown", (event) => {
    if (event?.target !== root || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault?.();
    onStart();
  });
  return root;
}

// The home page: what the site is about, the way into the recommended path, and a simple run that plays by itself.
export async function renderLanding(ctx) {
  const { doc, t } = ctx;
  setTitle(ctx, "");
  const host = h(doc, "div", { class: "replay-host", "data-ui": "home-player" });
  const simple = isSimple(ctx.settings);
  const go = (hash) => {
    doc.defaultView.location.hash = hash;
  };
  // The recommended path of the Library, on its first goal.
  const openPath = async () => {
    const { lib } = await import("./play-shared.js");
    lib.goal = "patterns";
    lib.right = "path";
    go("#/play");
  };
  // Simple view: the three boxes are buttons in the order a beginner needs them (Start here is the main one). Full view: as before.
  const simpleBoxes = [
    ["start", "about-watch about-main", openPath],
    ["pattern", "about-compare", () => go("#/learn/which-pattern")],
    ["try", "about-try", () => go("#/play/create")],
  ].map(([key, cls, action]) => {
    const box = h(doc, "button", { type: "button", class: `about-box ${cls}`, "data-ui": `home-box-${key}` }, h(doc, "b", {}, t(`home.box.${key}.title`)), h(doc, "span", { class: "about-text" }, t(`home.box.${key}.text`)));
    box.addEventListener("click", () => action());
    return box;
  });
  // The Full view boxes are buttons too: each takes the visitor to the place it describes.
  const fullBoxes = [["watch", "▶", "#/play"], ["compare", "⇄", "#/play/compare"], ["try", "⚗", "#/play/create"]].map(([key, icon, target]) => {
    const box = h(doc, "button", { type: "button", class: `about-box about-${key}`, "data-ui": `home-box-${key}` }, h(doc, "span", { class: "about-icon", "aria-hidden": "true" }, icon), h(doc, "b", {}, t(`landing.${key}.title`)), h(doc, "span", { class: "about-text" }, t(`landing.${key}.text`)));
    box.addEventListener("click", () => go(target));
    return box;
  });
  const about = h(
    doc,
    "section",
    { class: "about", "data-ui": "home-about" },
    h(
      doc,
      "div",
      { class: "about-cols", "data-ui": "home-about-boxes" },
      ...(simple ? simpleBoxes : fullBoxes),
    ),
  );
  // On a phone a small decorative replay sits above the headline (hidden on wide screens).
  const mini = createMiniReplay({ doc, t, h });
  ctx.onLeave(mini.destroy);
  const startHost = h(doc, "div", { "data-ui": "home-start-host" });
  show(ctx, mini.element, h(doc, "h1", {}, t("landing.title")), h(doc, "p", { class: "lead lead-wide" }, t("landing.intro")), about, startHost, host);
  try {
    const index = await getJson(ctx, "/runs/index.json");
    let done = new Set();
    try {
      done = loadProgress(doc.defaultView?.localStorage);
    } catch {
      done = new Set();
    }
    const start = startCard({
      doc,
      t,
      items: index.runs,
      done,
      onStart: openPath,
      simple,
      teachesOf: (item) => item?.teaches?.[ctx.lang] ?? item?.teaches?.en ?? "",
    });
    if (start && !ctx.isStale()) startHost.replaceChildren(start);
    const first = pickHomeRun(index.runs, { simple });
    if (!first || !RUN_ID.test(first.id)) throw new Error("no run");
    const run = await getJson(ctx, `/runs/${first.id}.json`);
    const explanations = await loadExplanations(ctx, first.id);
    if (ctx.isStale()) return;
    const handle = mountReplay(host, { run, explanations, t, doc, autoStart: ctx.autoStart, timeScale: first.timeScale, layout: ctx.settings?.get().playerLayout, providerColors: ctx.settings?.get().providerColors, simple, lockTabs: simple, onFullView: () => ctx.setViewMode?.("full") });
    ctx.onLeave(handle.destroy);
    // The demo plays again by itself, a few seconds after it has finished.
    // Any click in the player (pause, restart, step, a box) means the visitor takes over: no more repeats.
    if (ctx.autoStart && handle.player) {
      let timer;
      let stopped = false;
      host.addEventListener?.("click", (event) => {
        // Changing between the list and the timeline only changes how the steps are drawn: the demo goes on repeating.
        // (Capture phase: the switch draws itself again in its own click, and a button that left the page cannot be matched afterwards.)
        if (event.target?.closest?.('[data-ui="steps-view-switch"]')) return;
        stopped = true;
        clearTimeout(timer);
        timer = undefined;
      }, true);
      const unsubscribe = handle.player.subscribe(() => {
        if (stopped || !handle.player.finished || timer) return;
        timer = setTimeout(() => {
          timer = undefined;
          if (!stopped && handle.player.finished) handle.player.play();
        }, LOOP_WAIT_MS);
      });
      ctx.onLeave(() => {
        clearTimeout(timer);
        unsubscribe();
      });
    }
  } catch {
    if (!ctx.isStale()) host.replaceChildren(h(doc, "p", { class: "notice", role: "alert" }, t("error.loadFailed")));
  }
}

export async function renderLearn(ctx) {
  const { doc, t } = ctx;
  setTitle(ctx, t("learn.title"));
  const { items, fallbackSlugs } = await loadArticleIndex(ctx.lang, ctx.fetchFn);
  if (ctx.isStale()) return;
  if (items.length === 0) {
    show(ctx, h(doc, "h1", {}, t("learn.title")), h(doc, "p", { class: "notice", role: "alert" }, t("error.loadFailed")));
    return;
  }
  const sections = SECTION_ORDER.filter((section) => items.some((item) => item.section === section));
  const simple = isSimple(ctx.settings);
  // Which pattern? opens from its own address, and is where the Simple view starts; the other sections beyond the basics are greyed in Simple.
  const state = { query: "", section: ctx.section === "pattern" || simple ? "pattern" : "all", problem: "all" };
  const OPEN_IN_SIMPLE = ["basics", "orchestration"];
  let guideRuns = null;
  let texts = null;
  let loading = false;

  const search = h(doc, "input", { class: "learn-search", type: "search", "data-ui": "learn-search", placeholder: t("learn.search"), "aria-label": t("learn.search"), autocomplete: "off" });
  const side = h(doc, "div", { class: "learn-side", "data-ui": "learn-sections", role: "group", "aria-label": t("learn.sections") });
  const main = h(doc, "div", { class: "learn-main", "data-ui": "learn-results" });

  const row = (item, snippet) => {
    const entry = h(doc, "li", { class: "learn-row" }, h(doc, "a", { href: `#/learn/${item.slug}` }, item.title), h(doc, "span", { class: "summary" }, item.summary));
    if (snippet) entry.append(h(doc, "span", { class: "snippet" }, snippet));
    if (item.coming) entry.append(h(doc, "span", { class: "tag coming", "data-ui": "learn-coming" }, t("learn.coming")));
    if (fallbackSlugs.has(item.slug)) entry.append(h(doc, "span", { class: "tag" }, `(${t("lang.en")})`));
    return entry;
  };

  // Searching a word looks in every article, so the first letter typed loads the texts of all of them.
  async function loadTexts() {
    if (texts || loading) return;
    loading = true;
    const loaded = {};
    await Promise.all(
      items.map(async (item) => {
        try {
          const article = await loadArticle(ctx.lang, item.slug, ctx.fetchFn);
          if (article) loaded[item.slug] = blocksToText(article.blocks);
        } catch {
          // an article that does not load is searched by its title and summary only
        }
      }),
    );
    texts = loaded;
    loading = false;
    if (!ctx.isStale() && state.query.trim()) draw();
  }

  // The example runs of the guide come from the library index, loaded once; the guide is drawn again when they are there.
  async function loadGuideRuns() {
    if (guideRuns) return;
    guideRuns = [];
    try {
      guideRuns = (await getJson(ctx, "/runs/index.json")).runs ?? [];
    } catch {
      return; // the guide then shows its examples as not recorded
    }
    if (!ctx.isStale() && !state.query.trim() && state.section === "pattern") draw();
  }

  function draw() {
    const query = state.query.trim();
    side.replaceChildren(
      ...["all", "pattern", ...sections].map((section) => {
        const count = section === "all" ? items.length : section === "pattern" ? GUIDE_PATTERNS.length : items.filter((item) => item.section === section).length;
        const label = section === "all" ? t("learn.all") : section === "pattern" ? t("guide.filter") : t(`learn.section.${section}`);
        const on = !query && state.section === section;
        const locked = simple && section !== "all" && section !== "pattern" && !OPEN_IN_SIMPLE.includes(section);
        const base = `learn-section${section === "pattern" ? " special" : ""}${on ? " on" : ""}`;
        const button = h(doc, "button", { type: "button", ...lockAttrs(t, locked, base), "data-section": section, "aria-pressed": String(on) }, label, h(doc, "span", { class: "count" }, String(count)));
        if (!locked) {
          button.addEventListener("click", () => {
            state.section = section;
            search.value = "";
            state.query = "";
            draw();
          });
        }
        return button;
      }),
    );
    if (!query && state.section === "pattern") {
      main.replaceChildren(drawGuide({ doc, t, runs: guideRuns ?? [], simple, problem: state.problem, onProblem: (problem) => { state.problem = problem; draw(); } }));
      loadGuideRuns();
      return;
    }
    let list;
    let note = "";
    if (query) {
      const found = searchArticles(items, texts, query);
      note = found.length ? t("learn.results", { n: found.length }) : t("learn.noResults");
      list = h(doc, "ul", { class: "learn-list" }, ...found.map(({ item, snippet }) => row(item, snippet)));
    } else {
      const shown = state.section === "all" ? items : items.filter((item) => item.section === state.section);
      // The Harness lab is not an article: it sits first in All and in the section of the article about the harness.
      const labHere = state.section === "all" || state.section === items.find((item) => item.slug === "harness")?.section;
      const lab = h(doc, "li", { class: "learn-row learn-lab", "data-ui": "learn-lab" }, h(doc, "a", { href: "#/learn/lab" }, t("lab.title")), h(doc, "span", { class: "summary" }, t("learn.labSummary")), h(doc, "span", { class: "tag", "data-ui": "learn-lab-tag" }, t("learn.labTag")));
      list = h(doc, "ul", { class: "learn-list" }, ...(labHere ? [lab] : []), ...shown.map((item) => row(item, "")));
    }
    main.replaceChildren(...(note ? [h(doc, "p", { class: "learn-note", "aria-live": "polite" }, note)] : []), list);
    if (query) markText(doc, list, query);
  }

  search.addEventListener("input", () => {
    state.query = search.value;
    if (state.query.trim()) loadTexts();
    draw();
  });
  draw();
  show(ctx, h(doc, "h1", {}, t("learn.title")), search, h(doc, "div", { class: "learn-cols" }, side, main));
}

export async function renderArticle(ctx, slug) {
  const { doc, t } = ctx;
  const article = await loadArticle(ctx.lang, slug, ctx.fetchFn);
  if (ctx.isStale()) return;
  if (!article) return renderNotFound(ctx);
  const { items } = await loadArticleIndex(ctx.lang, ctx.fetchFn);
  if (ctx.isStale()) return;
  const title = article.meta.title || slug;
  setTitle(ctx, title);
  const current = items.find((item) => item.slug === slug);
  const section = current?.section ?? article.meta.section;
  const summary = current?.summary || article.meta.summary || "";
  const sectionName = section && SECTION_ORDER.includes(section) ? t(`learn.section.${section}`) : "";

  // The section (a link back to Learn) and the reading time sit above the title; the summary is a box under it.
  const meta = h(doc, "p", { class: "article-meta", "data-ui": "article-meta" });
  if (sectionName) meta.append(h(doc, "a", { class: "art-pill", href: "#/learn", title: t("learn.back") }, sectionName));
  meta.append(h(doc, "span", { class: "art-pill art-pill-muted" }, t("learn.readTime", { n: readingMinutes(article.blocks) })));
  const nodes = [meta, h(doc, "h1", {}, title)];
  if (summary) nodes.push(h(doc, "p", { class: "article-lead", "data-ui": "article-lead" }, h(doc, "b", {}, t("learn.inShort")), ` ${summary}`));
  if (article.meta?.coming === "true") nodes.push(h(doc, "p", { class: "notice coming", "data-ui": "learn-coming-notice" }, t("learn.comingNotice")));
  if (article.isFallback) nodes.push(h(doc, "p", { class: "notice" }, t("learn.fallbackNotice")));
  nodes.push(h(doc, "article", { class: "article" }, renderBlocks(article.blocks, doc)));

  const bySlug = new Map(items.map((item) => [item.slug, item]));
  const related = (Array.isArray(article.meta.related) ? article.meta.related : []).filter((r) => bySlug.has(r));
  if (related.length > 0) {
    nodes.push(
      h(doc, "h2", {}, t("learn.related")),
      h(
        doc,
        "div",
        { class: "rel-cards", "data-ui": "related-articles" },
        ...related.map((rel) => h(doc, "a", { class: "rel-card", href: `#/learn/${rel}` }, h(doc, "b", {}, bySlug.get(rel).title), h(doc, "span", {}, bySlug.get(rel).summary ?? ""))),
      ),
    );
  }
  // The articles before and after this one in its section.
  const inSection = items.filter((item) => item.section === section);
  const at = inSection.findIndex((item) => item.slug === slug);
  if (at >= 0 && inSection.length > 1) {
    const before = inSection[at - 1];
    const after = inSection[at + 1];
    nodes.push(
      h(
        doc,
        "nav",
        { class: "article-nav", "data-ui": "article-nav", "aria-label": t("learn.sections") },
        before ? h(doc, "a", { href: `#/learn/${before.slug}`, class: "prev" }, `\u2190 ${before.title}`) : h(doc, "span", {}),
        after ? h(doc, "a", { href: `#/learn/${after.slug}`, class: "next" }, `${after.title} \u2192`) : h(doc, "span", {}),
      ),
    );
  }
  if (ctx.isStale()) return;
  show(ctx, ...nodes);
}

export function renderTextPage(ctx, titleKey, bodyKey) {
  const { doc, t } = ctx;
  setTitle(ctx, t(titleKey));
  const nodes = [h(doc, "h1", {}, t(titleKey)), markdown(ctx, t(bodyKey))];
  show(ctx, ...nodes);
}

// The About page: the text, then the table of the Library in numbers (left out when the index cannot be read).
export async function renderAbout(ctx) {
  const { doc, t } = ctx;
  renderTextPage(ctx, "about.title", "about.body");
  let items = [];
  try {
    items = (await getJson(ctx, "/runs/index.json")).runs ?? [];
  } catch {
    return;
  }
  if (ctx.isStale() || items.length === 0) return;
  ctx.main.append(h(doc, "section", { class: "about-stats", "data-ui": "about-stats" }, h(doc, "h2", {}, t("about.stats.title")), statsTable({ doc, t, items }), h(doc, "p", { class: "hint" }, t("about.stats.foot"), " ", h(doc, "a", { href: "#/learn/study-time-of-a-run" }, t("about.stats.article")))));
}

export async function renderLegalPage(ctx, name) {
  const { doc, t } = ctx;
  const page = await loadPage(ctx.lang, name, ctx.fetchFn);
  if (ctx.isStale()) return;
  if (!page) return renderNotFound(ctx);
  const title = page.meta.title || t(`page.${name}`);
  setTitle(ctx, title);
  const nodes = [h(doc, "h1", {}, title)];
  if (page.isFallback) nodes.push(h(doc, "p", { class: "notice" }, t("learn.fallbackNotice")));
  nodes.push(h(doc, "article", { class: "article" }, renderBlocks(page.blocks, doc)));
  show(ctx, ...nodes);
}

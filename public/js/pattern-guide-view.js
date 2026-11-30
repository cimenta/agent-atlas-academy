// The "Which pattern?" guide in Learn: a chooser of three questions, the problem pills and one card per pattern.
import { h } from "./dom.js";
import { GUIDE_PATTERNS, PROBLEMS, recommend, guideExample } from "./pattern-guide.js";
import { lockAttrs } from "./simple-lock.js";

const QUESTIONS = ["q1", "q2", "q3"];
// The article that explains each question, opened by the ? next to it.
const QUESTION_ARTICLE = { q1: "guide-dependent-steps", q2: "guide-who-does-the-work", q3: "guide-quality-worth-cost" };

function chooser(doc, t) {
  const answers = {};
  const result = h(doc, "div", { class: "guide-result", "data-ui": "guide-result", "aria-live": "polite" });
  const show = () => {
    if (!QUESTIONS.every((q) => answers[q])) return result.replaceChildren();
    const id = recommend({ dependsOnPrevious: answers.q1 === "y", taskDecidesWho: answers.q2 === "y", qualityWorthCost: answers.q3 === "y" });
    result.replaceChildren(h(doc, "p", { class: "watch-line" }, h(doc, "b", {}, t("guide.chooser.try", { pattern: t(`pattern.${id}`) })), ` ${t(`guide.chooser.result.${id}`)}`));
  };
  const question = (q) => {
    const choice = (value) => {
      const radio = h(doc, "input", { type: "radio", name: q, value, "data-ui": `guide-${q}-${value}` });
      radio.addEventListener("change", () => {
        answers[q] = value;
        show();
      });
      return h(doc, "label", {}, radio, ` ${t(value === "y" ? "guide.chooser.yes" : "guide.chooser.no")}`);
    };
    const why = h(doc, "span", { class: "help-icon", tabindex: "0", "data-hover-type": "actions", "data-hover-href": `#/learn/${QUESTION_ARTICLE[q]}`, "data-ui": `guide-${q}-help`, "aria-label": t("guide.chooser.explain", { n: q.slice(1) }), "data-hover-title": t(`guide.chooser.${q}`), "data-hover-text": t(`guide.chooser.${q}.tip`), "data-hover-hint": t("guide.chooser.explainHint") }, "?");
    return h(doc, "fieldset", {}, h(doc, "legend", {}, t(`guide.chooser.${q}`), " ", why), choice("y"), choice("n"));
  };
  return h(doc, "details", { class: "guide-chooser", "data-ui": "guide-chooser" }, h(doc, "summary", {}, h(doc, "b", {}, t("guide.chooser.title"))), ...QUESTIONS.map(question), result);
}

// An example is a link to the recorded run, or a plain note when the run is not recorded yet. A locked one has no link at all.
function example(doc, t, pattern, kind, runs, locked) {
  const label = t(kind === "simple" ? "guide.exSimple" : "guide.exComplex");
  const id = guideExample(pattern, kind, runs);
  const common = { "data-ui": "guide-example", "data-kind": kind };
  if (locked) return h(doc, "span", { ...common, ...lockAttrs(t, true, "guide-ex") }, `▶ ${label}`);
  if (!id) return h(doc, "span", { ...common, class: "guide-ex missing" }, `▶ ${label} (${t("guide.notRecorded")})`);
  return h(doc, "a", { ...common, class: `guide-ex${kind === "simple" ? " primary" : ""}`, href: `#/play/run/${id}` }, `▶ ${label}`);
}

function list(doc, kind, items) {
  return h(doc, "ul", { class: `guide-list ${kind}` }, ...items.map((text) => h(doc, "li", {}, text)));
}

function patternCard(doc, t, pattern, runs, simple) {
  const locked = simple && !pattern.simple;
  const p = (key) => t(`guide.p.${pattern.id}.${key}`);
  return h(
    doc,
    "article",
    { ...lockAttrs(t, locked, "guide-card"), "data-ui": "guide-card", "data-pattern": pattern.id },
    h(doc, "h3", {}, t(`pattern.${pattern.id}`), " ", h(doc, "span", { class: `guide-route ${pattern.route}` }, t(`guide.route.${pattern.route}`))),
    h(doc, "p", { class: "guide-solves" }, p("solves")),
    h(doc, "h4", {}, t("guide.use")),
    list(doc, "yes", [p("use1"), p("use2")]),
    h(doc, "h4", {}, t("guide.avoid")),
    list(doc, "no", [p("avoid1"), p("avoid2")]),
    h(doc, "h4", {}, t("guide.cost")),
    h(doc, "p", { class: "guide-cost" }, p("cost")),
    h(doc, "h4", {}, t("guide.examples")),
    h(doc, "div", { class: "guide-actions" }, example(doc, t, pattern, "simple", runs, false), example(doc, t, pattern, "complex", runs, simple)),
    h(doc, "div", { class: "guide-actions" }, h(doc, "a", { class: "guide-ex", href: "#/play/create" }, `⚗ ${t("guide.try")}`), h(doc, "a", { class: "guide-ex", href: `#/learn/${pattern.article}` }, t("guide.article"))),
  );
}

export function drawGuide({ doc, t, runs = [], simple = false, problem = "all", onProblem = () => {} }) {
  const pills = ["all", ...PROBLEMS].map((id) => {
    const button = h(doc, "button", { type: "button", class: `pill${problem === id ? " on" : ""}`, "data-ui": "guide-problem", "data-problem": id, "aria-pressed": String(problem === id) }, t(`guide.problem.${id}`));
    button.addEventListener("click", () => onProblem(id));
    return button;
  });
  const shown = GUIDE_PATTERNS.filter((p) => problem === "all" || p.problem === problem);
  return h(
    doc,
    "div",
    { class: "guide", "data-ui": "guide" },
    h(doc, "h2", {}, t("guide.title")),
    h(doc, "p", { class: "lead" }, t("guide.intro")),
    chooser(doc, t),
    h(doc, "div", { class: "guide-problems", "data-ui": "guide-problems", role: "group" }, ...pills),
    h(doc, "p", { class: "guide-note" }, t("guide.routeNote")),
    h(doc, "div", { class: "guide-cards" }, ...shown.map((p) => patternCard(doc, t, p, runs, simple))),
  );
}

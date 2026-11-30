// The Library path "Compare: one task, more patterns": its steps are the comparison sets and one article, not runs.
import { h } from "./dom.js";
import { lockAttrs } from "./simple-lock.js";

export const COMPARE_ARTICLE = "how-to-compare-runs";

// The first set a Simple student may open, then the reading article, then every other set in file order.
export function compareSteps(sets) {
  const list = Array.isArray(sets) ? sets : [];
  const first = list.find((s) => s.simple === true);
  const set = (s) => ({ kind: "set", id: s.id, simple: s.simple === true });
  return [...(first ? [set(first)] : []), { kind: "article", id: COMPARE_ARTICLE, simple: true }, ...list.filter((s) => s !== first).map(set)];
}

export function drawComparePath({ doc, t, sets, simple = false }) {
  const steps = compareSteps(sets).map((step, i) => {
    const locked = simple && !step.simple;
    const isSet = step.kind === "set";
    const title = isSet ? t(`compare.set.${step.id}.title`) : t("path.compare.articleTitle");
    const open = locked
      ? h(doc, "span", { class: "open", "data-ui": "compare-open" }, t("path.compare.open"))
      : h(doc, "a", { class: "primary open", "data-ui": "compare-open", href: isSet ? `#/play/compare/${step.id}` : `#/learn/${step.id}` }, t("path.compare.open"));
    return h(
      doc,
      "li",
      { ...lockAttrs(t, locked, "path-step"), "data-ui": "compare-step", "data-step": step.id },
      h(doc, "div", {}, h(doc, "div", { class: "pt" }, title), h(doc, "div", { class: "pd" }, isSet ? t(`compare.set.${step.id}.stepQuestion`) : ""), h(doc, "div", { class: "pchips" }, h(doc, "span", { class: "type-chip" }, t(isSet ? "path.compare.kindSet" : "path.compare.kindArticle")), h(doc, "span", { class: "muted" }, t("path.compare.step", { n: i + 1 })))),
      h(doc, "div", { class: "pright" }, open),
    );
  });
  return h(doc, "div", { class: "compare-path", "data-ui": "compare-path" }, h(doc, "p", { class: "muted" }, t("path.compare.intro")), h(doc, "ol", { class: "path-steps" }, ...steps));
}

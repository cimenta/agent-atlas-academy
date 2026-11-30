// The Compare tab: sets of runs on one task, a table of what each pattern used, the question "which would you pick" and the article.
import { h } from "./dom.js";
import { lockAttrs } from "./simple-lock.js";
import { pickKey, noteKey } from "./compare-sets.js";
import { formatDuration, formatUsd } from "./create/create-model.js";

const DASH = "—";

// rows come from setRows, missing from missingRuns; simple greys the parts only the Full view offers.
export function drawSets({ doc, t, sets, current, rows, missing = [], simple = false, onSet = () => {}, num = String, player = null, hasPlayer = player !== null, tab = "table", onTab = () => {} }) {
  const pills = sets.map((set) => {
    const locked = simple && !set.simple;
    const pill = h(doc, "button", { type: "button", ...lockAttrs(t, locked, `pill${set.id === current.id ? " on" : ""}`), "data-ui": "set-pill", "data-set": set.id, "aria-pressed": String(set.id === current.id) }, t(`compare.set.${set.id}.title`));
    if (!locked) pill.addEventListener("click", () => onSet(set.id));
    return pill;
  });

  const cols = ["pattern", "agents", "calls", "tokens", "time", "cost", "note"];
  const lockedCol = (col) => simple && (col === "tokens" || col === "cost");
  const head = h(doc, "tr", {}, ...cols.map((col) => h(doc, "th", { scope: "col", ...lockAttrs(t, lockedCol(col)) }, t(`compare.col.${col}`))));
  const cell = (col, value) => h(doc, "td", lockAttrs(t, lockedCol(col)), value);
  const n = (v) => (v === null ? DASH : num(v));
  const body = rows.map((row) => {
    const name = t(`pattern.${row.pattern}`);
    if (!row.recorded) return h(doc, "tr", { "data-ui": "set-row", "data-pattern": row.pattern }, h(doc, "td", {}, h(doc, "b", {}, name)), h(doc, "td", { colspan: "6", class: "set-missing-cell" }, t("compare.notRecordedRow")));
    return h(
      doc,
      "tr",
      { "data-ui": "set-row", "data-pattern": row.pattern },
      h(doc, "td", {}, h(doc, "b", {}, name)),
      cell("agents", n(row.agents)),
      cell("calls", n(row.calls)),
      cell("tokens", n(row.tokens)),
      cell("time", row.timeMs === null ? DASH : formatDuration(row.timeMs)),
      cell("cost", row.cost === null ? DASH : row.free ? t("stats.free") : `${formatUsd(row.cost)}`),
      cell("note", t(noteKey(current, row))),
    );
  });

  const out = h(doc, "div", { class: "set-pick-out watch-line", "data-ui": "set-pick-out", "aria-live": "polite", hidden: true });
  const picks = rows.map((row) => {
    const button = h(doc, "button", { type: "button", class: "pill", "data-ui": "set-pick", "data-pattern": row.pattern, "aria-pressed": "false" }, t(`pattern.${row.pattern}`));
    button.addEventListener("click", () => {
      picks.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      out.hidden = false;
      out.replaceChildren(doc.createTextNode(t(pickKey(current, row))));
    });
    return button;
  });

  const tablePane = [
    h(doc, "div", { class: "set-table-wrap" }, h(doc, "table", { class: "result-table set-table", "data-ui": "set-table" }, h(doc, "thead", {}, head), h(doc, "tbody", {}, ...body))),
    // The answers talk about what the recordings show, so the question waits until a run is recorded.
    ...(rows.some((r) => r.recorded) ? [h(doc, "div", { class: "set-question", "data-ui": "set-question" }, h(doc, "b", {}, t(`compare.set.${current.id}.question`)), h(doc, "div", { class: "set-picks" }, ...picks), out)] : []),
    h(doc, "p", { ...lockAttrs(t, simple, "set-own"), "data-ui": "set-own" }, simple ? t("compare.own") : h(doc, "a", { href: "#/play" }, t("compare.own"))),
  ];

  return h(
    doc,
    "div",
    { class: "compare-sets", "data-ui": "compare-sets" },
    h(doc, "div", { class: "set-pills", role: "group", "data-ui": "set-pills" }, ...pills),
    h(doc, "p", { class: "watch-line", "data-ui": "set-task" }, h(doc, "b", {}, t("compare.task")), ` ${t(`compare.set.${current.id}.task`)}`),
    ...(missing.length ? [h(doc, "p", { class: "notice", "data-ui": "set-missing" }, t("compare.notRecorded", { ids: missing.join(", ") }))] : []),
    ...(hasPlayer ? [setTabs({ doc, t, tab, onTab })] : []),
    ...(hasPlayer && tab === "player" ? [player] : tablePane),
  );
}

// The round ? next to the title is not clickable: on hover a card tells how to read the comparison, and the link in the card opens the article (it replaces the link under the table).
export function aboutButton({ doc, t, current }) {
  return h(doc, "span", { class: "help-icon set-about-button", "data-ui": "set-about", tabindex: "0", "data-hover-type": "actions", "data-hover-href": `#/learn/${current.article}`, "aria-label": t("compare.set.aboutOpen"), "data-hover-title": t("compare.set.aboutTitle"), "data-hover-text": t(`compare.set.${current.id}.about`), "data-hover-hint": t("compare.set.aboutHint") }, "?");
}

// The two tabs of the set page: Table and Player. tab is "table" or "player".
export function setTabs({ doc, t, tab, onTab }) {
  const make = (name) => {
    const b = h(doc, "button", { type: "button", class: "tab", role: "tab", "data-ui": `set-tab-${name}`, "aria-selected": String(tab === name) }, t(`compare.set.tab.${name}`));
    b.addEventListener("click", () => onTab(name));
    return b;
  };
  return h(doc, "div", { class: "tabs set-tabs", role: "tablist", "data-ui": "set-tabs" }, make("table"), make("player"));
}

// The Compare page of Play: loads the chosen runs and shows the comparison (table and side by side).
import { h } from "./dom.js";
import { setTitle } from "./pages.js";
import { compareTable } from "./compare-view.js";
import { createVerdictStore } from "./compare-verdict.js";
import { compareSide } from "./compare-side.js";
import { helpIcon } from "./help-popup.js";
import { drawSets, aboutButton, setTabs } from "./compare-sets-view.js";
import { loadSets, setRows, missingRuns } from "./compare-sets.js";
import { isSimple } from "./simple-lock.js";

// The browser storage, or null when the browser blocks it (reading the getter can throw).
export function safeStorage(win = globalThis) {
  try {
    return win.localStorage ?? null;
  } catch {
    return null;
  }
}

// The runs of a comparison, in the order of the ids; the ones that cannot be opened are listed as missing.
export async function loadCompareRuns(ids, loader) {
  const runs = [];
  const missing = [];
  for (const id of ids) {
    let found = null;
    try {
      found = await loader(id);
    } catch {
      found = null;
    }
    if (found?.run) runs.push(found.run);
    else missing.push(id);
  }
  return { runs, missing };
}

// The Compare tab with no runs chosen: the sets (one task, several patterns), read from recorded runs.
export async function renderSets(ctx, setId, loader) {
  const { doc, t } = ctx;
  setTitle(ctx, t("compare.heading"));
  const heading = h(doc, "h1", {}, t("compare.heading"));
  const host = h(doc, "div", { class: "compare-page", "data-ui": "compare-sets-page" }, heading);
  ctx.main.replaceChildren(host);
  const sets = await loadSets(ctx);
  if (ctx.isStale()) return;
  if (sets.length === 0) {
    host.append(h(doc, "p", { class: "notice", role: "alert" }, t("error.loadFailed")));
    return;
  }
  const simple = isSimple(ctx.settings);
  const allowed = sets.filter((s) => !simple || s.simple);
  let current = allowed.find((s) => s.id === setId) ?? allowed[0] ?? sets[0];
  const body = h(doc, "div", { "data-ui": "compare-sets-body" });
  host.append(body);
  const num = (n) => new Intl.NumberFormat(ctx.lang).format(n);
  const cache = new Map();
  let sideHandle = null;
  let tab = "table";
  ctx.onLeave?.(() => sideHandle?.destroy?.());
  const show = async () => {
    const set = current;
    if (!cache.has(set.id)) cache.set(set.id, (await loadCompareRuns(set.runs.map((r) => r.id), loader)).runs);
    if (ctx.isStale() || set !== current) return;
    const runs = cache.get(set.id);
    sideHandle?.destroy?.();
    sideHandle = null;
    const draw = () => {
      sideHandle?.destroy?.();
      sideHandle = null;
      let player = null;
      if (runs.length >= 2 && tab === "player") {
        sideHandle = compareSide({ doc, t, runs, clockApi: ctx.win ?? globalThis, num });
        player = h(doc, "section", { class: "set-side", "data-ui": "set-side" }, h(doc, "p", { class: "muted" }, t("compare.set.sideHint")), sideHandle.element);
      }
      const onSet = (id) => { current = sets.find((s) => s.id === id) ?? current; tab = "table"; keepSetInAddress(doc, current.id); show(); };
      const onTab = (name) => { tab = name; draw(); };
      body.replaceChildren(drawSets({ doc, t, sets, current: set, rows: setRows(set, runs), missing: missingRuns(set, runs), simple, num, onSet, player, hasPlayer: runs.length >= 2, tab, onTab }));
    };
    heading.replaceChildren(doc.createTextNode(`${t("compare.heading")} `), aboutButton({ doc, t, current: set }));
    draw();
  };
  await show();
}

// The chosen set stays in the address (no new render): a reload or a shared link opens the same set.
export function keepSetInAddress(doc, id) {
  try { doc.defaultView?.history?.replaceState(null, "", `#/play/compare/${id}`); } catch { /* an address that cannot change is not an error */ }
}

export async function renderCompare(ctx, ids, loader, setId) {
  if (ids.length === 0) return renderSets(ctx, setId, loader);
  const { doc, t } = ctx;
  setTitle(ctx, t("compare.title"));
  const title = h(doc, "div", { class: "compare-head" }, h(doc, "h1", {}, t("compare.title"), helpIcon({ doc, t, id: "compare-runs", name: t("compare.title") })));
  const host = h(doc, "div", { class: "compare-page", "data-ui": "compare-page" }, title);
  ctx.main.replaceChildren(host);
  const { runs, missing } = await loadCompareRuns(ids, loader);
  if (ctx.isStale()) return;
  if (missing.length > 0) host.append(h(doc, "p", { class: "notice", role: "alert", "data-ui": "compare-missing" }, t("compare.missing", { ids: missing.join(", ") })));
  if (runs.length < 2) {
    host.append(h(doc, "p", { class: "notice", "data-ui": "compare-too-few" }, t("compare.tooFew")), h(doc, "p", {}, h(doc, "a", { href: "#/play" }, t("compare.back"))));
    return;
  }
  const store = createVerdictStore(safeStorage());
  const num = (n) => new Intl.NumberFormat(ctx.lang).format(n);
  const body = h(doc, "div", { "data-ui": "compare-body" });
  const tab = h(doc, "button", { type: "button", "data-ui": "compare-view-table" }, t("compare.view.table"));
  const side = h(doc, "button", { type: "button", "data-ui": "compare-view-side" }, t("compare.view.side"));
  let current = null;
  const show = (view) => {
    current?.destroy?.();
    current = null;
    tab.setAttribute("aria-pressed", String(view === "table"));
    side.setAttribute("aria-pressed", String(view === "side"));
    if (view === "side") {
      current = compareSide({ doc, t, runs, clockApi: ctx.win ?? globalThis, num: num });
      body.replaceChildren(current.element);
    } else {
      body.replaceChildren(compareTable({ doc, t, runs, num: num, store }));
    }
  };
  tab.addEventListener("click", () => show("table"));
  side.addEventListener("click", () => show("side"));
  ctx.onLeave?.(() => current?.destroy?.());
  title.append(h(doc, "div", { class: "compare-switch", role: "group", "aria-label": t("compare.view.label") }, tab, side));
  host.append(body);
  show("table");
}

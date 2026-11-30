// The notebook panel of the replay: the notes written so far, each with its author. It is closed by default and only its count changes
// when a note comes; the student opens it. Null when there are no notes, unless showEmpty is set.
import { h } from "../dom.js";

// `notes` is what notebookOf gives; `label` turns an agent id into the name shown in the diagram; `help` makes the ? (optional).
// `open` is whether the panel is open, `onToggle(open)` tells the page when the student opens or closes it, `plain` draws no fold (the Notebook tab).
export function notebookPanel({ doc, t, notes, label, help = null, open = false, onToggle = null, showEmpty = false, plain = false }) {
  if (notes.length === 0 && !showEmpty) return null;
  const items = notes.map((note) => h(doc, "div", { class: "n", "data-ui": "notebook-note" }, h(doc, "b", {}, t("notebook.author", { name: label(note.agent), n: note.n })), note.text));
  const heading = t("notebook.heading", { n: notes.length });
  if (plain) return h(doc, "div", { class: "nb", "data-ui": "notebook-panel" }, h(doc, "h4", { "data-ui": "notebook-heading" }, heading), ...(items.length > 0 ? items : [h(doc, "p", { class: "doc" }, t("notebook.none"))]));
  const details = h(doc, "details", { class: "nb", "data-ui": "notebook-panel", ...(open ? { open: "" } : {}) }, h(doc, "summary", { "data-ui": "notebook-heading" }, heading), ...(items.length > 0 ? items : [h(doc, "p", { class: "doc" }, t("notebook.none"))]));
  details.addEventListener?.("toggle", () => onToggle?.(details.open));
  return help ? h(doc, "div", { class: "nb-wrap" }, details, help) : details;
}

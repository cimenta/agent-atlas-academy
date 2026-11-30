// The Simple view keeps the layout of the Full view; what only the Full view offers stays in place, greyed, and explains itself on hover.
// A locked part has the class "lock" and the attribute data-lock; a guard on the document stops clicks and Enter or Space on it.

export const isSimple = (settings) => settings?.get?.().viewMode === "simple";

// The attributes of a part that may be locked. baseClass is the class the part has anyway.
export function lockAttrs(t, locked, baseClass = "") {
  if (!locked) return baseClass ? { class: baseClass } : {};
  return {
    class: `${baseClass} lock`.trim(),
    "data-lock": "",
    "aria-disabled": "true",
    tabindex: "-1",
    "data-hover-title": t("lock.title"),
    "data-hover-text": t("lock.text"),
  };
}

// Capture phase: the guard runs before the handlers of the part itself. Returns a function that takes the guard off.
export function installLockGuard(doc) {
  const stop = (event) => {
    event.preventDefault?.();
    event.stopPropagation?.();
  };
  const onClick = (event) => {
    if (event.target?.closest?.("[data-lock]")) stop(event);
  };
  const onKey = (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target?.closest?.("[data-lock]")) stop(event);
  };
  doc.addEventListener("click", onClick, true);
  doc.addEventListener("keydown", onKey, true);
  return () => {
    doc.removeEventListener("click", onClick, true);
    doc.removeEventListener("keydown", onKey, true);
  };
}

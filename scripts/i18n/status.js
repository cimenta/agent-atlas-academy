// How much of the interface texts of a language is done.
export function uiStatus(en, other) {
  const ids = Object.keys(en);
  const missing = ids.filter((id) => typeof other?.[id] !== "string" || other[id].trim() === "");
  return { total: ids.length, done: ids.length - missing.length, missing };
}

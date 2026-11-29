// Builds Markdown files for a reader (Gemini): every text with its English, Czech and Slovak side by side.
export const SPLIT_OVER = 6000;

export function blockOf(id, texts, langs, stale = {}) {
  const parts = langs.map((l) => `<${l}${stale[l]?.has(id.replace(/#[0-9]+$/, "")) ? " stale" : ""}>\n${typeof texts[l] === "string" && texts[l].trim() !== "" ? texts[l].trimEnd() : "(missing)"}\n</${l}>\n`);
  return `### ${id}\n${parts.join("")}`;
}

const headingStarts = (text) => [...String(text).matchAll(/^#{1,6} /gm)].map((m) => m.index);

// A long text is cut at its headings, the same way in every language. When the languages have a different number of headings it stays whole.
export function splitLong(id, texts, over = SPLIT_OVER) {
  const langs = Object.keys(texts);
  const whole = [{ id, texts }];
  if (!langs.some((l) => String(texts[l] ?? "").length > over)) return whole;
  const cuts = Object.fromEntries(langs.map((l) => [l, headingStarts(texts[l] ?? "")]));
  const n = cuts[langs[0]].length;
  if (n === 0 || langs.some((l) => cuts[l].length !== n)) return whole;
  const pieces = langs.map((l) => {
    const t = texts[l];
    const at = [0, ...cuts[l].filter((c) => c > 0), t.length];
    return at.slice(0, -1).map((start, i) => t.slice(start, at[i + 1]));
  });
  const count = Math.min(...pieces.map((p) => p.length));
  return Array.from({ length: count }, (_, i) => ({ id: `${id}#${i + 1}`, texts: Object.fromEntries(langs.map((l, k) => [l, pieces[k][i]])) }));
}

// Keeps the order; a block that is longer than the limit gets a file of its own.
export function packInto(blocks, limit) {
  const files = [];
  let current = [];
  let size = 0;
  for (const block of blocks) {
    if (current.length > 0 && size + block.length > limit) {
      files.push(current);
      current = [];
      size = 0;
    }
    current.push(block);
    size += block.length;
  }
  if (current.length > 0) files.push(current);
  return files;
}

// uis = { en, cs, sk } objects of interface texts.
export function uiUnits(uis) {
  const ids = [...new Set([...Object.keys(uis.en ?? {}), ...Object.values(uis).flatMap((o) => Object.keys(o ?? {}))])];
  return ids.map((id) => ({ id: `ui:${id}`, texts: Object.fromEntries(Object.keys(uis).map((l) => [l, uis[l]?.[id]])) }));
}

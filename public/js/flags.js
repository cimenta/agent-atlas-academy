// Small flags drawn as SVG shapes, one list of [tag, attributes] per language. The viewBox is 22 by 15.
// Windows shows flag emoji as two letters, so the flags are drawn here instead. A language without a flag shows only its code.
const bars = (colors) => colors.map((fill, i) => ["rect", { x: 0, y: i * (15 / colors.length), width: 22, height: 15 / colors.length + 0.05, fill }]);

export const FLAGS = {
  en: [
    ["rect", { width: 22, height: 15, fill: "#012169" }],
    ["path", { d: "M0 0L22 15M22 0L0 15", stroke: "#fff", "stroke-width": 3 }],
    ["path", { d: "M0 0L22 15M22 0L0 15", stroke: "#C8102E", "stroke-width": 1.2 }],
    ["path", { d: "M11 0V15M0 7.5H22", stroke: "#fff", "stroke-width": 5 }],
    ["path", { d: "M11 0V15M0 7.5H22", stroke: "#C8102E", "stroke-width": 3 }],
  ],
  cs: [
    ["rect", { width: 22, height: 7.5, fill: "#fff" }],
    ["rect", { y: 7.5, width: 22, height: 7.5, fill: "#D7141A" }],
    ["path", { d: "M0 0L11 7.5L0 15Z", fill: "#11457E" }],
  ],
  sk: [
    ...bars(["#fff", "#0B4EA2", "#EE1C25"]),
    ["path", { d: "M5 3.5h5v5q0 2.5-2.5 3.5Q5 11 5 8.5Z", fill: "#EE1C25", stroke: "#fff", "stroke-width": 0.7 }],
    ["path", { d: "M7.5 5v5M6 6.3h3M6.4 7.6h2.2", stroke: "#fff", "stroke-width": 0.8 }],
  ],
};

export const hasFlag = (code) => Object.prototype.hasOwnProperty.call(FLAGS, code);

// An <svg> element for the flag of a language, or null when there is none.
export function flagElement(doc, code) {
  if (!hasFlag(code)) return null;
  const ns = "http://www.w3.org/2000/svg";
  const svg = doc.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 22 15");
  svg.setAttribute("class", "flag");
  svg.setAttribute("aria-hidden", "true");
  for (const [tag, attrs] of FLAGS[code]) {
    const shape = doc.createElementNS(ns, tag);
    for (const [name, value] of Object.entries(attrs)) shape.setAttribute(name, String(value));
    svg.append(shape);
  }
  return svg;
}

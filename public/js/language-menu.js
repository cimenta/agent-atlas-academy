// The language menu of the header: a button that shows the language in use and a list of the listed languages.
import { listedLanguages, isKnownLanguage } from "./languages.js";
import { flagElement } from "./flags.js";
import { h } from "./dom.js";

// The complete languages, plus the one in use when it is a draft opened with ?lang=, so the student sees where they are.
export function languageMenuOptions(current) {
  const options = listedLanguages();
  return isKnownLanguage(current) && !options.includes(current) ? [...options, current] : options;
}

// The index the focus moves to for an arrow key in a list of `count` items.
export function moveFocus(index, count, key) {
  if (key === "ArrowDown") return (index + 1) % count;
  if (key === "ArrowUp") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return index;
}

// The languages as plain items of the phone menu (the header button is not there): a small heading, then one link with a flag for each language.
export function buildLanguageLinks(doc, { lang, t, onSelect }) {
  const links = languageMenuOptions(lang).map((code) => {
    const link = h(doc, "a", { href: "#", lang: code, "data-lang": code, "aria-current": code === lang ? "true" : undefined }, ...[flagElement(doc, code), h(doc, "span", {}, t(`lang.${code}`))].filter(Boolean));
    link.addEventListener("click", (event) => {
      event.preventDefault();
      if (code !== lang) onSelect(code);
    });
    return link;
  });
  return h(doc, "div", { class: "menu-lang", role: "group", "aria-label": t("lang.label") }, h(doc, "p", { class: "menu-lang-title" }, t("lang.label")), ...links);
}

export function buildLanguageMenu(doc, { lang, t, onSelect }) {
  const options = languageMenuOptions(lang);
  const root = h(doc, "span", { class: "lang-menu" });
  const label = (code) => t(`lang.${code}`);
  const content = (code) => [flagElement(doc, code), h(doc, "span", { class: "code" }, code.toUpperCase())].filter(Boolean);
  const button = h(doc, "button", { type: "button", class: "cur", lang, "data-ui": "lang-button", "aria-haspopup": "listbox", "aria-expanded": "false", "data-hover-title": t("lang.label"), "data-hover-text": t("lang.tip"), "data-hover-close-on-click": "", "aria-label": `${t("lang.label")}: ${label(lang)}` }, ...content(lang));
  const list = h(doc, "ul", { role: "listbox", "aria-label": t("lang.label") });
  list.hidden = true;
  const items = options.map((code) => {
    const item = h(doc, "button", { type: "button", role: "option", lang: code, "data-lang": code, "aria-current": String(code === lang) }, h(doc, "span", { class: "name" }, ...[flagElement(doc, code), h(doc, "span", {}, label(code))].filter(Boolean)), h(doc, "span", { class: "code" }, code.toUpperCase()));
    item.addEventListener("click", () => {
      close();
      if (code !== lang) onSelect(code);
      else button.focus();
    });
    list.append(h(doc, "li", {}, item));
    return item;
  });
  const open = () => {
    list.hidden = false;
    // The list opens under the button, to the right. Where the button is near the right edge of the window (a wide screen), it opens to the left instead.
    list.classList.remove("end");
    const right = list.getBoundingClientRect?.().right ?? 0;
    if (right > (doc.documentElement?.clientWidth ?? Infinity) - 8) list.classList.add("end");
    button.setAttribute("aria-expanded", "true");
    (items.find((item) => item.dataset.lang === lang) ?? items[0]).focus();
  };
  function close() {
    list.hidden = true;
    button.setAttribute("aria-expanded", "false");
  }
  button.addEventListener("click", () => (list.hidden ? open() : close()));
  button.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      open();
    }
  });
  list.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      button.focus();
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      items[moveFocus(items.indexOf(doc.activeElement), items.length, event.key)].focus();
    }
  });
  // A click outside closes the list; the listener removes itself once the menu has been replaced by a redraw.
  const outside = (event) => {
    if (!root.isConnected) doc.removeEventListener("click", outside);
    else if (!root.contains(event.target)) close();
  };
  doc.addEventListener("click", outside);
  root.append(button, list);
  return root;
}

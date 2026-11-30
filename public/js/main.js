import { h } from "./dom.js";
import { parseRoute } from "./router.js";
import { loadVersion } from "./version.js";
import { createVault } from "./storage/key-vault.js";
import { markUnlockAlert } from "./unlock-alert.js";
import { createKeyHandler } from "./shortcuts.js";
import { createShortcutsPopup } from "./shortcuts-popup.js";
import { createSettingsStore } from "./storage/settings.js";
import { createSkillsStore } from "./storage/skills-store.js";
import { defaultEntries } from "./skill-library.js";
import { setDefaultSkills } from "./create/editor-model.js";
import { migrateGeminiKey } from "./storage/gemini-slots.js";
import { createIndexedDbBackend, createMemoryBackend, createRunStore } from "./storage/runs-store.js";
import { renderSettings } from "./settings-page.js";
import { createBackupService, createFolderStore } from "./data-backup.js";
import { createVerdictStore } from "./compare-verdict.js";
import { renderPlay } from "./play-pages.js";
import { renderLab } from "./harness-lab.js";
import { buildLanguageLinks, buildLanguageMenu } from "./language-menu.js";
import {
  createLanguageStore,
  createTranslator,
  loadDictionary,
  resolveLocale,
} from "./i18n.js";
import {
  renderArticle,
  renderLanding,
  renderLearn,
  renderLegalPage,
  renderNotFound,
  renderAbout,
  setTitle,
} from "./pages.js";
import { renderHelp } from "./help-page.js";
import { installHover } from "./hover.js";
import { installLockGuard } from "./simple-lock.js";
import { playbackPolicy, setPlaybackPolicy } from "./replay/player.js";

const doc = document;
// The hover cards follow the switches of Settings, General, Help (the master one and one for each kind; a plain title with the full text of a cut-short name stays on).
installHover({
  doc,
  isAllowed: (type) => {
    const { hoverHints, hoverTypes } = settings.get();
    return hoverHints && (type === "long" || hoverTypes[type] !== false);
  },
});
const fetchFn = (url) => fetch(url);

function safeStorage() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
  };
}

const storage = safeStorage() ?? memoryStorage();
const store = createLanguageStore(safeStorage());
const vault = createVault({ storage });
const settings = createSettingsStore(storage);
migrateGeminiKey({ storage, settings });
// Replays wait between events the way Settings, General, Player says (read each time a player needs it).
setPlaybackPolicy(() => playbackPolicy(settings.get().playback));
const skills = createSkillsStore(storage);
// A new agent starts with the default skills its student set for its type (Settings, Skills).
setDefaultSkills((agent) => defaultEntries(skills.library(), skills.defaults(), agent));
// The ? help buttons are hidden by a rule in the style sheet when this says off.
document.documentElement.setAttribute("data-help", settings.get().helpButtons ? "on" : "off");
const runStore = createRunStore(typeof indexedDB === "undefined" ? createMemoryBackend() : createIndexedDbBackend());
// The backup of the Data screen watches the data while the app is open (it does nothing in the default mode off, except counting changes).
const backup = createBackupService({ storage, runStore, settings, skills, vault, vaultOf: (id) => (vault.forProvider ? vault.forProvider(id) : vault), verdictStore: createVerdictStore(storage), getVersion: () => version, folderStore: createFolderStore() });
backup.start();
const menu = doc.getElementById("menu");
const menuToggle = doc.getElementById("menu-toggle");
const switcher = doc.getElementById("language-switcher");
const viewSwitcher = doc.getElementById("view-switcher");
const main = doc.getElementById("main");
const footer = doc.getElementById("footer");
const versionLabel = doc.getElementById("version");
const tagline = doc.getElementById("tagline");
// One of the two headlines, chosen by chance once per page load (so a change of language keeps the same one).
const taglineKey = Math.random() < 0.5 ? "site.tagline" : "site.tagline.2";

// Opening the site with ?ui in the address shows the data-ui name of every labelled element.
if (new URLSearchParams(globalThis.location?.search ?? "").has("ui")) doc.body.setAttribute("data-show-ui", "");

// A part that only the Full view offers is greyed in the Simple view; this guard stops clicks and Enter or Space on it.
installLockGuard(doc);

let lang = resolveLocale({
  requested: new URLSearchParams(globalThis.location?.search ?? "").get("lang"),
  stored: store.get(),
  browserLanguages: navigator.languages && navigator.languages.length ? [...navigator.languages] : [navigator.language],
});
let englishDict = {};
let translator = createTranslator({}, {});
let version = "unknown";
let token = 0;
let cleanups = [];

const t = (key, params) => translator.t(key, params);

const MENU = [
  { route: "play", href: "#/play", key: "menu.play" },
  { route: "learn", href: "#/learn", key: "menu.learn" },
  { route: "help", href: "#/help", key: "menu.help" },
  { route: "about", href: "#/about", key: "menu.about" },
  { route: "settings", href: "#/settings", key: "menu.settings", icon: "⚙" },
];

function menuRouteFor(route) {
  if (route.name === "article" || route.name === "lab") return "learn";
  return route.name;
}

function renderChrome(route) {
  const active = menuRouteFor(route);
  doc.body.setAttribute("data-view", settings.get().viewMode === "full" ? "full" : "simple");
  menu.setAttribute("aria-label", t("menu.label"));
  menu.replaceChildren(
    ...MENU.map((item) =>
      h(
        doc,
        "a",
        {
          href: item.href,
          class: item.icon ? "menu-icon" : undefined,
          "aria-label": item.icon ? t(item.key) : undefined,
          // Every menu item says what is behind it; the card goes away with the click.
          "data-ui": `menu-${item.route}`,
          "data-hover-title": t(item.key),
          "data-hover-text": t(`${item.key}Tip`),
          "data-hover-close-on-click": "",
          "aria-current": item.route === active ? "page" : undefined,
        },
        item.icon ?? t(item.key),
      ),
    ),
  );
  // On a phone the header has no language button; the languages are items of this menu (hidden by the styles on a wide screen).
  menu.append(buildLanguageLinks(doc, { lang, t, onSelect: switchLanguage }));
  markUnlockAlert(doc, vault, t);
  menuToggle.textContent = "\u2630";
  menuToggle.setAttribute("aria-label", t("menu.toggle"));

  // A menu: the button shows the language in use and its flag, the list holds every listed language.
  switcher.replaceChildren(buildLanguageMenu(doc, { lang, t, onSelect: switchLanguage }));

  // Simple or full view of the screens; the choice is kept in the settings and the page is drawn again.
  viewSwitcher.setAttribute("aria-label", t("view.label"));
  viewSwitcher.replaceChildren(
    ...["simple", "full"].map((mode) => {
      const button = h(doc, "button", { type: "button", "data-view": mode, "aria-pressed": String(settings.get().viewMode === mode), "data-ui": `view-${mode}`, "data-hover-title": t(`view.${mode}`), "data-hover-text": t(`view.${mode}Hint`), "data-hover-close-on-click": "" }, t(`view.${mode}`));
      button.addEventListener("click", () => switchView(mode));
      return button;
    }),
  );

  const links = h(
    doc,
    "ul",
    {},
    ...[
      ["privacy", "footer.privacy"],
      ["terms", "footer.terms"],
      ["imprint", "footer.imprint"],
    ].map(([name, key]) => h(doc, "li", {}, h(doc, "a", { href: `#/page/${name}` }, t(key)))),
  );
  footer.replaceChildren(
    links,
    h(doc, "p", {}, t("footer.license")),
  );
  versionLabel.textContent = version !== "unknown" ? `v${version}` : "";
  tagline.textContent = t(taglineKey);
  doc.querySelector(".skip-link").textContent = t("a11y.skip");
  doc.documentElement.lang = lang;
}

async function renderRoute(isNavigation) {
  for (const cleanup of cleanups) cleanup();
  cleanups = [];
  token += 1;
  const mine = token;
  const route = parseRoute(location.hash);
  renderChrome(route);
  const playSlot = doc.getElementById("play-tabs");
  if (playSlot) {
    playSlot.replaceChildren();
    playSlot.hidden = true;
  }
  menu.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  const ctx = {
    doc,
    main,
    t,
    lang,
    version,
    fetchFn,
    vault,
    settings,
    skills,
    runStore,
    backup,
    tab: route.params?.tab,
    section: route.params?.section,
    slot: route.params?.slot,
    autoStart: !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) && settings.get().playback.mode !== "manual",
    isStale: () => mine !== token,
    onLeave: (fn) => cleanups.push(fn),
    setLanguage: switchLanguage,
    setViewMode: switchView,
  };
  try {
    switch (route.name) {
      case "home":
        await renderLanding(ctx);
        break;
      case "play":
        await renderPlay(ctx, route.params);
        break;
      case "settings":
        renderSettings(ctx);
        break;
      case "learn":
        await renderLearn(ctx);
        break;
      case "lab":
        await renderLab(ctx, route.params);
        break;
      case "article":
        await renderArticle(ctx, route.params.slug);
        break;
      case "help":
        renderHelp(ctx, route.params.topic);
        break;
      case "about":
        await renderAbout(ctx);
        break;
      case "page":
        await renderLegalPage(ctx, route.params.name);
        break;
      default:
        renderNotFound(ctx);
    }
  } catch {
    if (mine === token) {
      setTitle(ctx, t("error.notFound"));
      main.replaceChildren(h(doc, "p", { class: "notice", role: "alert" }, t("error.loadFailed")));
    }
  }
  if (isNavigation && mine === token) {
    window.scrollTo(0, 0);
    main.focus();
  }
}

async function switchView(mode) {
  if (settings.get().viewMode === mode) return;
  settings.setViewMode(mode);
  await renderRoute(false);
}

async function switchLanguage(code) {
  lang = code;
  store.set(code);
  // A ?lang= in the address would win over the choice on the next load, so a choice made in the menu replaces it.
  const params = new URLSearchParams(globalThis.location?.search ?? "");
  if (params.has("lang")) {
    params.delete("lang");
    const query = params.toString();
    globalThis.history?.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
  }
  translator = createTranslator(code === "en" ? englishDict : await loadDictionary(code, fetchFn), englishDict);
  await renderRoute(false);
}

// The site name always leads to the home page. When the
// address is already that page, the link does not change the address, so draw the page again.
doc.querySelector(".brand")?.addEventListener("click", (event) => {
  if (location.hash === "" || location.hash === "#" || location.hash === "#/") {
    event.preventDefault();
    renderRoute(true);
  }
});

menuToggle.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
window.addEventListener("hashchange", () => renderRoute(true));

// Keyboard shortcuts (they can be turned off in Settings).
const shortcutsPopup = createShortcutsPopup({ doc, t, getGoKeys: () => settings.get().goKeys });
const handleKey = createKeyHandler({
  isEnabled: () => settings.get().shortcuts,
  goKeys: () => settings.get().goKeys,
  showHelp: () => shortcutsPopup.toggle(),
  go: (target) => {
    // GitHub pages open in a new tab; the pages of the site change the hash.
    if (/^https:/.test(target)) window.open(target, "_blank", "noopener,noreferrer");
    else location.hash = target;
  },
  focusSearch: () => {
    const field = doc.querySelector('[data-ui="library-search"]');
    if (!field) return false;
    field.focus();
    return true;
  },
  confirmStop: () => window.confirm(t("shortcuts.stopConfirm")),
  hasPopup: () => Boolean(doc.querySelector(".center-tip")),
});
doc.addEventListener("keydown", (event) => {
  // While the popup is open only the question mark (which closes it) and Escape do anything.
  if (shortcutsPopup.isOpen() && event.key !== "?") return;
  if (handleKey(event)) event.preventDefault();
});

englishDict = await loadDictionary("en", fetchFn);
translator = createTranslator(lang === "en" ? englishDict : await loadDictionary(lang, fetchFn), englishDict);
version = await loadVersion(fetchFn);
await renderRoute(false);

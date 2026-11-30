// One hover card for the whole app. An element describes itself with data-hover-title / -text / -badge / -hint / -rows (JSON list of [name, value]),
// and a plain title="..." attribute is adopted the first time the pointer or the keyboard reaches it, so every tooltip looks the same.
import { createHoverCard } from "./replay/hover-card.js";

const LEAVE_MS = 300;

// "Share: sends the run to the library" becomes a title and a text; a short text with no colon is only a title, a long one only a text.
export function splitTitle(text) {
  const value = String(text ?? "").trim();
  const at = value.indexOf(": ");
  if (at > 0 && at <= 40) return { title: value.slice(0, at), text: value.slice(at + 2) };
  return value.length <= 40 ? { title: value } : { text: value };
}

// Moves a native title into the hover attributes (the card replaces the browser tooltip). The element keeps its name for screen readers.
export function adoptTitle(el) {
  const native = el.getAttribute?.("title");
  if (native === null || native === undefined || native.trim() === "") return;
  if (el.getAttribute("data-hover-title") === null && el.getAttribute("data-hover-text") === null) {
    const { title, text } = splitTitle(native);
    if (title) el.setAttribute("data-hover-title", title);
    if (text) el.setAttribute("data-hover-text", text);
  }
  if (el.getAttribute("aria-label") === null && (el.textContent ?? "").trim() === "") el.setAttribute("aria-label", native.trim());
  el.removeAttribute("title");
}

// The kind of card an element has, so Settings can turn the kinds off one by one: menu (header), player (the player controls), library (tags and chips of the
// Library), actions (buttons and links), fields (form fields), data (cards about the run), long (a plain title that gives the full text of something cut short).
// An element (or a parent) can say it itself with data-hover-type.
export function hoverTypeOf(el) {
  const closest = (selector) => el?.closest?.(selector) ?? null;
  const explicit = closest("[data-hover-type]")?.getAttribute("data-hover-type");
  if (explicit) return explicit;
  if (closest('[data-ui="site-header"]')) return "menu";
  if (closest('[data-ui="player-controls"]')) return "player";
  if (closest(".tag-word, .tag-key, [data-ui=\"stats-study-head\"], [data-ui=\"library-pane\"] .chip, [data-ui=\"library-pane\"] [data-hover-title]")) return "library";
  if (closest("button, a[href], [role=\"button\"], summary")) return "actions";
  if (closest("input, select, textarea, label, .field")) return "fields";
  const own = el?.getAttribute?.bind(el);
  if (own && own("title") && own("data-hover-title") === null && own("data-hover-text") === null) return "long";
  return "data";
}

// What the card shows for an element: { title?, badge?, text?, hint?, rows? }, or null when the element has nothing to say.
export function hoverInfoOf(el) {
  const get = (name) => {
    const value = el.getAttribute?.(name);
    return typeof value === "string" && value !== "" ? value : undefined;
  };
  const info = { title: get("data-hover-title"), badge: get("data-hover-badge"), text: get("data-hover-text"), hint: get("data-hover-hint") };
  const rows = get("data-hover-rows");
  if (rows) {
    try {
      const parsed = JSON.parse(rows);
      if (Array.isArray(parsed)) info.rows = parsed.filter((r) => Array.isArray(r) && r.length === 2).map(([k, v]) => [String(k), String(v)]);
    } catch {
      // a broken list is ignored: the card still shows the rest
    }
  }
  return info.title || info.text ? info : null;
}

// Wires the card to the whole document: pointer, keyboard focus, Escape, scrolling and clicks close it.
// The app does not pass a clock (only the tests do): without this default the 300 ms grace of a card with a link threw an error and the card never closed.
const realClock = { setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms), clearTimeout: (id) => globalThis.clearTimeout(id) };

export function installHover({ doc, clock = realClock, delayMs, isAllowed = () => true }) {
  const card = createHoverCard({ doc, clock, delayMs });
  let active = null;
  let leaveTimer = null; // a card with a link closes a moment after the pointer left, so the pointer can travel from the element to the link
  let muted = null; // data-ui of an element whose card a click closed: it stays shut until the pointer has been elsewhere (the button may be drawn again under the pointer)
  const keyOf = (el) => el?.getAttribute?.("data-ui") ?? null;
  const find = (target) => target?.closest?.("[data-hover-title], [data-hover-text], [title]") ?? null;
  // An element whose action is still running (aria-busy, or a button the click itself disabled) shows no card until the action is over.
  const isBusy = (el) => !!el?.closest?.('[aria-busy="true"]') || (el === clicked && el?.disabled === true);
  let clickAt = null; // where the pointer was when a click closed a card
  const movedFromClick = (e) => {
    if (!clickAt) return true;
    if (Math.abs((e.clientX ?? 0) - clickAt.x) + Math.abs((e.clientY ?? 0) - clickAt.y) < 4) return false;
    clickAt = null;
    return true;
  };
  let clicked = null; // the element whose click closed its card
  // A ? that is not clickable itself names the page for its card in data-hover-href: only the link in the card opens it.
  const isAction = (el) => !!el?.matches?.('button, a[href], [role="button"], summary') || !!el?.getAttribute?.("data-hover-href");
  const goTo = (href) => {
    const win = doc.defaultView;
    if (href.startsWith("#") && win?.location) win.location.hash = href.slice(1);
    else if (win?.location) win.location.href = href;
  };
  const cancelLeave = () => {
    if (leaveTimer !== null) clock.clearTimeout(leaveTimer);
    leaveTimer = null;
  };
  const closeSoon = () => {
    if (card.sticky() && leaveTimer !== null) return; // the grace that is already running is not extended by every mouseover on the way out
    cancelLeave();
    if (card.sticky()) leaveTimer = clock.setTimeout(() => { leaveTimer = null; close(); }, LEAVE_MS);
    else close();
  };
  const close = () => {
    cancelLeave();
    active = null;
    card.hide();
  };
  const open = (el) => {
    if (el === active) return;
    if (muted && keyOf(el) === muted) return;
    if (el !== clicked) clicked = null;
    if (isBusy(el)) return;
    const type = hoverTypeOf(el);
    adoptTitle(el);
    if (!hoverInfoOf(el) || !isAllowed(type)) return;
    active = el;
    cancelLeave();
    // A hint on a link or a button becomes a link in the card, so the card can be clicked as well as the element.
    card.show(() => {
      const info = hoverInfoOf(el);
      if (!(info && info.hint && isAction(el))) return info;
      const target = el.getAttribute("data-hover-href");
      return { ...info, href: target ?? el.getAttribute("href") ?? undefined, onActivate: () => { close(); if (target) goTo(target); else el.click(); } };
    }, el);
  };
  const onOver = (e) => {
    if (card.contains(e.target)) {
      cancelLeave();
      return;
    }
    const el = find(e.target);
    if (el && el === active) {
      cancelLeave();
      return;
    }
    // The pointer is somewhere other than the active element and its card: the card goes (after the grace, when it has a link). A card that
    // opens for the new element takes over; an element with nothing to show (or a kind of card that is off) does not keep the old one.
    if (active) closeSoon();
    if (!el) return;
    // Firefox sends a mouseover after a click when the page was drawn again under the standing pointer: that is not a new visit.
    if (!movedFromClick(e)) return;
    open(el);
  };
  // The card of a clicked template button stays shut until the pointer really moves away from it. A mouseover that the browser sends after the page was
  // drawn again (with no movement) does not count, so only a pointer move clears the mute.
  doc.addEventListener("pointermove", (e) => {
    if (muted && keyOf(e.target?.closest?.(`[data-ui="${muted}"]`)) !== muted) muted = null;
    // After a click closed the card, the next pointer move over the element shows it again (unless its action is still running).
    // Firefox sends a pointer move after a click with the pointer standing still, so only a real move (a few pixels) counts.
    if (!active && !card.contains(e.target) && movedFromClick(e)) {
      const el = find(e.target);
      if (el) open(el);
    }
    // A safety net for browsers that miss a mouseout: a pointer that is neither on the element nor on its card starts the close.
    if (active && !active.contains?.(e.target) && !card.contains(e.target)) closeSoon();
  });
  doc.addEventListener("mouseover", onOver);
  doc.addEventListener("mouseout", (e) => {
    if (active && !active.contains?.(e.relatedTarget) && !card.contains(e.relatedTarget)) closeSoon();
  });
  doc.addEventListener("focusin", (e) => {
    const el = find(e.target);
    if (el) open(el);
  });
  // Pressing the link in the card moves the focus there (Firefox as well): that is not a reason to take the card away before the click.
  doc.addEventListener("focusout", (e) => {
    if (card.contains(e.relatedTarget) || card.contains(e.target)) return;
    close();
  });
  doc.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  // A press on the element the card describes keeps the card (it is re-read after the click, because the button may have changed, e.g. Play to Pause);
  // a press anywhere else closes it. A card of an element that the click took away from the page closes.
  doc.addEventListener("pointerdown", (e) => {
    if (card.contains(e.target) || (active && active.contains?.(e.target))) return;
    close();
  });
  // An element with data-hover-close-on-click (the template buttons) takes its card away with the click. This runs before the click handler of the
  // button itself (capture), because that handler may draw the button again and the card would be lost track of.
  doc.addEventListener(
    "click",
    (e) => {
      const el = e.target?.closest?.("[data-hover-close-on-click]");
      if (el) {
        muted = keyOf(el);
        close();
      }
    },
    true,
  );
  // A click on the element takes its card away. The card comes back on the next pointer move, unless the action started by the click is still
  // running (aria-busy on the element, or the button disabled by the click); then it waits until the action is over.
  doc.addEventListener("click", (e) => {
    const el = active;
    if (!el || card.contains(e.target)) return;
    clicked = el;
    clickAt = typeof e.clientX === "number" ? { x: e.clientX, y: e.clientY } : null;
    close();
  });
  doc.addEventListener("scroll", close, true);
  return { card, close };
}

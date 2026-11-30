// The settings page: API key handling, the harness (limits and fixed rules) and local data.
import { intlLocale } from "./languages.js";
import { HOVER_TYPES, PLAYBACK_CHOICES } from "./storage/settings.js";
import { playbackPolicy } from "./replay/player.js";
import { languageMenuOptions } from "./language-menu.js";
import { tPlural } from "./plural.js";
import { renderSkillsSettings } from "./skills-settings.js";
import { h } from "./dom.js";
import { helpIcon } from "./help-popup.js";
import { SLOW_PROVIDER_TIMEOUT_FACTOR, LIMIT_MAX, LIMIT_DEFAULTS, OUTPUT_TOKENS, TIMEOUT_SEC, RETRIES, RETRY_DELAY_SEC, COST_CAP_USD, REPEAT_STOP, HANDOFF_CHARS, PROFILES, matchProfile, PROVIDER_IDS, providerCatalog, FALLBACK_MODES, FALLBACK_DEFAULT } from "./engine/catalog.js";
import { COLOR_CHOICES, paintModelTag } from "./provider-colors.js";
import { SLOT_IDS, isSlot, slotProvider, slotIsFree, slotLabelKey, slotFreeLimits } from "./key-slots.js";
import { limitsBox, modelsBox } from "./settings-limits-box.js";
import { PROVIDERS, freeSlotOf } from "./engine/providers.js";
import { checkModels, describeCheck, checkAllModels } from "./model-check-client.js";
import { quotaStore, quotaLevelOf, quotaClock, quotaTime as quotaTitleTime } from "./quota-client.js";
import { sharedFreeCheck, OVERRIDE_SLOT } from "./engine/free-check.js";
import { markUnlockAlert, needsUnlock } from "./unlock-alert.js";
import { keyState, overallKeyState } from "./key-state.js";
import { DEFAULT_GO_KEYS } from "./shortcuts.js";
import { buildShortcutList } from "./shortcut-list.js";
import { fixedRules } from "./engine/harness.js";
import { VaultError } from "./storage/key-vault.js";
import { renderDataSettings } from "./data-settings.js";
import { createVerdictStore } from "./compare-verdict.js";
import { isSimple, lockAttrs } from "./simple-lock.js";
import { settingsTabLocked, harnessSubLocked, openSettingsTab } from "./simple-parts.js";

export function renderSettings(ctx) {
  const { doc, t, vault, settings, runStore } = ctx;
  // The Simple view keeps Keys and the limits of the Harness open; every other part is greyed with a hover text.
  const simple = isSimple(settings);
  ctx.doc.title = `${t("settings.title")} · ${t("site.name")}`;

  const field = (id, label, input) => h(doc, "div", { class: "field" }, h(doc, "label", { for: id }, label), input);
  const message = h(doc, "p", { class: "notice", role: "status", "aria-live": "polite", hidden: true });
  const say = (text, isError = false) => {
    message.textContent = text;
    message.hidden = text === "";
    message.setAttribute("role", isError ? "alert" : "status");
  };
  const errorText = (error) => t(`settings.error.${error instanceof VaultError ? error.code : "storage"}`);

  // One key panel per provider: where the key is now, and the form that saves a new one.
  const vaultOf = (id) => (vault.forProvider ? vault.forProvider(id) : vault);
  const keyPanels = {};
  // The color of a provider: its model tags in replays use it (a stronger model gets a darker shade).
  const colorPainters = {};
  const colorRow = (provider) => {
    const input = h(doc, "input", { type: "color", class: "color-input", "aria-label": t("settings.colorLabel"), "data-ui": `provider-color-${provider}` });
    const swatches = COLOR_CHOICES.map((color) => {
      const b = h(doc, "button", { type: "button", class: "swatch", "aria-label": color, "data-color": color });
      b.style.background = color;
      b.addEventListener("click", () => choose(color));
      return b;
    });
    const sample = h(doc, "span", { class: "color-sample-tags", "data-ui": `provider-color-sample-${provider}` });
    const choose = (color) => {
      settings.setProviderColor(provider, color);
      // Gemini has two key panels; both rows show the same color.
      for (const repaint of colorPainters[provider]) repaint();
    };
    const paint = () => {
      const color = settings.get().providerColors[provider];
      input.value = color;
      swatches.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-color") === color)));
      const ids = PROVIDERS[provider].models.map((m) => m.id);
      sample.replaceChildren(...ids.map((modelId) => {
        const tag = h(doc, "span", { class: "badge agent-model" }, modelId);
        paintModelTag(tag, modelId, settings.get().providerColors);
        return tag;
      }));
    };
    input.addEventListener("input", () => choose(input.value));
    (colorPainters[provider] ??= []).push(paint);
    paint();
    return h(doc, "div", { class: "color-row", "data-ui": `provider-color-row-${provider}` }, h(doc, "span", { class: "hint" }, t("settings.colorLabel")), ...swatches, input, h(doc, "div", { class: "color-sample" }, sample), h(doc, "p", { class: "hint" }, t("settings.colorHint")));
  };
  // The result of Check models for one key: a box with a row for each model of the app that the key may use. Shown only, never stored.
  const renderCheck = (shown) => {
    if (shown.state === "error") return [h(doc, "p", { class: "notice check-error", role: "alert" }, t(`settings.checkError.${shown.error}`))];
    const box = h(doc, "div", { class: "check-box" }, h(doc, "h3", {}, t("settings.checkTitle", { n: shown.total })));
    for (const row of shown.rows) {
      box.append(h(doc, "div", { class: `check-row${row.available ? "" : " check-gone-row"}` }, h(doc, "span", { class: "check-tier" }, (row.tiers ?? [row.tier]).map((k) => t(`settings.tier.${k}`)).join(" / ")), h(doc, "code", {}, row.id), h(doc, "span", { class: row.available ? "check-ok" : "check-gone" }, t(row.available ? "settings.checkAvailable" : "settings.checkMissing"))));
    }
    if (shown.state === "missing") box.append(h(doc, "p", { class: "notice check-warn", role: "status" }, t("settings.checkWarnMissing")));
    box.append(h(doc, "p", { class: "hint" }, tPlural(t, "settings.checkOthers", shown.others, ctx.lang)));
    return [box];
  };
  // Tabs inside the panel of a free key. pages: [[name, label key, [nodes]]]. The chosen tab is kept while the page is open.
  const chosenTab = {};
  const slotTabs = (id, pages) => {
    const bar = h(doc, "div", { class: "ptabs", role: "tablist", "data-ui": `slot-tabs-${id}` });
    const bodies = [];
    const buttons = pages.map(([name, label, nodes]) => {
      const body = h(doc, "div", { class: "ptab-body", role: "tabpanel", "data-ui": `slot-tab-${name}-${id}` }, ...nodes);
      bodies.push([name, body]);
      return h(doc, "button", { type: "button", class: "ptab", role: "tab", "data-name": name, "data-ui": `slot-tabbtn-${name}-${id}` }, t(label));
    });
    const show = (name) => {
      chosenTab[id] = name;
      for (const b of buttons) { const on = b.dataset.name === name; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; }
      for (const [n, body] of bodies) body.hidden = n !== name;
    };
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => show(b.dataset.name));
      b.addEventListener("keydown", (event) => {
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (step === 0) return;
        const next = buttons[(i + step + buttons.length) % buttons.length];
        show(next.dataset.name);
        next.focus();
        event.preventDefault();
      });
    });
    bar.append(...buttons);
    show(chosenTab[id] ?? "key");
    return [bar, ...bodies.map(([, body]) => body)];
  };
  const buildKeyPanel = (id) => {
    const v = vaultOf(id);
    const spec = PROVIDERS[slotProvider(id)];
    let replacing = false; // a key is saved and the visitor chose to replace it
    const sfx = id === SLOT_IDS[0] ? "" : `-${id}`;
    const status = h(doc, "p", { class: "key-status" });
    // Cloudflare has two boxes, the account ID and the token. They are joined into ACCOUNT_ID:TOKEN, the one field the app keeps.
    const twoBoxes = spec.id === "cloudflare";
    const keyInput = h(doc, "input", { id: `set-key${sfx}`, type: "password", autocomplete: "off", spellcheck: "false", ...(twoBoxes ? { placeholder: t("settings.cloudflareTokenPlaceholder") } : spec.keyPlaceholder ? { placeholder: spec.keyPlaceholder } : {}) });
    const accountInput = twoBoxes ? h(doc, "input", { id: `set-account${sfx}`, type: "text", autocomplete: "off", spellcheck: "false", placeholder: t("settings.cloudflareAccountPlaceholder") }) : null;
    const rememberBox = h(doc, "input", { id: `set-remember${sfx}`, type: "checkbox" });
    const passInput = h(doc, "input", { id: `set-pass${sfx}`, type: "password", autocomplete: "new-password" });
    const passBlock = h(doc, "div", { class: "pass-block", hidden: true }, field(`set-pass${sfx}`, t("settings.passphraseLabel"), passInput), h(doc, "p", { class: "notice" }, t("settings.passphraseWarning")));
    const saveButton = h(doc, "button", { type: "button", class: "primary" }, t("settings.keySave"));
    rememberBox.addEventListener("change", () => {
      passBlock.hidden = !rememberBox.checked;
      saveButton.textContent = t(rememberBox.checked ? "settings.keySaveDevice" : "settings.keySave");
    });
    // Enter in the key or the passphrase box saves the key.
    for (const input of [keyInput, passInput, ...(accountInput ? [accountInput] : [])]) {
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") saveButton.click();
      });
    }
    saveButton.addEventListener("click", async () => {
      // The token box may hold a whole ACCOUNT_ID:TOKEN that was pasted there: that is accepted as it is.
      const pasted = accountInput && accountInput.value.trim() === "" && spec.keyPattern?.test(keyInput.value.trim());
      const key = accountInput && !pasted ? (accountInput.value.trim() === "" && keyInput.value.trim() === "" ? "" : `${accountInput.value.trim()}:${keyInput.value.trim()}`) : keyInput.value.trim();
      if (key === "") return say(t("settings.error.emptyKey"), true);
      // A provider whose key has a fixed shape (Cloudflare: ACCOUNT_ID:TOKEN) names the shape when it is wrong.
      if (spec.keyPattern && !spec.keyPattern.test(key)) return say(t(spec.text.keyFormat), true);
      try {
        if (rememberBox.checked) await v.remember(key, passInput.value);
        else v.setSessionKey(key);
        keyInput.value = "";
        if (accountInput) accountInput.value = "";
        passInput.value = "";
        say(t(rememberBox.checked ? "settings.keyRemembered" : "settings.keySaved"));
      } catch (error) {
        v.setSessionKey(key);
        say(errorText(error), true);
      }
      replacing = false;
      // A check result belongs to the key it was made with.
      checkResult.replaceChildren();
      refreshStatus();
    });
    const entry = [...(accountInput ? [field(`set-account${sfx}`, t("settings.cloudflareAccountLabel"), accountInput)] : []), field(`set-key${sfx}`, t(spec.text.keyLabel), keyInput)];
    // A free key has its own Info tab: the links and the warning are there, a paid key keeps them in the form.
    const infoNodes = [];
    const aside = slotIsFree(id) ? infoNodes : entry;
    if (spec.keyUrl) {
      aside.push(h(doc, "p", { class: "provider-links" }, h(doc, "a", { href: spec.keyUrl, target: "_blank", rel: "noopener noreferrer", "data-ui": `${spec.id}-key-link` }, t(spec.text.keyLink)), " · ", h(doc, "a", { href: spec.pricingUrl, target: "_blank", rel: "noopener noreferrer", "data-ui": `${spec.id}-pricing-link` }, t(spec.text.pricingLink))));
    }
    if (slotIsFree(id)) infoNodes.push(h(doc, "p", { class: "notice", "data-ui": "free-tier-warning" }, t(spec.text.freeWarning ?? "settings.freeTierWarning")));
    entry.push(h(doc, "div", { class: "field checkbox" }, rememberBox, h(doc, "label", { for: `set-remember${sfx}` }, t("settings.rememberLabel"))), passBlock, saveButton);
    // With a key saved the form is hidden, so it cannot be overwritten by accident; Replace key opens it.
    const cancelReplace = h(doc, "button", { type: "button", "data-ui": `replace-cancel-${id}` }, t("settings.replaceCancel"));
    const replaceNote = h(doc, "div", { class: "replace-note", "data-ui": `replace-note-${id}` }, h(doc, "span", {}, t("settings.replaceNote")), cancelReplace);
    const form = h(doc, "div", { class: "key-form" }, replaceNote, ...entry);
    const replaceButton = h(doc, "button", { type: "button", "data-ui": `replace-key-${id}` }, t("settings.replaceKey"));
    replaceButton.addEventListener("click", () => {
      replacing = true;
      refreshStatus();
    });
    cancelReplace.addEventListener("click", () => {
      replacing = false;
      refreshStatus();
    });
    // Check models: asks the provider which models it offers to this key. Needs a key that is loaded; one check at a time.
    let checking = false;
    // The free slot of OpenRouter needs no key: the list of its free models is public.
    const keyless = id === OVERRIDE_SLOT;
    const checkButton = h(doc, "button", { type: "button", "data-ui": `check-models-${id}` }, t("settings.checkModels"));
    const checkResult = h(doc, "div", { class: "check-result", "data-ui": `check-result-${id}`, "aria-live": "polite" });
    checkButton.addEventListener("click", async () => {
      const key = v.getSessionKey();
      if ((key === null && !keyless) || checking) return;
      checking = true;
      refresh();
      checkResult.replaceChildren(h(doc, "p", { class: "hint" }, t("settings.checkRunning")));
      let result;
      if (keyless) {
        // The same check Create uses: asking again here also refreshes what Create shows.
        const asked = await (ctx.freeCheck ?? sharedFreeCheck).run({ force: true });
        result = asked.ok ? { ok: true, total: asked.data.total, ids: asked.data.ids, catalogFound: asked.data.catalogFound, freeIds: asked.data.freeIds } : { ok: false, error: asked.error };
      } else result = await checkModels({ provider: slotProvider(id), key });
      checking = false;
      checkResult.replaceChildren(...renderCheck(describeCheck(id, result, ctx.settings.get().modelOverrides?.[id])));
      refresh();
    });
    // A provider with free limits explains them next to the key, and which models it is used with.
    const limits = slotFreeLimits(id);
    const limitBoxes = [];
    const locale = intlLocale(ctx.lang);
    if (limits) limitBoxes.push(limitsBox({ doc, t, limits, num: (n) => n.toLocaleString(locale), providerName: spec.label, dataKey: spec.text.limitsData }));
    else if (spec.freeLimits) limitBoxes.push(h(doc, "p", { class: "hint", "data-ui": "free-limits-paid" }, t(spec.text.paidNote ?? "settings.freeLimitsPaid")));
    // The models of this slot; a model the student chose for a gone free model is shown with a way back.
    const modelsHost = h(doc, "div", { class: "models-host" });
    const drawModels = () => modelsHost.replaceChildren(modelsBox({ doc, t, provider: spec, slot: id, locale, lang: ctx.lang, overrides: ctx.settings.get().modelOverrides?.[id] ?? {}, onReset: (key) => { ctx.settings.setModelOverride(id, key, null); drawModels(); } }));
    if (spec.freeLimits) drawModels();
    if (spec.freeLimits && !slotIsFree(id)) limitBoxes.push(modelsHost);
    // OpenRouter: the free requests left today, the time of the last update and a button to ask again. Asked when the key is loaded and nothing is known yet.
    const quotaHost = h(doc, "div", { class: "quota-box", "data-ui": `quota-box-${id}`, "aria-live": "polite", hidden: true });
    const drawQuota = () => {
      const available = v.getSessionKey() !== null;
      // Groq cannot be asked: its box shows what the last call to it said, with the time, and has no Update button.
      if (slotProvider(id) === "cloudflare") {
        quotaHost.hidden = false;
        const seen = quotaStore.get("cloudflare")?.result?.ok ? quotaStore.get("cloudflare") : null;
        const parts = [h(doc, "h3", {}, t("quota.neuronsHeading"))];
        if (seen) {
          const r = seen.result;
          const num = (n) => n.toLocaleString(locale);
          parts.push(h(doc, "div", { class: `quota-bar ${quotaLevelOf(r)}`, role: "img", "aria-label": t("quota.neuronsOf", { used: num(Math.round(r.used)), limit: num(r.limit) }) }, h(doc, "i", { style: `width:${Math.min(100, (r.used / r.limit) * 100).toFixed(1)}%` })), h(doc, "p", { class: "quota-line", "data-ui": `quota-text-${id}` }, t("quota.neuronsOf", { used: num(Math.round(r.used)), limit: num(r.limit) })), h(doc, "p", { class: "hint", "data-ui": `quota-stamp-${id}` }, t("quota.neuronsAt", { time: quotaClock(seen.at) })));
        } else parts.push(h(doc, "p", { class: "hint", "data-ui": `quota-none-${id}` }, t("quota.neuronsNone")));
        parts.push(h(doc, "p", { class: "hint" }, t("quota.neuronsNote")));
        quotaHost.replaceChildren(...parts);
        return;
      }
      if (slotProvider(id) === "groq") {
        quotaHost.hidden = false;
        const seen = quotaStore.get("groq")?.result?.ok ? quotaStore.get("groq") : null;
        const parts = [h(doc, "h3", {}, t("quota.seenHeading"))];
        if (seen) {
          const r = seen.result;
          const level = quotaLevelOf(r);
          const num = (n) => n.toLocaleString(locale);
          parts.push(h(doc, "div", { class: `quota-bar ${level}`, role: "img", "aria-label": t("quota.seenOf", { remaining: num(r.remaining), limit: num(r.limit) }) }, h(doc, "i", { style: `width:${Math.min(100, (r.used / r.limit) * 100).toFixed(1)}%` })), h(doc, "p", { class: "quota-line", "data-ui": `quota-text-${id}` }, t("quota.seenOf", { remaining: num(r.remaining), limit: num(r.limit) })));
          if (r.tokens) parts.push(h(doc, "p", { class: "hint" }, t("quota.seenTokens", { remaining: num(r.tokens.remaining), limit: num(r.tokens.limit) })));
          if (level === "out" && r.resetText) parts.push(h(doc, "p", { class: "notice", role: "status" }, t("quota.seenResets", { text: r.resetText })));
          parts.push(h(doc, "p", { class: "hint", "data-ui": `quota-stamp-${id}` }, t("quota.seenAt", { time: quotaClock(seen.at) })));
        } else parts.push(h(doc, "p", { class: "hint", "data-ui": `quota-none-${id}` }, t("quota.seenNone")));
        parts.push(h(doc, "p", { class: "hint" }, t("quota.seenNote")));
        quotaHost.replaceChildren(...parts);
        return;
      }
      quotaHost.hidden = slotProvider(id) !== "openrouter";
      if (quotaHost.hidden) return;
      // The count belongs to a key: without a loaded key there is nobody to ask, and the box says so.
      if (!available) return quotaHost.replaceChildren(h(doc, "h3", {}, t("quota.heading")), h(doc, "p", { class: "hint", "data-ui": `quota-nokey-${id}` }, t(v.hasStoredKey() ? "quota.locked" : "quota.noKey")));
      const entry = quotaStore.get(id);
      const busy = quotaStore.busy(id);
      const button = h(doc, "button", { type: "button", "data-ui": `quota-update-${id}` }, t(busy ? "quota.updating" : "quota.update"));
      button.disabled = busy;
      button.addEventListener("click", () => quotaStore.refresh(id, v.getSessionKey()));
      const parts = [h(doc, "h3", {}, t("quota.heading"))];
      const result = entry?.result;
      if (result?.ok) {
        const level = quotaLevelOf(result);
        const bar = h(doc, "div", { class: `quota-bar ${level}`, role: "img", "aria-label": t("quota.usedOf", { used: result.used, limit: result.limit, remaining: result.remaining }) }, h(doc, "i", { style: `width:${Math.min(100, (result.used / result.limit) * 100).toFixed(1)}%` }));
        parts.push(bar, h(doc, "p", { class: "quota-line", "data-ui": `quota-text-${id}` }, t("quota.usedOf", { used: result.used, limit: result.limit, remaining: result.remaining })), h(doc, "p", { class: "hint" }, t(result.limit >= 1000 ? "quota.limitHigh" : "quota.limitLow")));
        if (level === "out") parts.push(h(doc, "p", { class: "notice", role: "status" }, t("quota.resets", { time: quotaTitleTime(result.resetsAt) })));
      } else if (result) parts.push(h(doc, "p", { class: "notice check-warn", role: "status", "data-ui": `quota-error-${id}` }, t(`quota.error.${["rejected", "rate_limit", "unknown"].includes(result.error) ? result.error : "unreachable"}`)));
      parts.push(h(doc, "div", { class: "key-actions" }, button, entry ? h(doc, "span", { class: "hint", "data-ui": `quota-stamp-${id}` }, t("quota.updated", { time: quotaClock(entry.at) })) : ""));
      quotaHost.replaceChildren(...parts);
      if (!entry && !busy) quotaStore.refresh(id, v.getSessionKey());
    };
    const offQuota = quotaStore.subscribe((slot) => { if (slot === id || (slot === "groq" && slotProvider(id) === "groq") || (slot === "cloudflare" && slotProvider(id) === "cloudflare")) drawQuota(); });
    ctx.onLeave?.(offQuota);
    const checkHint = h(doc, "p", { class: "hint" }, t(slotIsFree(id) && spec.text.checkHint ? spec.text.checkHint : "settings.checkModelsHint"));
    const keyActions = h(doc, "div", { class: "key-actions" }, replaceButton, checkButton);
    // A free key is split into tabs: Key, Models (with the colour), Limit (the number left today and the limits), Info. A paid key stays one column.
    const node = slotIsFree(id)
      ? h(doc, "div", { class: "provider-panel", "data-ui": `provider-panel-${id}` }, ...slotTabs(id, [
        ["key", "settings.tabKey", [status, keyActions, checkHint, checkResult, form]],
        ["models", "settings.tabModels", [colorRow(slotProvider(id)), ...(spec.freeLimits ? [modelsHost] : [])]],
        ["limit", "settings.tabLimit", [quotaHost, ...limitBoxes]],
        ["info", "settings.tabInfo", [...infoNodes, h(doc, "p", { class: "hint" }, t("settings.infoLimitRun")), h(doc, "p", { class: "hint" }, t("settings.infoModelsGone")), ...(SLOW_PROVIDER_TIMEOUT_FACTOR[slotProvider(id)] ? [h(doc, "p", { class: "hint", "data-ui": `slow-provider-${id}` }, t("settings.infoSlowProvider", { factor: SLOW_PROVIDER_TIMEOUT_FACTOR[slotProvider(id)] }))] : [])]],
      ]))
      : h(doc, "div", { class: "provider-panel", "data-ui": `provider-panel-${id}` }, status, colorRow(slotProvider(id)), keyActions, checkHint, checkResult, quotaHost, form, ...limitBoxes);
    const refresh = () => {
      drawQuota();
      const saved = v.getSessionKey() !== null || v.hasStoredKey();
      form.hidden = saved && !replacing;
      replaceButton.hidden = !saved || replacing;
      replaceNote.hidden = !(saved && replacing);
      const available = v.getSessionKey() !== null;
      const text = available ? t(v.hasStoredKey() ? "settings.keyAvailableSaved" : "settings.keyAvailable") : v.hasStoredKey() ? t("settings.keyLocked") : t("settings.keyNone");
      const tier = spec.slots.length > 1 && (available || v.hasStoredKey()) ? ` · ${t(slotIsFree(id) ? "settings.freeTierTag" : "settings.paidTierTag")}` : "";
      status.textContent = text + tier;
      checkButton.disabled = checking || (!available && !keyless);
      checkButton.setAttribute("title", available || keyless ? "" : t("settings.checkNoKey"));
      checkButton.textContent = t(checking ? "settings.checkRunning" : "settings.checkModels");
    };
    return { id, node, refresh, has: () => v.getSessionKey() !== null || v.hasStoredKey() };
  };
  for (const id of SLOT_IDS) keyPanels[id] = buildKeyPanel(id);
  const slotLabel = (id) => (slotLabelKey(id) ? t(slotLabelKey(id)) : providerCatalog(slotProvider(id)).label);
  const slotsOf = (provider) => SLOT_IDS.filter((id) => slotProvider(id) === provider);

  // The provider whose key the Security tab works on.
  let secProvider = "anthropic";
  const sv = () => vaultOf(secProvider);
  // The dot of a key: green when it is loaded, yellow when it is saved but needs unlocking, hidden when there is no key.
  const setDot = (dot, state, base) => {
    dot.hidden = state === "none";
    dot.setAttribute("class", `${base}${state === "locked" ? " locked" : ""}`);
    const text = t(state === "locked" ? "settings.dotLocked" : "settings.dotLoaded");
    dot.setAttribute("title", text);
    dot.setAttribute("aria-label", text);
  };
  const refreshStatus = () => {
    const slotStates = Object.fromEntries(SLOT_IDS.map((id) => [id, keyState(vaultOf(id))]));
    for (const id of SLOT_IDS) {
      keyPanels[id].refresh();
      if (slotDots[id]) setDot(slotDots[id], slotStates[id], "key-dot key-dot-inline");
    }
    for (const id of PROVIDER_IDS) setDot(providerDots[id], overallKeyState(slotsOf(id).map((s) => slotStates[s])), "key-dot");
    setDot(keyTag, overallKeyState(Object.values(slotStates)), "key-dot key-dot-inline");
    refreshCheckAll();
    lockedTag.hidden = !needsUnlock(vault);
    markUnlockAlert(doc, vault, t);
    const stored = sv().hasStoredKey();
    const available = sv().getSessionKey() !== null;
    securityNone.hidden = stored;
    secMark.setAttribute("class", available ? "bang ok" : "bang no");
    secMark.textContent = available ? "\u2713" : "!";
    secText.textContent = t(available ? "settings.secUnlocked" : "settings.secLocked");
    secLead.hidden = !stored;
    secSteps.hidden = !stored;
    secActions.hidden = !stored;
    unlockForm.hidden = available || !stored;
    secSwitch.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-provider") === secProvider)));
  };

  // Security: everything is inline. A note under each action says how it went.
  const inlineNote = () => h(doc, "p", { class: "sec-note", role: "status", "aria-live": "polite" });
  const setNote = (el, text, isError = false) => {
    el.textContent = text;
    el.setAttribute("class", isError ? "sec-note err" : "sec-note ok");
  };

  // Unlock a remembered key.
  const unlockInput = h(doc, "input", { id: "set-unlock", type: "password", autocomplete: "current-password" });
  const unlockButton = h(doc, "button", { type: "button", class: "primary" }, t("settings.unlock"));
  const unlockNote = inlineNote();
  const unlockForm = h(doc, "div", { class: "unlock-form", hidden: true }, h(doc, "div", { class: "sec-row" }, field("set-unlock", t("settings.unlockLabel"), unlockInput), unlockButton), unlockNote);
  const doUnlock = async () => {
    try {
      await (vault.unlockAll ? vault.unlockAll(unlockInput.value) : sv().unlock(unlockInput.value));
      unlockInput.value = "";
      setNote(unlockNote, "");
      say(t("settings.unlocked"));
    } catch (error) {
      setNote(unlockNote, errorText(error), true);
    }
    refreshStatus();
  };
  unlockButton.addEventListener("click", doUnlock);
  unlockInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") doUnlock();
  });

  // Forget the remembered key and the key in memory (asks inline first).
  const forgetButton = h(doc, "button", { type: "button", class: "danger", "data-ui": "forget-key" }, t("settings.forget"));
  const forgetYes = h(doc, "button", { type: "button", class: "danger", "data-ui": "forget-yes" }, t("settings.forgetYes"));
  const forgetNo = h(doc, "button", { type: "button" }, t("settings.deleteConfirmNo"));
  const forgetPanel = h(doc, "div", { class: "sec-panel", hidden: true, "data-ui": "forget-panel" }, h(doc, "p", {}, t("settings.forgetConfirm")), h(doc, "div", { class: "sec-row" }, forgetYes, forgetNo));
  forgetButton.addEventListener("click", () => {
    forgetPanel.hidden = !forgetPanel.hidden;
    changePanel.hidden = true;
  });
  forgetNo.addEventListener("click", () => {
    forgetPanel.hidden = true;
  });
  forgetYes.addEventListener("click", () => {
    sv().forget();
    sv().clearSessionKey();
    forgetPanel.hidden = true;
    say(t("settings.forgotten"));
    refreshStatus();
  });

  // Change the passphrase: a small form that opens in place.
  const oldPass = h(doc, "input", { id: "set-old", type: "password", autocomplete: "current-password" });
  const newPass = h(doc, "input", { id: "set-new", type: "password", autocomplete: "new-password" });
  const changeOpen = h(doc, "button", { type: "button", "data-ui": "change-open" }, t("settings.changePassphrase"));
  const changeGo = h(doc, "button", { type: "button", class: "primary", "data-ui": "change-go" }, t("settings.changeGo"));
  const changeCancel = h(doc, "button", { type: "button" }, t("settings.deleteConfirmNo"));
  const changeNote = inlineNote();
  const changePanel = h(doc, "div", { class: "sec-panel", hidden: true, "data-ui": "change-panel" }, h(doc, "div", { class: "sec-row" }, field("set-old", t("settings.oldPassphrase"), oldPass), field("set-new", t("settings.newPassphrase"), newPass)), h(doc, "div", { class: "sec-row" }, changeGo, changeCancel), changeNote);
  changeOpen.addEventListener("click", () => {
    changePanel.hidden = !changePanel.hidden;
    forgetPanel.hidden = true;
  });
  changeCancel.addEventListener("click", () => {
    changePanel.hidden = true;
    setNote(changeNote, "");
  });
  for (const input of [oldPass, newPass]) {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") changeGo.click();
    });
  }
  changeGo.addEventListener("click", async () => {
    try {
      await sv().changePassphrase(oldPass.value, newPass.value);
      oldPass.value = "";
      newPass.value = "";
      changePanel.hidden = true;
      setNote(changeNote, "");
      say(t("settings.passphraseChanged"));
    } catch (error) {
      setNote(changeNote, errorText(error), true);
    }
  });

  // The explanation at the top of the tab.
  const secMark = h(doc, "span", { class: "bang no", "data-ui": "security-mark", "aria-hidden": "true" }, "!");
  const secText = h(doc, "span", {}, "");
  const secLead = h(doc, "p", { class: "sec-lead", "data-ui": "security-lead" }, secMark, secText);
  const secSteps = h(
    doc,
    "div",
    { class: "sec-steps", "data-ui": "security-steps" },
    ...[1, 2, 3].map((n) => h(doc, "div", { class: `sec-step s${n}` }, h(doc, "b", {}, t(`settings.secStep${n}Title`)), t(`settings.secStep${n}Text`))),
  );
  const secActions = h(doc, "div", { class: "sec-actions", "data-ui": "security-actions" }, h(doc, "div", { class: "sec-row" }, changeOpen, forgetButton), changePanel, forgetPanel);

  // Harness: the limits and waits the visitor can set (one tab), and the rules that stay fixed (the other tab).
  const harnessNow = settings.get();
  const harnessFormat = (n) => n.toLocaleString(intlLocale(ctx.lang));
  const harnessSpecs = [
    { id: "steps", min: 1, max: LIMIT_MAX.maxSteps, step: 1, value: harnessNow.limits.maxSteps, def: LIMIT_DEFAULTS.maxSteps, show: (n) => String(n) },
    { id: "tokens", min: 5000, max: LIMIT_MAX.maxTokens, step: 5000, value: harnessNow.limits.maxTokens, def: LIMIT_DEFAULTS.maxTokens, show: harnessFormat },
    { id: "searches", min: 0, max: LIMIT_MAX.maxSearches, step: 1, value: harnessNow.limits.maxSearches, def: LIMIT_DEFAULTS.maxSearches, show: (n) => String(n) },
    { id: "output", min: OUTPUT_TOKENS.min, max: OUTPUT_TOKENS.max, step: OUTPUT_TOKENS.step, value: harnessNow.maxOutputTokens, def: OUTPUT_TOKENS.default, show: harnessFormat },
    { id: "timeout", min: TIMEOUT_SEC.min, max: TIMEOUT_SEC.max, step: TIMEOUT_SEC.step, value: harnessNow.requestTimeoutSec, def: TIMEOUT_SEC.default, show: (n) => t("settings.timeoutSeconds", { seconds: n }) },
    { id: "retries", min: RETRIES.min, max: RETRIES.max, step: RETRIES.step, value: harnessNow.retries, def: RETRIES.default, show: (n) => String(n) },
    { id: "retryDelay", min: RETRY_DELAY_SEC.min, max: RETRY_DELAY_SEC.max, step: RETRY_DELAY_SEC.step, value: harnessNow.retryDelaySec, def: RETRY_DELAY_SEC.default, show: (n) => t("settings.timeoutSeconds", { seconds: harnessFormat(n) }) },
  ];
  const money = (n) => `$${n.toLocaleString(intlLocale(ctx.lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  harnessSpecs.push({ id: "cost", min: 0, max: COST_CAP_USD.max, step: COST_CAP_USD.step, value: harnessNow.limits.maxCostUsd ?? 0, def: 0, show: (n) => (n > 0 ? money(n) : t("harness.costOff")) });
  harnessSpecs.push({ id: "repeat", min: 1, max: REPEAT_STOP.max, step: 1, value: harnessNow.repeatStop || 1, def: REPEAT_STOP.default, show: (n) => (n < REPEAT_STOP.min ? t("harness.costOff") : t("harness.repeatTimes", { n })) });
  harnessSpecs.push({ id: "handoff", min: 0, max: HANDOFF_CHARS.max, step: HANDOFF_CHARS.step, value: harnessNow.handoffChars, def: HANDOFF_CHARS.default, show: (n) => (n > 0 ? harnessFormat(n) : t("harness.costOff")) });
  const PROFILE_ROWS = Object.keys(PROFILES.balanced);
  // A ? next to a heading: it opens that section of Help.
  const help = (id, name) => helpIcon({ doc, t, id, name });
  // The ? button of a setting: it opens its section of Help.
  const helpButton = (id, name) => helpIcon({ doc, t, id: `harness-${id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, name });
  const harnessRows = harnessSpecs.map((spec) => {
    const slider = h(doc, "input", { id: `set-harness-${spec.id}`, type: "range", min: spec.min, max: spec.max, step: spec.step, value: spec.value, "data-ui": `harness-${spec.id}` });
    const shown = h(doc, "output", { class: "harness-value", for: slider.id, "data-ui": `harness-${spec.id}-value` }, spec.show(spec.value));
    slider.addEventListener("input", () => {
      shown.textContent = spec.show(Number(slider.value));
      markProfile();
    });
    const set = (n) => {
      slider.value = String(n);
      shown.textContent = spec.show(Number(slider.value));
      markProfile();
    };
    const label = h(doc, "div", { class: "harness-label" }, h(doc, "span", { class: "harness-label-top" }, h(doc, "label", { for: slider.id }, t(`harness.limit.${spec.id}.label`)), helpButton(spec.id, t(`harness.limit.${spec.id}.label`))), h(doc, "span", { class: "harness-hint" }, t(`harness.limit.${spec.id}.hint`)));
    return { spec, slider, set, node: h(doc, "div", { class: "harness-row" }, label, slider, shown) };
  });
  const harnessRow = (id) => harnessRows.find((r) => r.spec.id === id);
  // The profile buttons show which profile the sliders match, or Custom.
  const profileButtons = [...Object.keys(PROFILES), "custom"].map((id) => {
    const button = h(doc, "button", { type: "button", ...lockAttrs(t, simple && id === "custom", "profile-choice"), "data-ui": `harness-profile-${id}`, "aria-pressed": "false" }, h(doc, "b", {}, t(`harness.profile.${id}`)), h(doc, "span", {}, t(`harness.profile.${id}.hint`)));
    if (id === "custom") button.classList.add("custom");
    else
      button.addEventListener("click", () => {
        PROFILE_ROWS.forEach((key) => harnessRow(key).set(PROFILES[id][key]));
        say(t("harness.profileDone", { name: t(`harness.profile.${id}`) }));
      });
    return [id, button];
  });
  function markProfile() {
    if (harnessRows.length < harnessSpecs.length) return;
    const now = matchProfile(Object.fromEntries(PROFILE_ROWS.map((key) => [key, Number(harnessRow(key).slider.value)])));
    profileButtons.forEach(([id, button]) => button.setAttribute("aria-pressed", String(id === now)));
  }
  markProfile();
  const harnessSave = h(doc, "button", { type: "button", class: "primary", "data-ui": "harness-save" }, t("harness.save"));
  harnessSave.addEventListener("click", () => {
    const value = (id) => Number(harnessRow(id).slider.value);
    settings.setLimits({ maxSteps: value("steps"), maxTokens: value("tokens"), maxSearches: value("searches"), maxCostUsd: value("cost") });
    settings.setMaxOutputTokens(value("output"));
    settings.setRequestTimeout(value("timeout"));
    settings.setRetries(value("retries"), value("retryDelay"));
    settings.setRepeatStop(value("repeat"));
    settings.setHandoffChars(value("handoff"));
    settings.setWebSearch(webBox.checked);
    settings.setOwnTools(toolsBox.checked);
    settings.setFallback(chosenFallback());
    settings.setFormatEnforcement(formatRadios.on.checked);
    const saved = settings.get();
    harnessRow("steps").set(saved.limits.maxSteps);
    harnessRow("tokens").set(saved.limits.maxTokens);
    harnessRow("searches").set(saved.limits.maxSearches);
    harnessRow("output").set(saved.maxOutputTokens);
    harnessRow("timeout").set(saved.requestTimeoutSec);
    harnessRow("cost").set(saved.limits.maxCostUsd ?? 0);
    harnessRow("repeat").set(saved.repeatStop || 1);
    harnessRow("handoff").set(saved.handoffChars);
    harnessRow("retries").set(saved.retries);
    harnessRow("retryDelay").set(saved.retryDelaySec);
    say(t("harness.saved"));
  });
  const harnessReset = h(doc, "button", { type: "button", "data-ui": "harness-reset" }, t("harness.reset"));
  harnessReset.addEventListener("click", () => {
    harnessRows.forEach((row) => row.set(row.spec.def));
    webBox.checked = true;
    toolsBox.checked = true;
    fallbackRadios.suggest.checked = true;
    formatRadios.on.checked = true;
    say(t("harness.resetDone"));
  });
  // Three quick choices for how long a request waits for an answer.
  const harnessQuick = [TIMEOUT_SEC.min, TIMEOUT_SEC.default, TIMEOUT_SEC.max].map((sec) => {
    const chip = h(doc, "button", { type: "button", "data-ui": `timeout-${sec}` }, t("settings.timeoutSeconds", { seconds: sec }));
    chip.addEventListener("click", () => harnessRow("timeout").set(sec));
    return chip;
  });
  const costQuick = [0, 0.5, 1, 2].map((usd) => {
    const chip = h(doc, "button", { type: "button", "data-ui": `cost-${usd}` }, usd === 0 ? t("harness.costOff") : money(usd));
    chip.addEventListener("click", () => harnessRow("cost").set(usd));
    return chip;
  });
  const repeatQuick = [1, 2, 3, 4].map((n) => {
    const chip = h(doc, "button", { type: "button", "data-ui": `repeat-${n}` }, n === 1 ? t("harness.costOff") : String(n));
    chip.addEventListener("click", () => harnessRow("repeat").set(n));
    return chip;
  });
  const handoffQuick = [0, 4000, 8000, 16000].map((n) => {
    const chip = h(doc, "button", { type: "button", "data-ui": `handoff-${n}` }, n === 0 ? t("harness.costOff") : harnessFormat(n));
    chip.addEventListener("click", () => harnessRow("handoff").set(n));
    return chip;
  });
  const rowsOf = (...ids) => ids.map((id) => harnessRow(id).node);
  const page = (id, ...children) => h(doc, "div", { class: "harness-panel", role: "tabpanel", "data-ui": `harness-${id}` }, ...children);
  const harnessLimits = page(
    "limits",
    h(doc, "h4", {}, t("harness.profileHeading"), helpButton("profile", t("harness.profileHeading"))),
    h(doc, "p", { class: "hint" }, t("harness.profileIntro")),
    h(doc, "div", { class: "profile-choices", "data-ui": "harness-profiles" }, ...profileButtons.map(([, b]) => b)),
    h(doc, "h4", {}, t("harness.limitsHeading")),
    ...rowsOf("steps", "tokens", "searches", "output", "timeout"),
    h(doc, "div", { class: "harness-actions" }, ...harnessQuick),
  );
  // Fallback model: what happens when an agent still fails after all its tries.
  const fallbackRadios = Object.fromEntries(FALLBACK_MODES.map((mode) => {
    const input = h(doc, "input", { type: "radio", name: "set-fallback", id: `set-fallback-${mode}`, value: mode, "data-ui": `fallback-${mode}` });
    input.checked = harnessNow.fallback === mode;
    return [mode, input];
  }));
  const chosenFallback = () => FALLBACK_MODES.find((mode) => fallbackRadios[mode].checked) ?? FALLBACK_DEFAULT;
  const fallbackOptions = h(doc, "div", { class: "fallback-options", role: "radiogroup", "aria-label": t("harness.fallbackHeading") }, ...FALLBACK_MODES.map((mode) => h(doc, "label", { class: "fallback-option", for: `set-fallback-${mode}` }, fallbackRadios[mode], h(doc, "span", {}, h(doc, "b", {}, t(`harness.fallback.${mode}`), mode === FALLBACK_DEFAULT ? h(doc, "span", { class: "tag-always" }, t("harness.fallbackDefault")) : ""), h(doc, "span", { class: "hint" }, t(`harness.fallback.${mode}Hint`))))));
  // Format enforcement: whether the provider is asked to force the shape of a reply (see engine/schema.js).
  const formatRadios = Object.fromEntries(["on", "off"].map((mode) => {
    const input = h(doc, "input", { type: "radio", name: "set-format-enforcement", id: `set-format-enforcement-${mode}`, value: mode, "data-ui": `format-enforcement-${mode}` });
    input.checked = (harnessNow.formatEnforcement ? "on" : "off") === mode;
    return [mode, input];
  }));
  const formatOptions = h(doc, "div", { class: "fallback-options", role: "radiogroup", "aria-label": t("harness.formatHeading") }, ...["on", "off"].map((mode) => h(doc, "label", { class: "fallback-option", for: `set-format-enforcement-${mode}` }, formatRadios[mode], h(doc, "span", {}, h(doc, "b", {}, t(`harness.format.${mode}`), mode === "on" ? h(doc, "span", { class: "tag-always" }, t("harness.fallbackDefault")) : ""), h(doc, "span", { class: "hint" }, t(`harness.format.${mode}Hint`))))));
  const harnessFormatPage = page(
    "format",
    h(doc, "h4", {}, t("harness.formatHeading"), help("harness-format", t("harness.formatHeading"))),
    h(doc, "p", { class: "hint" }, t("harness.formatIntro")),
    formatOptions,
    h(doc, "p", { class: "hint" }, t("harness.formatNote")),
  );
  const harnessRetries = page(
    "retries",
    h(doc, "h4", {}, t("harness.retriesHeading")),
    h(doc, "p", { class: "hint" }, t("harness.retriesIntro")),
    ...rowsOf("retries", "retryDelay"),
    h(doc, "p", { class: "hint" }, t("harness.retriesNote")),

  );
  const harnessFallback = page(
    "fallback",
    h(doc, "h4", {}, t("harness.fallbackHeading"), help("harness-fallback", t("harness.fallbackHeading"))),
    h(doc, "p", { class: "hint" }, t("harness.fallbackIntro")),
    fallbackOptions,
    h(doc, "p", { class: "hint" }, t("harness.fallbackNote")),
  );
  const harnessCost = page(
    "cost",
    h(doc, "h4", {}, t("harness.costHeading")),
    h(doc, "p", { class: "hint" }, t("harness.costIntro")),
    harnessRow("cost").node,
    h(doc, "div", { class: "harness-actions", "data-ui": "cost-quick" }, ...costQuick),
    h(doc, "p", { class: "hint" }, t("harness.costNote")),
  );
  const harnessGuards = page(
    "guards",
    h(doc, "h4", {}, t("harness.repeatHeading")),
    h(doc, "p", { class: "hint" }, t("harness.repeatIntro")),
    harnessRow("repeat").node,
    h(doc, "div", { class: "harness-actions", "data-ui": "repeat-quick" }, ...repeatQuick),
    h(doc, "p", { class: "hint" }, t("harness.repeatNote")),
    h(doc, "h4", {}, t("harness.handoffHeading")),
    h(doc, "p", { class: "hint" }, t("harness.handoffIntro")),
    harnessRow("handoff").node,
    h(doc, "div", { class: "harness-actions", "data-ui": "handoff-quick" }, ...handoffQuick),
    h(doc, "p", { class: "hint" }, t("harness.handoffNote")),
  );
  // Tools: the master switch for web search, and the rule about web content that cannot be changed.
  const webBox = h(doc, "input", { id: "set-web-search", type: "checkbox", "data-ui": "set-web-search" });
  webBox.checked = harnessNow.webSearch;
  const toolsBox = h(doc, "input", { id: "set-own-tools", type: "checkbox", "data-ui": "set-own-tools" });
  toolsBox.checked = harnessNow.ownTools;
  const webFixed = h(doc, "input", { id: "set-web-data", type: "checkbox", disabled: true, "data-ui": "set-web-data" });
  webFixed.checked = true;
  const harnessTools = page(
    "tools",
    h(doc, "h4", {}, t("harness.toolsHeading"), help("harness-web-search", t("harness.toolsHeading"))),
    h(doc, "p", { class: "hint" }, t("harness.toolsIntro")),
    h(doc, "div", { class: "field checkbox" }, webBox, h(doc, "label", { for: "set-web-search" }, t("harness.webSearchLabel"))),
    h(doc, "div", { class: "field checkbox" }, toolsBox, h(doc, "label", { for: "set-own-tools" }, t("harness.ownToolsLabel")), help("harness-own-tools", t("harness.ownToolsName"))),
    h(doc, "p", { class: "hint" }, t("harness.ownToolsNote")),
    h(doc, "h4", {}, t("harness.webContentHeading"), help("harness-web-content", t("harness.webContentHeading"))),
    h(doc, "div", { class: "field checkbox" }, webFixed, h(doc, "label", { for: "set-web-data" }, t("harness.webContentLabel")), h(doc, "span", { class: "tag-always" }, t("harness.alwaysOn"))),
    h(doc, "p", { class: "hint" }, t("harness.webContentNote")),
  );
  // One Save for every page of the adjustable harness.
  const harnessBar = h(doc, "div", { class: "harness-bar", "data-ui": "harness-bar" }, h(doc, "p", { class: "hint" }, t("harness.adjustableIntro")), h(doc, "div", { class: "harness-actions" }, h(doc, "span", { class: "harness-spacer" }), harnessReset, harnessSave));
  const harnessFixed = h(
    doc,
    "div",
    { class: "harness-panel", role: "tabpanel", "data-ui": "harness-fixed" },
    h(doc, "h3", {}, t("harness.fixedHeading")),
    h(doc, "p", { class: "hint" }, t("harness.fixedIntro")),
    ...fixedRules().map((rule) => h(doc, "div", { class: "harness-fixed-row", "data-ui": `harness-fixed-${rule.id}` }, h(doc, "div", { class: "harness-label" }, h(doc, "span", {}, t(`harness.fixed.${rule.id}.label`)), h(doc, "span", { class: "harness-hint" }, t(`harness.fixed.${rule.id}.hint`))), h(doc, "b", { class: "harness-fixed-value" }, t(`harness.fixed.${rule.id}.value`, Object.fromEntries(Object.entries(rule.params).map(([k, v]) => [k, harnessFormat(v)])))))),
  );
  const harnessSubs = [
    ["limits", "harness.tabLimits", harnessLimits],
    ["retries", "harness.tabRetries", harnessRetries],
    ["fallback", "harness.tabFallback", harnessFallback],
    ["cost", "harness.tabCost", harnessCost],
    ["guards", "harness.tabGuards", harnessGuards],
    ["tools", "harness.tabTools", harnessTools],
    ["format", "harness.tabFormat", harnessFormatPage],
    ["fixed", "harness.tabFixed", harnessFixed],
  ];
  const harnessSubButtons = harnessSubs.map(([id, labelKey]) => h(doc, "button", { type: "button", role: "tab", ...lockAttrs(t, harnessSubLocked(id, simple), "tab provider-tab"), "data-ui": `harness-tab-${id}`, "data-sub": id }, t(labelKey)));
  const showHarnessSub = (id) => {
    harnessSubs.forEach(([subId, , node]) => {
      node.hidden = subId !== id;
    });
    harnessSubButtons.forEach((b) => b.setAttribute("aria-selected", String(b.getAttribute("data-sub") === id)));
    harnessBar.hidden = id === "fixed";
  };
  harnessSubButtons.forEach((b) => {
    if (!harnessSubLocked(b.getAttribute("data-sub"), simple)) b.addEventListener("click", () => showHarnessSub(b.getAttribute("data-sub")));
  });
  showHarnessSub("limits");
  const harnessSubTabs = h(doc, "div", { class: "provider-tabs", role: "tablist", "data-ui": "harness-tabs" }, ...harnessSubButtons);

  // Tooltips.
  const tipsBox = h(doc, "input", { id: "set-tooltips", type: "checkbox" });
  tipsBox.checked = !settings.get().tooltips;
  tipsBox.addEventListener("change", () => {
    settings.setTooltips(!tipsBox.checked);
    say(t(tipsBox.checked ? "settings.tooltipsOff" : "settings.tooltipsOn"));
  });

  // The ? help buttons.
  const helpBox = h(doc, "input", { id: "set-help-buttons", type: "checkbox", "data-ui": "set-help-buttons" });
  helpBox.checked = !settings.get().helpButtons;
  helpBox.addEventListener("change", () => {
    settings.setHelpButtons(!helpBox.checked);
    doc.documentElement.setAttribute("data-help", helpBox.checked ? "off" : "on");
    say(t(helpBox.checked ? "settings.helpButtonsOff" : "settings.helpButtonsOn"));
  });

  // The Library help window that opens by itself.
  const libraryHelpBox = h(doc, "input", { id: "set-library-help", type: "checkbox", "data-ui": "set-library-help" });
  libraryHelpBox.checked = settings.get().libraryHelp;
  libraryHelpBox.addEventListener("change", () => {
    settings.setLibraryHelp(libraryHelpBox.checked);
    say(t(libraryHelpBox.checked ? "settings.libraryHelpOn" : "settings.libraryHelpOff"));
  });


  // Which layout the Create page has: the guided steps or the workspace.
  // On a phone the language menu is not in the header, so the language is chosen here (the section is hidden on wider screens).
  const languageSelect = h(doc, "select", { id: "set-language", "data-ui": "settings-language" }, ...languageMenuOptions(ctx.lang).map((code) => h(doc, "option", { value: code }, t(`lang.${code}`))));
  languageSelect.value = ctx.lang;
  languageSelect.addEventListener("change", () => ctx.setLanguage?.(languageSelect.value));
  const createLayoutSelect = h(doc, "select", { id: "set-create-layout", "data-ui": "create-layout" }, h(doc, "option", { value: "steps" }, t("settings.createSteps")), h(doc, "option", { value: "workspace" }, t("settings.createWorkspace")));
  createLayoutSelect.value = settings.get().createLayout;
  createLayoutSelect.addEventListener("change", () => {
    settings.setCreateLayout(createLayoutSelect.value);
    say(t("settings.createSaved"));
  });

  // General: sub-tabs (Help, Player, Create); Help has the hover cards (one master switch and one for each kind) and the other helps.
  const subTabs = (defs, firstId, prefix) => {
    const buttons = defs.map(([id, labelKey]) => h(doc, "button", { type: "button", class: "tab provider-tab", role: "tab", "data-ui": `${prefix}-${id}`, "data-sub": id }, t(labelKey)));
    const show = (id) => {
      defs.forEach(([subId, , node]) => {
        node.hidden = subId !== id;
      });
      buttons.forEach((b) => b.setAttribute("aria-selected", String(b.getAttribute("data-sub") === id)));
    };
    buttons.forEach((b) => b.addEventListener("click", () => show(b.getAttribute("data-sub"))));
    show(firstId);
    return h(doc, "div", { class: "provider-tabs", role: "tablist", "data-ui": prefix }, ...buttons);
  };
  const switchField = (id, ui, checked, labelText, descText) => {
    const box = h(doc, "input", { id, type: "checkbox", "data-ui": ui });
    box.checked = checked;
    return { box, node: h(doc, "div", { class: "field checkbox" }, box, h(doc, "label", { for: id }, labelText), ...(descText ? [h(doc, "p", { class: "hint" }, descText)] : [])) };
  };
  const hoverMaster = switchField("set-hover-hints", "set-hover-hints", settings.get().hoverHints, t("settings.hoverMasterLabel"), t("settings.hoverMasterIntro"));
  const hoverRows = HOVER_TYPES.map((type) => {
    const row = switchField(`set-hover-${type}`, `set-hover-${type}`, settings.get().hoverTypes[type], t(`settings.hoverType.${type}`), t(`settings.hoverType.${type}Desc`));
    row.box.addEventListener("change", () => {
      settings.setHoverType(type, row.box.checked);
      refreshHover();
      say(t("settings.hoverSaved"));
    });
    return { type, ...row };
  });
  const hoverLong = switchField("set-hover-long", "set-hover-long", true, t("settings.hoverType.long"), t("settings.hoverType.longDesc"));
  hoverLong.box.disabled = true;
  const hoverTry = h(doc, "div", { class: "hover-try", "data-ui": "hover-try" }, h(doc, "p", {}, h(doc, "strong", {}, t("settings.hoverTryTitle")), " ", t("settings.hoverTryIntro")), h(doc, "div", { class: "hover-try-row" }, ...HOVER_TYPES.map((type) => h(doc, "button", { type: "button", "data-hover-type": type, "data-hover-title": t(`settings.hoverType.${type}`), "data-hover-text": t(`settings.hoverType.${type}Desc`) }, t(`settings.hoverType.${type}`)))));
  const refreshHover = () => {
    const on = settings.get().hoverHints;
    for (const row of hoverRows) row.box.disabled = !on;
    hoverLong.node.classList.toggle("dim", !on);
    for (const row of hoverRows) row.node.classList.toggle("dim", !on);
  };
  hoverMaster.box.addEventListener("change", () => {
    settings.setHoverHints(hoverMaster.box.checked);
    refreshHover();
    say(t("settings.hoverSaved"));
  });
  refreshHover();
  const hoverCardsPane = h(doc, "div", { "data-ui": "hover-cards-pane" }, h(doc, "p", {}, t("settings.hoverCardsIntro")), ...hoverRows.map((row) => row.node), hoverLong.node, hoverTry);
  const hoverOtherPane = h(
    doc,
    "div",
    { "data-ui": "hover-other-pane" },
    h(doc, "h3", {}, t("settings.helpButtonsHeading"), help("settings-help-buttons", t("settings.helpButtonsHeading"))),
    h(doc, "p", {}, t("settings.helpButtonsIntro")),
    h(doc, "div", { class: "field checkbox" }, helpBox, h(doc, "label", { for: "set-help-buttons" }, t("settings.helpButtonsLabel"))),
    h(doc, "h3", {}, t("settings.tooltipsHeading"), help("settings-tooltips", t("settings.tooltipsHeading"))),
    h(doc, "p", {}, t("settings.tooltipsIntro")),
    h(doc, "div", { class: "field checkbox" }, tipsBox, h(doc, "label", { for: "set-tooltips" }, t("settings.tooltipsLabel"))),
    h(doc, "h3", {}, t("settings.libraryHelpHeading")),
    h(doc, "p", {}, t("settings.libraryHelpIntro")),
    h(doc, "div", { class: "field checkbox" }, libraryHelpBox, h(doc, "label", { for: "set-library-help" }, t("settings.libraryHelpLabel"))),
  );
  const hintsPane = h(doc, "div", { "data-ui": "hints-pane" }, hoverMaster.node, subTabs([["cards", "settings.hoverTabCards", hoverCardsPane], ["other", "settings.hoverTabOther", hoverOtherPane]], "cards", "hover-tab"), hoverCardsPane, hoverOtherPane);
  // Player: the layout of the controls (two cards with a small picture), and how a replay waits between the events of a record (five cards, a number in
  // the card that has one, and a preview with a table of the real time against the time with this setting).
  const miniPicture = (kind) => h(doc, "div", { class: `mini ${kind}`, "aria-hidden": "true" }, h(doc, "div", { class: "dg" }, "—"), h(doc, "div", { class: "ct" }, h(doc, "i"), h(doc, "i"), h(doc, "i"), h(doc, "i"), ...(kind === "bar" ? [h(doc, "span", { class: "rng" })] : [])));
  const layoutCards = ["bar", "side"].map((kind) => {
    const card = h(doc, "button", { type: "button", class: "opt2", role: "radio", "data-ui": `player-layout-${kind}`, "data-layout": kind }, miniPicture(kind), h(doc, "b", {}, t(kind === "bar" ? "settings.playerBar" : "settings.playerSide")), h(doc, "span", { class: "d" }, t(`settings.layoutDesc.${kind}`)));
    card.addEventListener("click", () => {
      settings.setPlayerLayout(kind);
      paintLayout();
      say(t("settings.playerSaved"));
    });
    return card;
  });
  const paintLayout = () => {
    for (const card of layoutCards) {
      const on = card.getAttribute("data-layout") === settings.get().playerLayout;
      card.classList.toggle("on", on);
      card.setAttribute("aria-checked", String(on));
    }
  };
  paintLayout();
  const layoutPane = h(doc, "div", { "data-ui": "player-layout-pane" }, h(doc, "p", {}, t("settings.playerIntro")), h(doc, "div", { class: "lay", role: "radiogroup", "aria-label": t("settings.playerLabel") }, ...layoutCards));

  const EXAMPLE = [["Researcher", 12.3], ["Writer", 19.4]];
  const PLAYBACK_CARDS = [
    { id: "slow", param: "slowCap", unit: "s" },
    { id: "normal", param: "normalCap", unit: "s" },
    { id: "fast", param: "fastFactor", unit: "x" },
    { id: "real" },
    { id: "manual" },
  ];
  const num = (x) => x.toLocaleString(intlLocale(ctx.lang), { maximumFractionDigits: 1, minimumFractionDigits: x < 10 && x % 1 !== 0 ? 1 : 0 });
  let previewSpeed = 1;
  const waitOf = (gap) => {
    const playback = settings.get().playback;
    if (playback.mode === "manual") return null;
    const policy = playbackPolicy(playback);
    return Math.min(gap, policy.maxGapMs / 1000) / (policy.factor * previewSpeed);
  };
  const showSeconds = (x) => (x === null ? t("settings.playback.byHand") : `${num(x)} s`);
  const afterCells = [...EXAMPLE.map(() => h(doc, "td", {})), h(doc, "td", {})];
  const bars = EXAMPLE.map(() => h(doc, "i"));
  let timers = [];
  const manualNote = h(doc, "p", { class: "note", hidden: true }, t("settings.playback.manualNote"));
  const paintPreview = () => {
    const waits = EXAMPLE.map(([, gap]) => waitOf(gap));
    waits.forEach((w, i) => afterCells[i].replaceChildren(h(doc, "b", {}, showSeconds(w))));
    afterCells[EXAMPLE.length].replaceChildren(h(doc, "b", {}, showSeconds(waits.some((w) => w === null) ? null : waits.reduce((a, b) => a + b, 0))));
    manualNote.hidden = settings.get().playback.mode !== "manual";
  };
  const playPreview = () => {
    timers.forEach((id) => doc.defaultView.clearTimeout(id));
    timers = [];
    bars.forEach((bar) => {
      bar.style.transition = "none";
      bar.style.width = "0";
    });
    let at = 0;
    EXAMPLE.forEach(([, gap], i) => {
      const w = waitOf(gap);
      if (w === null) return;
      timers.push(
        doc.defaultView.setTimeout(() => {
          bars[i].style.transition = `width ${w}s linear`;
          bars[i].style.width = "100%";
        }, at * 1000 + 20),
      );
      at += w;
    });
  };
  const speedSelect = h(doc, "select", { id: "set-preview-speed", "data-ui": "playback-preview-speed" }, ...[0.5, 1, 2].map((v) => h(doc, "option", { value: String(v) }, `${num(v)} x`)));
  speedSelect.value = "1";
  speedSelect.addEventListener("change", () => {
    previewSpeed = Number(speedSelect.value);
    paintPreview();
  });
  const previewButton = h(doc, "button", { type: "button", "data-ui": "playback-preview-play" }, t("settings.playback.previewPlay"));
  previewButton.addEventListener("click", playPreview);
  const playbackCards = PLAYBACK_CARDS.map(({ id, param, unit }) => {
    const select = param ? h(doc, "select", { "data-ui": `playback-${param}`, "aria-label": t(`settings.playback.${id}Param`) }, ...PLAYBACK_CHOICES[param].map((v) => h(doc, "option", { value: String(v) }, `${num(v)} ${unit}`))) : null;
    const card = h(doc, "div", { class: "card2", role: "radio", tabindex: "0", "data-ui": `playback-${id}`, "data-mode": id }, h(doc, "b", {}, t(`settings.playback.${id}`)), h(doc, "span", {}, t(`settings.playback.${id}Desc`)), select ? h(doc, "div", { class: "param" }, h(doc, "span", {}, t(`settings.playback.${id}Param`)), select) : h(doc, "div", { class: "none" }, t("settings.playback.noSetting")));
    const choose = () => {
      settings.setPlayback({ mode: id });
      paintPlayback();
      say(t("settings.hoverSaved"));
    };
    card.addEventListener("click", choose);
    card.addEventListener("keydown", (event) => {
      if (event.target === card && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        choose();
      }
    });
    if (select) {
      select.addEventListener("click", (event) => event.stopPropagation());
      select.addEventListener("change", () => {
        settings.setPlayback({ mode: id, [param]: Number(select.value) });
        paintPlayback();
        say(t("settings.hoverSaved"));
      });
    }
    return { id, param, select, card };
  });
  const paintPlayback = () => {
    const playback = settings.get().playback;
    for (const { id, param, select, card } of playbackCards) {
      card.classList.toggle("on", playback.mode === id);
      card.setAttribute("aria-checked", String(playback.mode === id));
      if (select) select.value = String(playback[param]);
    }
    paintPreview();
  };
  const previewTable = h(
    doc,
    "table",
    { class: "pvtab" },
    h(doc, "thead", {}, h(doc, "tr", {}, h(doc, "th"), h(doc, "th", {}, t("settings.playback.colReal")), h(doc, "th", {}, t("settings.playback.colAfter")))),
    h(doc, "tbody", {}, ...EXAMPLE.map(([name, gap], i) => h(doc, "tr", {}, h(doc, "th", { scope: "row" }, name), h(doc, "td", {}, `${num(gap)} s`), afterCells[i])), h(doc, "tr", {}, h(doc, "th", { scope: "row" }, t("settings.playback.total")), h(doc, "td", {}, `${num(EXAMPLE.reduce((a, [, g]) => a + g, 0))} s`), afterCells[EXAMPLE.length])),
  );
  const preview = h(doc, "div", { class: "preview", "data-ui": "playback-preview" }, h(doc, "strong", {}, t("settings.playback.previewTitle")), " ", previewButton, " ", h(doc, "label", { for: "set-preview-speed" }, t("settings.playback.previewSpeed")), " ", speedSelect, h(doc, "div", { class: "pvgrid" }, h(doc, "div", {}, ...EXAMPLE.map(([name], i) => h(doc, "div", { class: "prow2" }, h(doc, "span", {}, name), h(doc, "div", { class: "bar" }, bars[i])))), previewTable), manualNote);
  paintPlayback();
  const playbackPane = h(doc, "div", { "data-ui": "playback-pane" }, h(doc, "p", {}, t("settings.playback.intro")), h(doc, "div", { class: "cards", role: "radiogroup", "aria-label": t("settings.playerSubPlayback") }, ...playbackCards.map((c) => c.card)), preview, h(doc, "p", { class: "note" }, t("settings.playback.note")));
  const playerPane = h(doc, "div", { "data-ui": "player-pane" }, subTabs([["layout", "settings.playerSubLayout", layoutPane], ["playback", "settings.playerSubPlayback", playbackPane]], "layout", "player-tab"), layoutPane, playbackPane);
  const createPane = h(doc, "div", { "data-ui": "create-pane" }, h(doc, "h3", {}, t("settings.createHeading"), help("settings-create", t("settings.createHeading"))), h(doc, "p", {}, t("settings.createIntro")), field("set-create-layout", t("settings.createLabel"), createLayoutSelect));
  const generalSubTabs = subTabs([["hints", "settings.generalSubHints", hintsPane], ["player", "settings.generalSubPlayer", playerPane], ["create", "settings.generalSubCreate", createPane]], "hints", "general-tab");

  // Keyboard shortcuts: an on/off box and the list of keys.
  const shortcutsBox = h(doc, "input", { id: "set-shortcuts", type: "checkbox" });
  shortcutsBox.checked = settings.get().shortcuts;
  shortcutsBox.addEventListener("change", () => {
    settings.setShortcuts(shortcutsBox.checked);
    say(t(shortcutsBox.checked ? "shortcuts.on" : "shortcuts.off"));
  });
  // The letter after g can be changed; a letter that is not valid or already used is refused.
  let shortcutList = null;
  const drawShortcuts = () => {
    const next = buildShortcutList(doc, t, settings.get().goKeys, {
      editable: true,
      onEdit: (id, value, input) => {
        const result = settings.setGoKeys({ ...settings.get().goKeys, [id]: value });
        if (!result) {
          input.value = settings.get().goKeys[id];
          say(t("shortcuts.keyRefused"), true);
          return;
        }
        say(t("shortcuts.keySaved"));
        drawShortcuts();
      },
    });
    shortcutList?.replaceWith(next);
    shortcutList = next;
  };
  drawShortcuts();
  const resetKeys = h(doc, "button", { type: "button", "data-ui": "shortcuts-reset" }, t("shortcuts.reset"));
  resetKeys.addEventListener("click", () => {
    settings.setGoKeys({ ...DEFAULT_GO_KEYS });
    say(t("shortcuts.keySaved"));
    drawShortcuts();
  });

  // Local data: overview, export and import, and cleanup (see data-settings.js).
  const storage = doc.defaultView?.localStorage ?? null;
  const dataBody = renderDataSettings({ doc, t, say, runStore, settings, vault, vaultOf, skills: ctx.skills ?? null, storage, verdictStore: createVerdictStore(storage), version: ctx.version, backup: ctx.backup ?? null, title: h(doc, "h2", {}, t("settings.dataHeading"), help("settings-data", t("settings.dataHeading"))), onChanged: () => refreshStatus() });

  // Check all models: every key that is loaded, one after the other, one line for each. Shown only, never stored.
  let checkingAll = false;
  const checkAllButton = h(doc, "button", { type: "button", "data-ui": "check-all-models" }, t("settings.checkAll"));
  const checkAllResult = h(doc, "div", { class: "check-result", "data-ui": "check-all-result", "aria-live": "polite" });
  const loadedKeys = () => Object.fromEntries(SLOT_IDS.map((id) => [id, vaultOf(id).getSessionKey()]));
  const refreshCheckAll = () => {
    const any = Object.values(loadedKeys()).some((k) => k !== null);
    checkAllButton.disabled = checkingAll || !any;
    checkAllButton.setAttribute("title", any ? "" : t("settings.checkNoKey"));
    checkAllButton.textContent = t(checkingAll ? "settings.checkRunning" : "settings.checkAll");
  };
  checkAllButton.addEventListener("click", async () => {
    if (checkingAll) return;
    checkingAll = true;
    refreshCheckAll();
    checkAllResult.replaceChildren(h(doc, "p", { class: "hint" }, t("settings.checkRunning")));
    const results = await checkAllModels({ keys: loadedKeys() });
    const box = h(doc, "div", { class: "check-box" }, h(doc, "h3", {}, t("settings.checkAllTitle")));
    for (const r of results) {
      let text;
      let cls = "check-ok";
      if (r.skipped) {
        text = t("settings.checkSkipped");
        cls = "hint";
      } else {
        const shown = describeCheck(r.slot, r.result);
        if (shown.state === "error") {
          text = t(`settings.checkError.${shown.error}`);
          cls = "check-gone";
        } else if (shown.state === "ok") text = t("settings.checkAllOk", { n: shown.rows.length });
        else {
          text = t("settings.checkAllMissing", { missing: shown.missing, n: shown.rows.length, ids: shown.rows.filter((x) => !x.available).map((x) => x.id).join(", ") });
          cls = "check-gone";
        }
      }
      box.append(h(doc, "div", { class: `check-row${cls === "check-gone" ? " check-gone-row" : ""}` }, h(doc, "span", { class: "check-tier" }, slotLabel(r.slot)), h(doc, "span", { class: cls }, text)));
    }
    box.append(h(doc, "p", { class: "hint" }, t("settings.checkAllMore")));
    checkAllResult.replaceChildren(box);
    checkingAll = false;
    refreshCheckAll();
  });
  const checkAllBox = h(doc, "div", { class: "check-all" }, h(doc, "div", { class: "key-actions" }, checkAllButton, h(doc, "span", { class: "hint" }, t("settings.checkAllHint"))), checkAllResult);

  // Providers: one tab each; a green dot in the upper right corner of a tab says a key is saved for it.
  const providerDots = {};
  const slotDots = {};
  // A provider with several keys (Gemini has a free one and a paid one) shows a switch, one key at a time.
  const slotSwitches = {};
  const showSlot = (slot) => {
    const provider = slotProvider(slot);
    const sw = slotSwitches[provider];
    if (!sw) return;
    sw.current = slot;
    for (const id of slotsOf(provider)) keyPanels[id].node.hidden = id !== slot;
    sw.buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-slot") === slot)));
  };
  const providerNodes = {};
  for (const provider of PROVIDER_IDS) {
    const ids = slotsOf(provider);
    if (ids.length === 1) {
      providerNodes[provider] = keyPanels[ids[0]].node;
      continue;
    }
    const name = PROVIDERS[provider].chipName.toLowerCase();
    const buttons = ids.map((id) => {
      slotDots[id] = h(doc, "span", { class: "key-dot key-dot-inline", "data-ui": `slot-dot-${id}`, role: "img", hidden: true });
      const b = h(doc, "button", { type: "button", class: "chip", "data-slot": id, "data-ui": `${name}-slot-${id}`, "aria-pressed": "false" }, slotDots[id], t(slotIsFree(id) ? "settings.slotFree" : "settings.slotPaid"));
      b.addEventListener("click", () => showSlot(id));
      return b;
    });
    slotSwitches[provider] = { current: freeSlotOf(provider) ?? ids[0], buttons };
    providerNodes[provider] = h(doc, "div", { class: `provider-panel ${name}-panel`, "data-ui": `provider-panel-${provider}` }, h(doc, "div", { class: "slot-switch", "data-ui": `${name}-switch` }, ...buttons), ...ids.map((id) => keyPanels[id].node));
    showSlot(slotSwitches[provider].current);
  }
  const nodeOf = (id) => providerNodes[id];
  const showProvider = (id) => {
    for (const other of PROVIDER_IDS) nodeOf(other).hidden = other !== id;
    providerButtons.forEach((b) => b.setAttribute("aria-selected", String(b.getAttribute("data-provider") === id)));
  };
  const providerButtons = PROVIDER_IDS.map((id) => {
    providerDots[id] = h(doc, "span", { class: "key-dot", "data-ui": `provider-dot-${id}`, role: "img", hidden: true });
    const button = h(doc, "button", { type: "button", class: "tab provider-tab", role: "tab", "data-provider": id, "data-ui": `provider-tab-${id}` }, h(doc, "span", { class: `pv-mark pv-${PROVIDERS[id].id}`, "aria-hidden": "true" }, PROVIDERS[id].mark), PROVIDERS[id].chipName, providerDots[id]);
    button.addEventListener("click", () => showProvider(id));
    return button;
  });
  const providerTabs = h(
    doc,
    "div",
    { class: "provider-tabs", role: "tablist", "data-ui": "provider-tabs" },
    ...providerButtons,
  );
  // A link such as #/settings/key/google opens that key slot directly.
  const wanted = isSlot(ctx.slot) ? ctx.slot : null;
  showProvider(wanted ? slotProvider(wanted) : "anthropic");
  if (wanted) showSlot(wanted);
  const providerPanel = h(doc, "div", { class: "provider-panels" }, ...PROVIDER_IDS.map((id) => nodeOf(id)));
  const secSwitch = SLOT_IDS.map((id) => {
    const b = h(doc, "button", { type: "button", class: "chip", "data-provider": id, "data-ui": `sec-provider-${id}`, "aria-pressed": "false" }, slotLabel(id));
    b.addEventListener("click", () => {
      secProvider = id;
      refreshStatus();
    });
    return b;
  });
  const securityNone = h(doc, "p", { class: "notice", "data-ui": "security-none" }, t("settings.securityNone"));
  const lockedTag = h(doc, "span", { class: "tag-alert", "data-ui": "security-locked-tag", title: t("settings.unlockAlert"), hidden: true }, "!");
  // The sections, in the order they were written: keys, harness, general, shortcuts, data, security.
  const written = [
    h(
      doc,
      "section",
      { class: "settings-section" },
      h(doc, "h2", {}, t("settings.tabKeys"), help("settings-keys", t("settings.tabKeys"))),
      h(doc, "p", {}, t("settings.keyIntro")),
      checkAllBox,
      providerTabs,
      providerPanel,
    ),
    h(doc, "section", { class: "settings-section", "data-ui": "harness-section" }, h(doc, "h2", {}, t("harness.title")), h(doc, "p", {}, t("harness.intro")), harnessSubTabs, harnessLimits, harnessRetries, harnessFallback, harnessCost, harnessGuards, harnessTools, harnessFormatPage, harnessBar, harnessFixed),
    h(
      doc,
      "section",
      { class: "settings-section" },
      h(doc, "h2", {}, t("settings.tabGeneral"), help("settings-general", t("settings.tabGeneral"))),
      h(doc, "div", { class: "phone-only", "data-ui": "language-setting" }, h(doc, "h3", {}, t("settings.languageHeading")), h(doc, "p", {}, t("settings.languageIntro")), field("set-language", t("lang.label"), languageSelect)),
      generalSubTabs,
      hintsPane,
      playerPane,
      createPane,
    ),
    h(doc, "section", { class: "settings-section", "data-ui": "shortcuts-section" }, h(doc, "h2", {}, t("shortcuts.heading"), help("settings-shortcuts", t("shortcuts.heading"))), h(doc, "p", {}, t("shortcuts.intro")), h(doc, "div", { class: "field checkbox" }, shortcutsBox, h(doc, "label", { for: "set-shortcuts" }, t("shortcuts.enable"))), h(doc, "p", {}, t("shortcuts.changeHint")), shortcutList, resetKeys),
    h(
      doc,
      "section",
      { class: "settings-section" },
      dataBody,
    ),
    h(doc, "section", { class: "settings-section" }, h(doc, "h2", {}, t("settings.securityHeading"), help("settings-security", t("settings.securityHeading"))), h(doc, "div", { class: "sec-switch", "data-ui": "sec-switch", role: "group", "aria-label": t("settings.secProvider") }, ...secSwitch), securityNone, secLead, secSteps, unlockForm, secActions),
  ];
  const skillsSection = ctx.skills ? h(doc, "section", { class: "settings-section", "data-ui": "skills-section" }, h(doc, "h2", {}, t("skills.heading"), help("settings-skills", t("skills.heading"))), renderSkillsSettings({ doc, t, store: ctx.skills })) : null;
  const [keySection, harnessSection, tooltipsSection, shortcutsSection, dataSection, securitySection] = written;
  // Tabs down the left (a row on a phone); one section is shown at a time.
  const keyTag = h(doc, "span", { class: "key-dot key-dot-inline", "data-ui": "key-saved-tag", role: "img", hidden: true });
  const panels = [
    ["key", "settings.tabKeys", keySection],
    ["harness", "harness.title", harnessSection],
    ...(skillsSection ? [["skills", "skills.heading", skillsSection]] : []),
    ["general", "settings.tabGeneral", tooltipsSection],
    ["data", "settings.dataHeading", dataSection],
    ["shortcuts", "shortcuts.heading", shortcutsSection],
    ["security", "settings.securityHeading", securitySection],
  ];
  const tabButtons = panels.map(([id, headingKey]) => h(doc, "button", { type: "button", role: "tab", ...lockAttrs(t, settingsTabLocked(id, simple), "tab"), "data-ui": `settings-tab-${id}`, "data-tab": id }, t(headingKey), ...(id === "key" ? [keyTag] : id === "security" ? [lockedTag] : [])));
  const showTab = (id) => {
    panels.forEach(([panelId, , node]) => {
      node.hidden = panelId !== id;
    });
    tabButtons.forEach((button) => button.setAttribute("aria-selected", String(button.getAttribute("data-tab") === id)));
  };
  tabButtons.forEach((button) => {
    if (!settingsTabLocked(button.getAttribute("data-tab"), simple)) button.addEventListener("click", () => showTab(button.getAttribute("data-tab")));
  });
  showTab(openSettingsTab(ctx.tab, simple, Boolean(skillsSection)));
  const tabList = h(doc, "div", { class: "settings-tabs", role: "tablist", "data-ui": "settings-tabs" }, ...tabButtons);
  ctx.main.replaceChildren(h(doc, "h1", {}, t("settings.title")), message, h(doc, "div", { class: "settings-layout", "data-ui": "settings-layout" }, tabList, h(doc, "div", { class: "settings-body" }, ...panels.map(([, , node]) => node))));
  refreshStatus();
}

// Plural forms with the rules of the language (Intl.PluralRules): Czech and Slovak have one, few (2 to 4), many (fractions) and other.
// A text that depends on a number has the keys <base>.one, <base>.few, <base>.many and <base>.other; a language only needs the forms it uses
// and every form that is missing falls back to <base>.other.
import { intlLocale } from "./languages.js";

const rules = new Map();

export function pluralKey(lang, n) {
  const locale = intlLocale(lang);
  if (!rules.has(locale)) rules.set(locale, new Intl.PluralRules(locale));
  return rules.get(locale).select(n);
}

// t: the translator function; params are passed on with { n }.
export function tPlural(t, base, n, lang, params = {}) {
  const form = `${base}.${pluralKey(lang, n)}`;
  const text = t(form, { ...params, n });
  return text === form ? t(`${base}.other`, { ...params, n }) : text;
}

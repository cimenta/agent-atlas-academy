// A text that depends on a number is a base with the keys <base>.one, .few, .many and .other. A base is every <base>.other that has a <base>.one.
import { intlLocale } from "../../public/js/languages.js";

export const FORMS = ["one", "few", "many", "other"];

export const pluralBases = (en) => Object.keys(en).filter((key) => key.endsWith(".other") && Object.hasOwn(en, `${key.slice(0, -6)}.one`)).map((key) => key.slice(0, -6));

// The forms a language needs (many is for fractions and is optional).
export const requiredForms = (code) => new Intl.PluralRules(intlLocale(code)).resolvedOptions().pluralCategories.filter((form) => form !== "many");

export const isPluralFormKey = (key, bases) => FORMS.some((form) => key.endsWith(`.${form}`) && bases.includes(key.slice(0, -form.length - 1)));

// The English text a key is translated from: its own, else the .other form of its base (for .few and .many).
export const sourceText = (en, key) => (Object.hasOwn(en, key) ? en[key] : Object.hasOwn(en, `${key.replace(/\.[a-z]+$/, "")}.other`) ? en[`${key.replace(/\.[a-z]+$/, "")}.other`] : "");

// The one list of languages of the site. Everything that needs to know a language (the switcher, number formats, the language the agents answer in,
// Wikipedia, the files of the texts) reads it from here, so adding a language is one entry plus its files (see docs/adding-a-language.md).
//   name           the name of the language in the language itself (shown in the switcher)
//   intl           the locale of Intl and toLocaleString
//   wiki           the Wikipedia subdomain
//   promptName     the language in English, for "Answer in ..." in the prompts of the agents
//   charsPerToken  how many characters make one token (used for the cost estimate)
//   listSeparator  what separates two items of a list on one line
//   status         complete: offered in the switcher and checked by the tests; draft: only reachable with ?lang=<code>
//   ui             the file of the interface texts, relative to public/
export const LANGUAGES = {
  en: { name: "English", intl: "en-US", wiki: "en", promptName: "English", charsPerToken: 4, listSeparator: ", ", status: "complete", ui: "locales/en.json" },
  cs: { name: "Čeština", intl: "cs-CZ", wiki: "cs", promptName: "Czech", charsPerToken: 2.6, listSeparator: "; ", status: "complete", ui: "locales/cs.json" },
  sk: { name: "Slovenčina", intl: "sk-SK", wiki: "sk", promptName: "Slovak", charsPerToken: 2.7, listSeparator: "; ", status: "complete", ui: "lang/sk/ui.json" },
};

const CODE = /^[a-z]{2,3}$/;

export const isKnownLanguage = (code) => typeof code === "string" && CODE.test(code) && Object.hasOwn(LANGUAGES, code);

export const listedLanguages = () => Object.keys(LANGUAGES).filter((code) => LANGUAGES[code].status === "complete");

// The entry of a language; an unknown code gets the English entry.
export const languageInfo = (code) => (isKnownLanguage(code) ? LANGUAGES[code] : LANGUAGES.en);

export const intlLocale = (code) => languageInfo(code).intl;

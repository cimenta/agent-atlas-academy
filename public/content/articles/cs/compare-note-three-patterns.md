---
title: "Jak číst porovnání: krátký text, tři vzory"
section: orchestration
order: 12.6
summary: Jedna malá úloha splněná sekvenčním řetězem, routerem a smyčkou s evaluatorem a jak číst, kolik která varianta stála a co dala.
related: [how-to-compare-runs, sequential-chain, router, evaluator-loop]
---

Úloha je záměrně malá: **napište krátký text, který vysvětluje, co je správce hesel.** Stejnou úlohu dělají tři návrhy na stejném modelu, takže každý rozdíl, který uvidíte, pochází ze vzoru, a ne z úlohy. Otevřete [porovnání](#/play/compare/note) a při čtení se dívejte do tabulky.

**Sekvenční řetěz.** Planner, výzkumník a pisatel pracují jeden po druhém a každý ví jen to, co mu předal ten před ním. Stálo to 3 volání modelu a asi 2 500 tokenů. Výsledek nikdo nekontroluje, takže text je tak dobrý, jak dobrý byl první pokus. Tady vyšel na asi 190 slov, což není moc krátké.

**Router.** Jeden agent přečte úlohu a vybere, který ze dvou expertů odpoví. Byl nejlevnější ze tří: 2 volání a asi 1 300 tokenů, protože pracuje jen jeden expert. Router odpověď potom nekontroluje a odpověď měla asi 200 slov.

**Smyčka s evaluatorem.** Pisatel napíše návrh, evaluator ho posoudí podle čtyř kritérií (správně, nejvýš 120 slov, bez žargonu, jeden příklad z běžného života) a pisatel ho přepisuje, dokud není přijat nebo nedojdou kola. Stálo to 4 volání a asi 5 000 tokenů, zhruba čtyřikrát víc než router. Po dvou kolech měl text pořád asi 160 slov, nad limitem, a smyčka skončila bez přijetí. Kontrola výsledek nezaručí.

**Na co se v tabulce dívat.**

- **Volání modelu a tokeny** ukazují práci. Čas a cena z nich vycházejí.
- **Agenti** ukazují, kolik rolí se zúčastnilo, ne kolik udělala každá z nich.
- **Co dostanete** říká, co z toho vyšlo. Čtěte to vedle čísel, protože nejlevnější řádek není vždy nejlepší.
- Čísla patří k těmto nahraným během. Jiný den, jiný model nebo jiná úloha dají jiná čísla.

**Jak vybrat.** Otázka sady zní: který byste vybrali pro text, který půjde zákazníkům? Když je špatná nebo nedbalá věta drahá, kontrola se za svou cenu vyplatí, ale podívejte se, co kontrola žádala: tady dvakrát žádala kratší text a nedostala ho. Na rychlý koncept, který si přečtete sami, stačí levné varianty.

Chcete-li porovnat vlastní běhy, označte v Knihovně dva až čtyři z nich, jak popisuje článek [jak porovnávat běhy](#/learn/how-to-compare-runs).

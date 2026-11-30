---
title: "Jak číst porovnání: krátký text, tři vzory"
section: orchestration
order: 12.6
summary: Jedna malá úloha splněná sekvenčním řetězem, routerem a smyčkou s evaluatorem a jak číst, kolik která varianta stála a co dala.
related: [how-to-compare-runs, sequential-chain, router, evaluator-loop]
---

Úloha je záměrně malá: **napište krátký text, který vysvětluje, co je správce hesel.** Stejnou úlohu dělají tři návrhy, takže každý rozdíl, který uvidíte, pochází ze vzoru, a ne z úlohy. Otevřete [porovnání](#/play/compare/note) a při čtení se dívejte do tabulky.

**Sekvenční řetěz.** Agenti pracují jeden po druhém a každý ví jen to, co mu předal ten před ním. Podívejte se na počet volání modelu: je to jedno na agenta a nic víc. Výsledek nikdo nekontroluje, takže text je tak dobrý, jak dobrý byl první pokus.

**Router.** Jeden agent přečte úlohu a vybere, který expert odpoví. Bývá nejlevnější ze tří, protože pracuje jen jeden expert. Router odpověď potom nekontroluje, takže slabá odpověď jde rovnou ven.

**Smyčka s evaluatorem.** Pisatel napíše návrh, evaluator ho posoudí podle kritérií a pisatel ho přepisuje, dokud není přijat nebo nedojdou kola. Podívejte se na volání a tokeny: každé kolo stojí dvě volání, takže tato varianta stojí několikrát víc. To je cena za zkontrolovaný výsledek.

**Na co se v tabulce dívat.**

- **Volání modelu a tokeny** ukazují práci. Čas a cena z nich vycházejí.
- **Agenti** ukazují, kolik rolí se zúčastnilo, ne kolik udělala každá z nich.
- Čísla patří k těmto nahraným během. Jiný den, jiný model nebo jiná úloha dají jiná čísla, ale pořadí variant bývá stejné.

**Jak vybrat.** Otázka sady zní: který byste vybrali pro text, který půjde zákazníkům? Když je špatná nebo nedbalá věta drahá, extra cena smyčky se vyplatí. Na rychlý koncept, který si přečtete sami, stačí levné varianty.

Chcete-li porovnat vlastní běhy, označte v Knihovně dva až čtyři z nich, jak popisuje článek [jak porovnávat běhy](#/learn/how-to-compare-runs).

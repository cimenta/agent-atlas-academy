---
title: "Který vzor, otázka 3: vyplatí se za lepší odpověď platit víc?"
section: orchestration
order: 12.82
summary: Co kontrola stojí, co dává a jak se rozhodnout, jestli se pro vaši úlohu vyplatí.
related: [evaluator-loop, self-critique, tokens-cost-and-time]
---

Třetí otázka rádce zní: **vyplatí se za lepší odpověď platit víc?**

**Co kontrola stojí.** [Smyčka s evaluatorem](#/learn/evaluator-loop) napíše návrh, posoudí ho podle vašich kritérií a přepíše ho. Každé kolo jsou aspoň dvě další volání modelu. V nahraném porovnání krátkého textu měla smyčka 4 volání a asi 5 000 tokenů, router 2 volání a asi 1 300.

**Co dává a co ne.** Kontrola může najít chybu. Neslibuje, že se chyba opraví: v tom nahrávání měl text po dvou kolech pořád víc slov, než byl limit, a smyčka skončila bez přijetí. Viz [jak číst porovnání](#/learn/compare-note-three-patterns).

**Kdy se vyplatí.** Text pro zákazníky, plán, podle kterého bude škola jednat, odpověď, kde je špatné číslo drahé: kontrola je proti chybě levná. První náčrt pro sebe nebo rychlý koncept, který si stejně přečtete, ji nepotřebuje.

**Jednoduchý test.** Zeptejte se, co se stane, když je odpověď trochu špatně. Pokud kvůli tomu někdo jiný trpí nebo platí, kontrola za svá volání stojí. Pokud byste to prostě opravili sami, vynechte ji.

Vyzkoušejte to v [rádci Který vzor?](#/learn/which-pattern).

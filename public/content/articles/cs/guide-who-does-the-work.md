---
title: "Který vzor, otázka 2: rozhoduje o tom, kdo bude pracovat, samotná úloha?"
section: orchestration
order: 12.81
summary: Kdy správný worker závisí na tom, co se ptá, a proč router vybírá jednou, zatímco supervisor vybírá pořád.
related: [router, supervisor-and-workers, handoff]
---

Druhá otázka rádce zní: **rozhoduje o tom, kdo bude pracovat, samotná úloha?**

**Ano.** Otázka o správci hesel jde k bezpečnostnímu expertovi, otázka o receptu ke kuchaři. Správný worker závisí na tom, na co se ptáte. [Router](#/learn/router) přečte úlohu jednou, vybere jednoho specialistu a ten odpoví. Je to nejlevnější způsob, jak využít víc expertů, protože pracuje jen jeden z nich.

**Víc než jedna volba.** Když se musí volba dělat znovu a znovu, jak práce pokračuje, [supervisor](#/learn/supervisor-and-workers) čte každý výsledek a vybírá dalšího workera, nebo si agenti úlohu předávají sami pomocí [handoffu](#/learn/handoff). Stojí to víc volání, protože i volba je volání modelu.

**Ne.** Pokud každá část úlohy potřebuje stejný druh workera, nebo už víte, které workery chcete a v jakém pořadí, nemusí nikdo vybírat. Stačí prostý řetěz nebo paralelní workeři.

**Jednoduchý test.** Představte si dvě různé úlohy dané stejnému týmu. Poslali byste je různým lidem? Pokud ano, o tom, kdo pracuje, rozhoduje úloha a router je první, co zkusit.

Vyzkoušejte to v [rádci Který vzor?](#/learn/which-pattern).

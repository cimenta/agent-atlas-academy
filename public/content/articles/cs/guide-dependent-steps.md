---
title: "Který vzor, otázka 1: potřebuje každý krok výsledek kroku před sebou?"
section: orchestration
order: 12.8
summary: Jak poznat, jestli na sobě části úlohy závisejí, a proč to rozhoduje mezi řetězem a paralelní prací.
related: [sequential-chain, parallel-fan-out-fan-in, evaluator-loop]
---

První otázka rádce zní: **potřebuje každý krok výsledek kroku před sebou?**

**Ano, potřebuje.** Napsat plán, pak zkontrolovat rozpočet proti němu a pak napsat konečný text: rozpočet, který ještě neexistuje, nezkontrolujete. Kroky musí běžet jeden po druhém, takže vzorem je [sekvenční řetěz](#/learn/sequential-chain), nebo [smyčka s evaluatorem](#/learn/evaluator-loop), když se musí odpověď zkontrolovat.

**Ne, nepotřebuje.** Tři způsoby, jak doma plýtvat méně jídlem: každý způsob se dá najít bez ohledu na ostatní. Části mohou běžet současně a combiner je spojí, což je [paralelní rozvětvení a sloučení](#/learn/parallel-fan-out-fan-in).

**Jednoduchý test.** Vezměte druhou část úlohy a zeptejte se: mohl by ji někdo začít, než je hotová první? Pokud ano, části jsou nezávislé. Pokud by druhá část musela čekat na číslo, jméno nebo rozhodnutí z první, závisejí na sobě.

**Co stojí špatná odpověď.** Závislé kroky spuštěné paralelně dají části, které k sobě nesedí. Nezávislé kroky spuštěné jeden po druhém dají stejný výsledek později a zbytečně dlouho.

Vyzkoušejte to v [rádci Který vzor?](#/learn/which-pattern).

---
title: "Ktorý vzor, otázka 1: potrebuje každý krok výsledok kroku pred sebou?"
section: orchestration
order: 12.8
summary: Ako zistiť, či na sebe časti úlohy závisia, a prečo to rozhoduje medzi reťazcom a paralelnou prácou.
related: [sequential-chain, parallel-fan-out-fan-in, evaluator-loop]
---

Prvá otázka radcu znie: **potrebuje každý krok výsledok kroku pred sebou?**

**Áno, potrebuje.** Napísať plán, potom skontrolovať rozpočet voči nemu a potom napísať konečný text: rozpočet, ktorý ešte neexistuje, neskontrolujete. Kroky musia bežať jeden po druhom, takže vzorom je [sekvenčný reťazec](#/learn/sequential-chain), alebo [slučka s evaluatorom](#/learn/evaluator-loop), keď sa musí odpoveď skontrolovať.

**Nie, nepotrebuje.** Tri spôsoby, ako doma plytvať menej jedlom: každý spôsob sa dá nájsť bez ohľadu na ostatné. Časti môžu bežať naraz a combiner ich spojí, čo je [paralelné rozvetvenie a zlúčenie](#/learn/parallel-fan-out-fan-in).

**Jednoduchý test.** Vezmite druhú časť úlohy a opýtajte sa: mohol by ju niekto začať skôr, než je hotová prvá? Ak áno, časti sú nezávislé. Ak by druhá časť musela čakať na číslo, meno alebo rozhodnutie z prvej, závisia na sebe.

**Čo stojí zlá odpoveď.** Závislé kroky spustené paralelne dajú časti, ktoré k sebe nesedia. Nezávislé kroky spustené jeden po druhom dajú rovnaký výsledok neskôr a zbytočne dlho.

Vyskúšajte to v [radcovi Ktorý vzor?](#/learn/which-pattern).

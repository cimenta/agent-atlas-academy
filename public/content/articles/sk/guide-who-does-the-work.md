---
title: "Ktorý vzor, otázka 2: rozhoduje o tom, kto bude pracovať, samotná úloha?"
section: orchestration
order: 12.81
summary: Kedy správny worker závisí od toho, na čo sa pýtate, a prečo router vyberá raz, zatiaľ čo supervisor vyberá stále.
related: [router, supervisor-and-workers, handoff]
---

Druhá otázka radcu znie: **rozhoduje o tom, kto bude pracovať, samotná úloha?**

**Áno.** Otázka o správcovi hesiel ide k bezpečnostnému expertovi, otázka o recepte ku kuchárovi. Správny worker závisí od toho, na čo sa pýtate. [Router](#/learn/router) prečíta úlohu raz, vyberie jedného špecialistu a ten odpovie. Je to najlacnejší spôsob, ako využiť viac expertov, pretože pracuje len jeden z nich.

**Viac ako jedna voľba.** Keď sa musí voľba robiť znova a znova, ako práca pokračuje, [supervisor](#/learn/supervisor-and-workers) číta každý výsledok a vyberá ďalšieho workera, alebo si agenti úlohu odovzdávajú sami pomocou [handoffu](#/learn/handoff). Stojí to viac volaní, pretože aj voľba je volanie modelu.

**Nie.** Ak každá časť úlohy potrebuje rovnaký druh workera, alebo už viete, ktorých workerov chcete a v akom poradí, nemusí nikto vyberať. Stačí obyčajný reťazec alebo paralelní workeri.

**Jednoduchý test.** Predstavte si dve rôzne úlohy dané rovnakému tímu. Poslali by ste ich rôznym ľuďom? Ak áno, o tom, kto pracuje, rozhoduje úloha a router je prvé, čo skúsiť.

Vyskúšajte to v [radcovi Ktorý vzor?](#/learn/which-pattern).

---
title: Supervisor a workeri
section: orchestration
order: 8
summary: Agent supervisor rozhoduje, ktorého workera použiť ďalej a čo sa ho opýtať.
related: [handoff, evaluator-loop, budgets-and-stop-conditions, agent-creation]
---

Pri tomto vzore jeden agent, **supervisor**, nerobí detailnú prácu. Prečíta úlohu, vyberie agenta **workera**, dá mu pokyn, prečíta odpoveď a rozhodne, čo urobí ďalej. Keď usúdi, že úloha je hotová, napíše konečný výsledok.

**Silné stránky**

- Pružné: cesta sa volí počas behu úlohy, nie vopred.
- Workeri zostávajú jednoduchí a špecializovaní.
- Dobré pre úlohy, kde vopred neviete, ktoré kroky budú potrebné.

**Slabé stránky**

- Každé rozhodnutie je ďalšie volanie modelu, takže stojí viac času a tokenov.
- Supervisor môže vybrať nesprávneho workera, opakovať sa alebo nikdy nerozhodnúť, že je hotový.
- Je ťažšie predvídateľný než reťazec.

Preto supervisor vždy potrebuje limity: najviac kôl, tokenov a času.

V prehraní behu so supervisorom worker, ktorého supervisor nikdy nepoužil, po skončení behu hovorí **nevolaný**. Je to rozhodnutie, nie chyba: prečítajte si správy supervisora, aby ste videli, prečo toho workera nepotreboval.

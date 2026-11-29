---
title: Čo je orchestrácia?
section: basics
order: 2
summary: Rozhodnúť, ktorí agenti pracujú, v akom poradí, s akými informáciami a kedy skončiť.
related: [what-is-an-agent, single-agent, sequential-chain, supervisor-and-workers]
---

**Orchestrácia** je spôsob, akým je viacero agentov zorganizovaných, aby dokončili jednu úlohu. Odpovedá na štyri otázky:

1. **Kto pracuje?** Ktorí agenti sa zúčastnia.
2. **Kedy?** Jeden po druhom, súčasne, alebo sa vyberajú, ako práca postupuje.
3. **Čo vidia?** Informácie, ktoré každý agent dostane.
4. **Kedy sa skončí?** Úspechom, limitom alebo zlyhaním.

Tí istí agenti usporiadaní inak môžu dať inú kvalitu, cenu a rýchlosť. Preto vám Agent Atlas umožňuje spustiť jednu úlohu s rôznymi vzormi. Porovnanie behov vedľa seba sa pripravuje.

Vytvoriť ponúka desať vzorov: [sekvenčný reťazec](#/learn/sequential-chain), [paralelné rozvetvenie](#/learn/parallel-fan-out-fan-in), [supervisor a workeri](#/learn/supervisor-and-workers), [debata](#/learn/debate), [slučka s evaluatorom](#/learn/evaluator-loop), [handoffu](#/learn/handoff), [router](#/learn/router), [hlasovanie](#/learn/voting), [map-reduce](#/learn/map-reduce) a [plan-and-execute](#/learn/plan-and-execute).

Niekedy poradie určuje obyčajný programový kód. Inokedy rozhoduje agent, ako pri vzore so supervisorom. Tak či onak, orchestrácia je to, čo mení súbor samostatných volaní modelu na jeden proces.

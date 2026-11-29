---
title: Map-reduce
section: orchestration
order: 12.2
summary: Splitter rozdělí úkol na části, každou část zároveň zpracuje jeden worker a reducer výsledky spojí.
related: [parallel-fan-out-fan-in, voting, plan-and-execute, budgets-and-stop-conditions]
---

Při **map-reduce** agent **splitter** rozdělí úkol na nezávislé části. Každou část zpracuje jeden **worker**, všichni najednou, a **reducer** výsledky spojí do jedné odpovědi. Počet částí není v návrhu pevný. Určí ho splitter za běhu, od dvou do šesti.

**Silné stránky**

- Velká práce, která se rozpadne na nezávislé kousky, se dělá najednou, takže každá další část přidá cenu, ale málo čekání.
- Každý worker vidí jen svou část, takže dlouhý úkol nezahltí kontext jednoho agenta.

**Slabé stránky**

- Každá část je plná odpověď, k tomu splitter a reducer. Šest částí stojí osm odpovědí.
- **Rozdělení může být špatné.** Když na sobě části závisejí, workery nemohou použít výsledky jeden druhého a reducer musí mezery záplatovat.
- Splitter je také agent. Když úkol rozdělí špatně, nic dalšího v běhu to neopraví.

V Agent Atlasu postavíte map-reduce na stránce Vytvořit z jednoho splitteru, jednoho workera a jednoho reduceru spojených dvěma šipkami. Worker je jeden rámeček se štítkem. Za běhu poběží jednou pro každou část, jako Worker 1, Worker 2 a tak dále, a záznam běhu ukáže části i jejich stav. Splitter odpovídá v pevném formátu JSON, seznamem dvou až šesti částí, a program ho přečte. Pokud odpověď není platná, program se splitteru zeptá ještě jednou a druhá špatná odpověď běh ukončí chybou.

Když běh zastaví limit dřív, než reducer odpoví, výsledek není, protože odpověď vzniká až sloučením.

Oproti [paralelní práci](#/learn/parallel-fan-out-fan-in) počet workerů určuje agent za běhu. Oproti [hlasování](#/learn/voting) dělá každý volič celou práci, kdežto worker jen jednu část. Oproti [plan-and-execute](#/learn/plan-and-execute) jsou části nezávislé a nikdy se navzájem nevidí.

---
title: Plan-and-execute
section: orchestration
order: 12.4
summary: Planner jednou napíše plán z kroků a executor kroky provede jeden po druhém.
related: [map-reduce, handoff, evaluator-loop, budgets-and-stop-conditions]
---

Při **plan-and-execute** agent **planner** jednou napíše plán o dvou až šesti krocích. **Executor** pak kroky provede jeden po druhém. Každý krok vidí plán a výsledky dřívějších kroků a poslední krok je odpověď.

**Silné stránky**

- Plán je vidět od začátku a ukazuje, jak daleko běh je.
- Executor dělá vždy jednu malou věc a nemusí držet v hlavě celou práci.
- Plán vzniká jednou, takže běh nebloudí.

**Slabé stránky**

- **Plán se za běhu nemění.** Když krok 2 ukáže, že plán byl špatný, další kroky ho přesto sledují.
- Stojí jednu odpověď za plán a jednu za každý krok a každý krok čte dřívější výsledky, takže pozdější kroky stojí víc.
- Planner je také agent. Slabý plán dá slabý běh.

V Agent Atlasu postavíte plan-and-execute na stránce Vytvořit z jednoho plannera a jednoho executora spojených šipkou. Executor je jeden rámeček se štítkem a čárkovanou šipkou, která ukazuje, že se opakuje. Za běhu poběží jednou pro každý krok, jako Executor 1, Executor 2 a tak dále, a záznam běhu ukáže plán, kde je každý krok označen jako hotový, právě probíhající nebo čekající. Planner odpovídá v pevném formátu JSON, seznamem dvou až šesti kroků, a program ho přečte. Pokud odpověď není platná, program se plannera zeptá ještě jednou a druhá špatná odpověď běh ukončí chybou.

Když běh zastaví limit, výsledkem je text posledního dokončeného kroku. Když se zastaví dřív, než je hotový první krok, výsledek není.

Oproti [map-reduce](#/learn/map-reduce) na sobě kroky závisejí a běží popořadě. Oproti [handoffu](#/learn/handoff) za běhu nikdo nerozhoduje, kdo bude další, protože plán je pevný před prvním krokem. Oproti [smyčce s evaluatorem](#/learn/evaluator-loop) nic práci nekontroluje. Executor plán jen provádí.

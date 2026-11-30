---
title: "Jak číst porovnání: plán školního výletu, čtyři vzory"
section: orchestration
order: 12.7
summary: Větší úloha splněná čtyřmi vzory a jak poznat, jestli se nejlepší vzor mění, když je úloha větší.
related: [how-to-compare-runs, sequential-chain, supervisor-and-workers, plan-and-execute, evaluator-loop]
---

Tato úloha je větší: **naplánujte jednodenní školní výlet do vědeckého muzea pro 30 studentů, s rozpočtem, časovým plánem a seznamem rizik.** Části na sobě závisejí. Časový plán mění rozpočet a riziko může změnit časový plán. Všechny čtyři návrhy běží na stejném modelu. Otevřete [porovnání](#/play/compare/trip) a při čtení se dívejte do tabulky.

**Sekvenční řetěz.** Planner, výzkumník a pisatel pracují jeden po druhém. Byl zdaleka nejlevnější: 3 volání modelu a asi 4 400 tokenů, plán o asi 310 slovech. Nikdo ale nekontroluje rozpočet proti časovému plánu, takže části k sobě sedí jen tak, jak je pisatel sladil.

**Supervisor a workeři.** Jeden agent rozhoduje, který worker půjde dál, a čte každý výsledek. Tady zavolal výzkumníka a plannera společně, pak pisatele a sám rozhodl, že plán je hotový: 6 volání, asi 12 600 tokenů. Cenou jsou volání, protože supervisor se volá po workerech.

**Plan and execute.** Planner nejdřív napíše pět kroků a pak je executor provede jeden po druhém. Plán vidíte před prací. V tomto nahrávání byl nejdražší: 6 volání, asi 18 400 tokenů a 40 sekund, a nejdelší odpověď, asi 500 slov.

**Smyčka s evaluatorem.** Plán se napíše, zkontroluje podle kritérií a přepíše. Stála 4 volání a asi 11 600 tokenů. Byla jediná, která našla skutečnou chybu: časový plán měl prohlídku s průvodcem, kterou rozpočet nezahrnoval. Dvě kola to nevyřešila a smyčka skončila bez přijetí plánu.

**Na co se v tabulce dívat.**

- Nejdřív porovnejte **volání modelu** a **tokeny**. U větší úlohy se rozdíly mezi návrhy zvětšují.
- Pak čtěte **co dostanete** a ptejte se, co jste za volání navíc dostali. Víc volání se vyplatí, jen když je výsledek lepší v tom, na čem vám záleží.
- Dívejte se na pořadí. U malé úlohy, jako je [krátký text](#/learn/compare-note-three-patterns), stačily levné návrhy. Mění se tady nejlepší volba?

**Jak vybrat.** Otázka sady zní: který byste vybrali, když plán půjde škole? Plán, podle kterého se bude jednat, stojí za kontrolu, a tady jen smyčka s evaluatorem hledala chyby, ale také ukazuje, že kontrola může problém najít, a přesto ho nevyřešit. První náčrt pro sebe takovou cenu nestojí.

Vlastní běhy porovnáte podle článku [jak porovnávat běhy](#/learn/how-to-compare-runs).

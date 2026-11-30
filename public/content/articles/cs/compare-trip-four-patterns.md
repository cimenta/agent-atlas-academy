---
title: "Jak číst porovnání: plán školního výletu, čtyři vzory"
section: orchestration
order: 12.7
summary: Větší úloha splněná čtyřmi vzory a jak poznat, jestli se nejlepší vzor mění, když je úloha větší.
related: [how-to-compare-runs, sequential-chain, supervisor-and-workers, plan-and-execute, evaluator-loop]
---

Tato úloha je větší: **naplánujte jednodenní školní výlet do vědeckého muzea pro 30 studentů, s rozpočtem, časovým plánem a seznamem rizik.** Části na sobě závisejí. Časový plán mění rozpočet a riziko může změnit časový plán. Otevřete [porovnání](#/play/compare/trip) a při čtení se dívejte do tabulky.

**Sekvenční řetěz.** Rozpočet, časový plán a rizika se píšou jedno po druhém. Výsledek je úplný, ale nikdo nekontroluje rozpočet proti časovému plánu, takže k sobě části nemusí sedět.

**Supervisor a workeři.** Jeden agent rozhoduje, který worker půjde dál, a čte každý výsledek. Části do sebe zapadají nejlépe, protože supervisor vidí, co se vrátilo. Cenou jsou volání: supervisor se volá po každém workerovi.

**Plan and execute.** Planner nejdřív napíše kroky a pak je workeři provedou. Plán vidíte před prací. Cena je uprostřed: jedno volání planneru a jedno volání na každý krok.

**Smyčka s evaluatorem.** Plán se napíše, zkontroluje podle kritérií a přepíše. Dává nejčistší výsledek za nejvyšší cenu.

**Na co se v tabulce dívat.**

- Nejdřív porovnejte **volání modelu**. U větší úlohy se rozdíly mezi návrhy zvětšují.
- Pak se podívejte, co jste za volání navíc dostali. Víc volání se vyplatí, jen když je výsledek lepší tak, jak vám záleží.
- Dívejte se na pořadí. U malé úlohy, jako je [krátký text](#/learn/compare-note-three-patterns), často stačí levný návrh. Mění se tady nejlepší volba?

**Jak vybrat.** Otázka sady zní: který byste vybrali, když plán půjde škole? Plán, podle kterého se bude jednat, stojí za kontrolu. První náčrt pro sebe ne.

Vlastní běhy porovnáte podle článku [jak porovnávat běhy](#/learn/how-to-compare-runs).

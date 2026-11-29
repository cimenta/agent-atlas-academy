---
title: Supervisor a workery
section: orchestration
order: 8
summary: Supervisor rozhoduje, kterého workera použít dál a na co se ho zeptat.
related: [handoff, evaluator-loop, budgets-and-stop-conditions, agent-creation]
---

V tomto vzoru jeden agent, **supervisor**, nedělá detailní práci. Přečte úlohu, vybere agenta **workera**, dá mu pokyn, přečte odpověď a rozhodne, co dál. Až usoudí, že je úloha hotová, napíše konečný výsledek.

**Silné stránky**

- Pružný: cesta se volí za běhu, ne předem.
- Workery zůstávají jednoduší a specializovaní.
- Vhodný pro úlohy, u nichž předem nevíte, jaké kroky budou potřeba.

**Slabé stránky**

- Každé rozhodnutí je další volání modelu, takže stojí víc času a tokenů.
- Supervisor může vybrat špatného workera, opakovat se nebo se nikdy nerozhodnout, že je hotovo.
- Hůř se předvídá než řetězec.

Proto supervisor vždy potřebuje limity: nejvyšší počet kol, tokenů a času.

V přehrávání běhu se supervisorem má worker, kterého supervisor nikdy nepoužil, na konci běhu stav **nezavolán**. Je to rozhodnutí, ne chyba: ve zprávách supervisora si přečtete, proč tohoto workera nepotřeboval.

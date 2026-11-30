---
title: "Ktorý vzor, otázka 3: oplatí sa za lepšiu odpoveď platiť viac?"
section: orchestration
order: 12.82
summary: Čo kontrola stojí, čo dáva a ako sa rozhodnúť, či sa pre vašu úlohu oplatí.
related: [evaluator-loop, self-critique, tokens-cost-and-time]
---

Tretia otázka radcu znie: **oplatí sa za lepšiu odpoveď platiť viac?**

**Čo kontrola stojí.** [Slučka s evaluatorom](#/learn/evaluator-loop) napíše návrh, posúdi ho podľa vašich kritérií a prepíše ho. Každé kolo sú aspoň dve ďalšie volania modelu. V nahranom porovnaní krátkeho textu mala slučka 4 volania a asi 5 000 tokenov, router 2 volania a asi 1 300.

**Čo dáva a čo nie.** Kontrola môže nájsť chybu. Neslúbi, že sa chyba opraví: v tom nahrávaní mal text po dvoch kolách stále viac slov, než bol limit, a slučka skončila bez prijatia. Pozrite [ako čítať porovnanie](#/learn/compare-note-three-patterns).

**Kedy sa oplatí.** Text pre zákazníkov, plán, podľa ktorého bude škola konať, odpoveď, kde je zlé číslo drahé: kontrola je voči chybe lacná. Prvý náčrt pre seba alebo rýchly koncept, ktorý si aj tak prečítate, ju nepotrebuje.

**Jednoduchý test.** Opýtajte sa, čo sa stane, keď je odpoveď trochu zlá. Ak kvôli tomu niekto iný trpí alebo platí, kontrola za svoje volania stojí. Ak by ste to jednoducho opravili sami, vynechajte ju.

Vyskúšajte to v [radcovi Ktorý vzor?](#/learn/which-pattern).

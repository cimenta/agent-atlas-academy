---
title: Map-reduce
section: orchestration
order: 12.2
summary: Splitter rozreže úlohu na časti, každú časť robí súčasne jeden worker a reducer výsledky spojí.
related: [parallel-fan-out-fan-in, voting, plan-and-execute, budgets-and-stop-conditions]
---

Pri **map-reduce** agent **splitter** rozreže úlohu na nezávislé časti. Každú časť robí jeden **worker**, všetci súčasne, a **reducer** výsledky spojí do jednej odpovede. Počet častí nie je v návrhu pevný. Určí ho splitter počas behu, od dvoch do šiestich.

**Silné stránky**

- Veľká práca, ktorá sa rozpadne na nezávislé kúsky, sa urobí súčasne, takže každá ďalšia časť pridáva cenu, ale nie veľa čakania.
- Každý worker vidí iba svoju časť, takže dlhá úloha nezaplní kontext jedného agenta.

**Slabé stránky**

- Každá časť je plná odpoveď plus splitter a reducer. Šesť častí stojí osem odpovedí.
- **Rozdelenie môže byť zlé.** Ak časti závisia jedna od druhej, workeri nemôžu použiť výsledky ostatných a reducer musí záplatovať medzery.
- Splitter je tiež agent. Ak úlohu rozdelí zle, nič neskôr v behu to neopraví.

V Agent Atlas map-reduce stavíte na stránke Vytvoriť s jedným splitterom, jedným workerom a jedným reducerom, spojenými dvoma šípkami. Worker je jeden box s odznakom. Za behu sa spustí raz pre každú časť, ako Worker 1, Worker 2 a tak ďalej, a prehranie uvádza časti s ich stavom. Splitter odpovedá v pevnej forme JSON, zoznamom dvoch až šiestich častí, a program ju číta. Ak odpoveď nie je platná, splitter sa opýta ešte raz a druhá zlá odpoveď beh zlyhá.

Ak limit zastaví beh skôr, než reducer odpovie, nie je žiadny výsledok, pretože odpoveď existuje až po zlúčení.

V porovnaní s [paralelnou prácou](#/learn/parallel-fan-out-fan-in) počet workerov určuje agent počas behu. V porovnaní s [hlasovaním](#/learn/voting) robí každý hlasujúci celú prácu a worker iba jednu časť. V porovnaní s [plan-and-execute](#/learn/plan-and-execute) sú časti nezávislé a nikdy sa nevidia.

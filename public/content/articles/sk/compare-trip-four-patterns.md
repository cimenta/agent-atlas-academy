---
title: "Ako čítať porovnanie: plán školského výletu, štyri vzory"
section: orchestration
order: 12.7
summary: Väčšia úloha splnená štyrmi vzormi a ako zistiť, či sa najlepší vzor mení, keď je úloha väčšia.
related: [how-to-compare-runs, sequential-chain, supervisor-and-workers, plan-and-execute, evaluator-loop]
---

Táto úloha je väčšia: **naplánujte jednodňový školský výlet do vedeckého múzea pre 30 študentov, s rozpočtom, časovým plánom a zoznamom rizík.** Časti na sebe závisia. Časový plán mení rozpočet a riziko môže zmeniť časový plán. Všetky štyri návrhy bežia na rovnakom modeli. Otvorte [porovnanie](#/play/compare/trip) a pri čítaní sa pozerajte do tabuľky.

**Sekvenčný reťazec.** Planner, výskumník a pisateľ pracujú jeden po druhom. Bol zďaleka najlacnejší: 3 volania modelu a asi 4 400 tokenov, plán s asi 310 slovami. Nikto ale nekontroluje rozpočet voči časovému plánu, takže časti k sebe sedia len tak, ako ich pisateľ zladil.

**Supervisor a workeri.** Jeden agent rozhoduje, ktorý worker pôjde ďalej, a číta každý výsledok. Tu zavolal výskumníka a plannera spoločne, potom pisateľa a sám rozhodol, že plán je hotový: 6 volaní, asi 12 600 tokenov. Cenou sú volania, pretože supervisor sa volá po workeroch.

**Plan and execute.** Planner najprv napíše päť krokov a potom ich executor vykoná jeden po druhom. Plán vidíte pred prácou. V tomto nahrávaní bol najdrahší: 6 volaní, asi 18 400 tokenov a 40 sekúnd, a najdlhšia odpoveď, asi 500 slov.

**Slučka s evaluatorom.** Plán sa napíše, skontroluje podľa kritérií a prepíše. Stála 4 volania a asi 11 600 tokenov. Bola jediná, ktorá našla skutočnú chybu: časový plán mal prehliadku so sprievodcom, ktorú rozpočet nezahŕňal. Dve kolá to nevyriešili a slučka skončila bez prijatia plánu.

**Na čo sa v tabuľke pozerať.**

- Najprv porovnajte **volania modelu** a **tokeny**. Pri väčšej úlohe sa rozdiely medzi návrhmi zväčšujú.
- Potom čítajte **čo dostanete** a pýtajte sa, čo ste za volania navyše dostali. Viac volaní sa oplatí, len keď je výsledok lepší tak, ako vám záleží.
- Pozerajte sa na poradie. Pri malej úlohe, ako je [krátky text](#/learn/compare-note-three-patterns), stačili lacné návrhy. Mení sa tu najlepšia voľba?

**Ako vybrať.** Otázka sady znie: ktorý by ste vybrali, keď plán pôjde škole? Plán, podľa ktorého sa bude konať, stojí za kontrolu, a tu len slučka s evaluatorom hľadala chyby, ale ukazuje aj to, že kontrola môže problém nájsť, a napriek tomu ho nevyriešiť. Prvý náčrt pre seba takú cenu nestojí.

Vlastné behy porovnáte podľa článku [ako porovnávať behy](#/learn/how-to-compare-runs).

---
title: "Ako čítať porovnanie: plán školského výletu, štyri vzory"
section: orchestration
order: 12.7
summary: Väčšia úloha splnená štyrmi vzormi a ako zistiť, či sa najlepší vzor mení, keď je úloha väčšia.
related: [how-to-compare-runs, sequential-chain, supervisor-and-workers, plan-and-execute, evaluator-loop]
---

Táto úloha je väčšia: **naplánujte jednodňový školský výlet do vedeckého múzea pre 30 študentov, s rozpočtom, časovým plánom a zoznamom rizík.** Časti na sebe závisia. Časový plán mení rozpočet a riziko môže zmeniť časový plán. Otvorte [porovnanie](#/play/compare/trip) a pri čítaní sa pozerajte do tabuľky.

**Sekvenčný reťazec.** Rozpočet, časový plán a riziká sa píšu jedno po druhom. Výsledok je úplný, ale nikto nekontroluje rozpočet voči časovému plánu, takže k sebe časti nemusia sedieť.

**Supervisor a workeri.** Jeden agent rozhoduje, ktorý worker pôjde ďalej, a číta každý výsledok. Časti do seba zapadajú najlepšie, pretože supervisor vidí, čo sa vrátilo. Cenou sú volania: supervisor sa volá po každom workerovi.

**Plan and execute.** Planner najprv napíše kroky a potom ich workeri vykonajú. Plán vidíte pred prácou. Cena je uprostred: jedno volanie plannera a jedno volanie na každý krok.

**Slučka s evaluatorom.** Plán sa napíše, skontroluje podľa kritérií a prepíše. Dáva najčistejší výsledok za najvyššiu cenu.

**Na čo sa v tabuľke pozerať.**

- Najprv porovnajte **volania modelu**. Pri väčšej úlohe sa rozdiely medzi návrhmi zväčšujú.
- Potom sa pozrite, čo ste za volania navyše dostali. Viac volaní sa oplatí, len keď je výsledok lepší tak, ako vám záleží.
- Pozerajte sa na poradie. Pri malej úlohe, ako je [krátky text](#/learn/compare-note-three-patterns), často stačí lacný návrh. Mení sa tu najlepšia voľba?

**Ako vybrať.** Otázka sady znie: ktorý by ste vybrali, keď plán pôjde škole? Plán, podľa ktorého sa bude konať, stojí za kontrolu. Prvý náčrt pre seba nie.

Vlastné behy porovnáte podľa článku [ako porovnávať behy](#/learn/how-to-compare-runs).

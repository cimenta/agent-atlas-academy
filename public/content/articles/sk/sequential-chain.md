---
title: Sekvenčný reťazec
section: orchestration
order: 6
summary: Agenti pracujú jeden po druhom. Každý výsledok vstupuje do ďalšieho agenta.
related: [single-agent, parallel-fan-out-fan-in, what-each-agent-sees]
---

V **sekvenčnom reťazci** tvoria agenti líniu. Prvý skončí a jeho výstup ide druhému a tak ďalej. Typický reťazec je: plán, výskum, analýza, písanie.

**Silné stránky**

- Ľahko sa sleduje: vždy viete, kto pracuje a prečo.
- Každý agent má jednu úzku úlohu a krátke pokyny.
- Ľahko sa testuje a zlepšuje po jednom kroku.

**Slabé stránky**

- Celkový čas je súčtom všetkých krokov.
- Chyba na začiatku reťazca putuje celou cestou nadol.
- Každý agent vidí iba to, čo sa mu odovzdá, takže užitočný detail sa cestou môže stratiť.

Poradie určuje návrh, nie agenti. Reťazec použite, keď má úloha prirodzené etapy, ktoré od seba závisia.

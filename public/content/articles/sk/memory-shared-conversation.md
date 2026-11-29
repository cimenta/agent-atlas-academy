---
title: Pamäť: zdieľaná konverzácia
section: memory
order: 13
summary: Všetky správy idú do jedného rastúceho vlákna, ktoré môže čítať každý agent.
related: [what-each-agent-sees, memory-summaries, tokens-cost-and-time]
---

Pri **zdieľanej konverzácii** sa všetky správy uchovávajú v jednom vlákne a každý agent číta celé vlákno, keď príde na rad.

**Dobré pre**

- Konzistenciu: každý vie, čo bolo povedané a rozhodnuté.
- Ľahké pochopenie a ladenie, pretože vlákno je celý príbeh.

**Na čo si dať pozor**

- Vlákno rastie s každým krokom a pri každom volaní sa posiela celé znova. Cena a čas rastú, ako beh pokračuje.
- Každý model má limit, koľko môže naraz prečítať. Dlhé vlákno ho môže dosiahnuť.
- Nepodstatné staré správy môžu agenta rozptyľovať.
- Všetko citlivé vo vlákne je viditeľné pre každého agenta.

Keď sa vlákno stane príliš veľkým, jednou bežnou odpoveďou je nahradiť staré správy zhrnutím.

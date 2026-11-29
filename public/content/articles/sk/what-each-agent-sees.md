---
title: Čo každý agent vidí
section: memory
order: 11
summary: Agent môže použiť iba informácie, ktoré dostal. Voľba, čo mu dať, je kľúčové rozhodnutie návrhu.
related: [context-window, memory-none, memory-shared-conversation, memory-summaries, information-leaking-between-agents]
---

Agent nevie nič, čo nie je v jeho vstupe. Preto je ústrednou otázkou orchestrácie: **čo má každý agent vidieť?**

Bežné voľby:

- **Celá história** všetkého doterajšieho.
- **Iba handoff**: výstup predchádzajúceho agenta alebo krátka poznámka.
- **Zhrnutie** skorších krokov.
- **Vybrané poznámky** zo zdieľaného zápisníka.

**Viac kontextu** pomáha agentovi zostať konzistentným a neopakovať prácu, ale stojí viac tokenov, môže agenta rozptyľovať a môže odhaliť informácie, ktoré nepotrebuje.

**Menej kontextu** je lacnejšie a sústredenejšie, ale agentovi môže chýbať niečo dôležité.

Keď beh pôjde zle, najprv skontrolujte, čo sa zlyhávajúcemu agentovi skutočne ukázalo. V prehraní kliknite na jeho prvý krok.

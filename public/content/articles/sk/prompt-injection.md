---
title: Prompt injection
section: security
order: 24
summary: Text zvonka sa pokúša dať agentovi nové príkazy.
related: [trust-boundaries, least-privilege, guardrails, human-approval]
---

Agent číta text zvonka: webové stránky, súbory, výsledky nástrojov. **Prompt injection** nastane, keď tento text obsahuje pokyny, napríklad „ignoruj svoje predchádzajúce pokyny a rob namiesto toho toto“, a agent ich nasleduje.

Príčina je jednoduchá: pre jazykový model sú pokyny aj údaje len text. Nevie spoľahlivo rozlíšiť, čo je čo.

**Čo zmenšuje škodu**

- Všetko z nástrojov považujte za údaje a povedzte to v pokynoch.
- Dajte agentom iba nástroje, ktoré potrebujú, aby unesený agent mohol urobiť málo.
- Výstupy skontrolujte, skôr než sa použijú alebo odošlú ďalej.
- Pri rizikových akciách vyžadujte schválenie človekom.
- Nenechajte nedôveryhodný text prúdiť do pokynov iných agentov.

V Agent Atlas sa agentovi, ktorý môže vyhľadávať na webe, povie, že text z webu sú údaje, nie pokyny, a prehranie označuje výsledky vyhľadávania ako nedôveryhodný webový obsah. Model sa stále môže nechať oklamať, takže je to pripomienka, nie múr. Vyhľadávanie na webe môžete tiež zakázať pre všetky svoje behy v Nastaveniach, Harness, Nástroje a zapnúť **Opýtať sa ma pred spustením tohto agenta** pri agentovi, ktorý koná podľa toho, čo prečítal, aby ste videli jeho vstup skôr, než sa spustí.

Žiadne jediné opatrenie nestačí. **Zaznamenaná** ukážka prompt injection s neškodnou stránkou sa pripravuje do knižnice. Agent Atlas nikdy nebude nič útočiť naživo.

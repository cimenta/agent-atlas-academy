---
title: Least privilege
section: security
order: 26
summary: Dajte každému agentovi iba nástroje a informácie, ktoré potrebuje.
related: [tools, tool-permissions-and-sandboxing, prompt-injection]
---

**Least privilege** znamenajú, že agent dostane najmenšiu sadu schopností a najmenej informácií, ktoré mu ešte umožňujú robiť svoju prácu.

Príklady:

- Agent, ktorý zhrňuje, nepotrebuje žiadne nástroje.
- Výskumný agent môže vyhľadávať a čítať stránky, ale nemôže nič písať ani posielať.
- Agent, ktorý vidí nedôveryhodný text z webu, by nemal mať zároveň mocné nástroje.

Prečo to záleží: ak sa agent nechá oklamať, prompt injection alebo vlastnou chybou, škoda sa obmedzí na to, čo smel robiť. Agent, ktorý nemá v rukách nič nebezpečné, nemôže urobiť nič nebezpečné.

Preto je každý nástroj v Agent Atlas prepínačom pri každom agentovi, vypnutým, kým ho nezapnete, a preto žiadny z nich nemôže zmeniť nič mimo aplikácie: vyhľadávanie na webe a nástroje, ktoré niečo vyhľadávajú, iba čítajú, a nástroj poznámok píše iba do zápisníka behu. Keď vyberáte nástroje pre agentov, pri každom sa opýtajte: potrebuje ho tento agent naozaj? Ak nie, odstráňte ho. Nastavenia, Harness, Nástroje majú hlavný prepínač pre vyhľadávanie na webe a jeden pre nástroje aplikácie, ktoré ich vypnú pre každý beh.

---
title: Nástroje
section: tools-and-output
order: 16
summary: Ako agent robí veci okrem písania textu.
related: [tool-permissions-and-sandboxing, least-privilege, prompt-injection]
---

**Nástroj** je funkcia, ktorú aplikácia ponúka agentovi, napríklad „vyhľadaj na webe“ alebo „stiahni túto stránku“.

Ako to funguje:

1. Agent sa rozhodne, že potrebuje nástroj, a napíše **volanie nástroja**: názov nástroja a jeho vstupy.
2. Aplikácia, nie model, nástroj spustí.
3. Výsledok sa pošle agentovi späť ako text.
4. Agent pokračuje s týmto výsledkom.

Model sám nikdy nič nespúšťa. Môže iba požiadať a aplikácia rozhoduje, či a ako to vykoná. Agent je obmedzený na nástroje, ktoré dostal.

Výsledky nástrojov sú **údaje zvonku** agenta. Webová stránka môže byť nesprávna, zastaraná alebo dokonca napísaná tak, aby zavádzala, a rovnako aj zhrnutie z Wikipédie alebo predpoveď. Prehranie označuje výsledky vyhľadávania na webe ako nedôveryhodný obsah z webu.

Agent Atlas má dva druhy nástrojov:

- **Nástroje poskytovateľa.** Vyhľadávanie na webe spúšťa poskytovateľ modelu v rámci volania. Iba číta, stojí malý poplatok a prináša text z webu.
- **Nástroje aplikácie.** Aplikácia ich spúšťa vo vlastnom kóde: kalkulačka, dátum a čas, počítanie textu, Wikipédia, počasie, vyhľadávanie v dokumentoch, ktoré pridáte k behu, a poznámky v zápisníku behu. Hodia sa na to, čo model robí zle (presná aritmetika, počítanie, dnešný dátum) alebo nemôže vedieť (počasie, vaše vlastné dokumenty).

Slučka je tá, ktorá je popísaná vyššie. Keď si model pýta nástroj, jeho odpoveď sa zastaví s dôvodom tool_use; aplikácia nástroj spustí, pridá výsledok ako správu a model zavolá znova, kým neodpovie. Limity ju držia krátku: najviac 5 kôl nástrojov pre jednu odpoveď a predvolene 10 volaní pre jedného agenta. Volanie, ktoré zlyhá, nástroj, ktorý agent nedostal, a volanie nad limit sa všetko vrátia modelu ako text, takže nástroj nikdy nezastaví beh.

Žiadny z nich nemôže nič zmeniť mimo aplikácie. Dva, ktoré volajú inú službu, používajú adresy pevne dané v kóde, zastavia sa po 8 sekundách a odmietnu veľmi dlhú odpoveď a nástroj poznámok píše iba do zápisníka behu.

Na stránke Vytvoriť má každý agent vlastné prepínače v časti Nástroje, takže nástroj dostanú iba agenti, ktorí ho potrebujú. Nastavenia, Harness, Nástroje majú hlavný vypínač pre vyhľadávanie na webe a ďalší pre nástroje aplikácie: keď je jeden vypnutý, žiadny agent tieto nástroje nepoužíva, ani ten, ktorého vlastný prepínač je zapnutý, a prehranie to povie. Knižnica má beh pre každý nástroj, nájdete ich pod štítkom používanie nástrojov.

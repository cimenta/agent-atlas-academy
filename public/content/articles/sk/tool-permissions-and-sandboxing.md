---
title: Oprávnenia nástrojov a izolácia
section: security
order: 27
summary: Obmedziť, čo nástroj dokáže dosiahnuť, nech agent žiada čokoľvek.
related: [tools, least-privilege, guardrails]
---

Model si nástroj iba vyžiada. Aplikácia ho spustí. Tým má aplikácia miesto, kde vynucuje pravidlá, ktoré žiadny šikovný prompt neobíde.

Typické pravidlá:

- **Zoznamy povolených**: kontaktovať sa smú iba schválené stránky alebo služby.
- **Blokované ciele**: súkromné a interné sieťové adresy sa odmietajú, aby sa nástroj nedal oklamať a dosiahnuť miesta, ktoré nemá.
- **Limity času a veľkosti**: nástroj sa po niekoľkých sekundách zastaví a vráti iba obmedzené množstvo textu.
- **Iba na čítanie**: nástroje, ktoré nič nemôžu zmeniť.
- **Izolované prostredie**: spúšťanie rizikového kódu v oddelenom priestore bez prístupu k zvyšku systému.

Nástroje v Agent Atlas to dodržiavajú. Spúšťa ich aplikácia, nie model. Dva, ktoré volajú inú službu, Wikipédia a počasie, majú adresy pevne v kóde, takže model nemôže poslať volanie nikam inam; volanie sa po 8 sekundách zastaví, odpoveď nad 300000 znakov sa odmietne a miesto alebo dotaz sa najprv skontroluje. Kalkulačka má vlastný malý syntaktický analyzátor a nikdy nespúšťa text ako kód. Hľadanie v dokumentoch sa pozerá iba na text, ktorý ste do behu pridali, a nástroj poznámok píše iba do zápisníka behu. Zásada je dať pravidlo do kódu, ktorý nástroj spúšťa, nie do pokynov, ktoré sa agent žiada dodržiavať.

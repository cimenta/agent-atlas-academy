---
title: Self-critique
section: tools-and-output
order: 18
summary: Agent skontroluje prácu, vlastnú alebo iného agenta, a poukáže na problémy.
related: [evaluator-loop, guardrails]
---

Pri **self-critique** sa agent požiada, aby posúdil kus práce podľa kritérií a vypísal, čo je nesprávne alebo chýba. Práca môže byť jeho vlastný skorší návrh alebo výstup iného agenta.

**Prečo to pomáha**

- Modely často nájdu chyby v hotovom texte, ktorým sa pri písaní nevyhli.
- Konkrétna spätná väzba dáva ďalšej revízii niečo, na čo môže reagovať.

**Obmedzenia**

- Ten istý model môže mať rovnaké slepé miesta, takže si nemusí všimnúť rovnaký druh chyby.
- Kritika požadovaná vágne („je to dobré?“) má sklon schváliť všetko.
- Každá kontrola je ďalšie volanie, ktoré stojí čas a tokeny.

V Agent Atlas to môžete vyskúšať na stránke Vytvoriť. V slučke s evaluatorom zapnite **Pisateľ posudzuje svoj vlastný návrh**. Evaluator odpadne, pisateľ napíše návrh, potom odpovie druhýkrát ako vlastný sudca podľa vašich kritérií a prepíše ho, ak nie je spokojný. Je to lacnejšie než osobitný evaluator, ale prehranie je dobré miesto, kde vidieť, ako často model prijme svoj vlastný text. Vypnutím vrátite evaluatora a porovnajte oba behy.

Lepšie výsledky zvyčajne prinášajú jasné kritériá, osobitná rola kontrolóra a, keď sa dá, overovanie faktov voči zdroju namiesto samotného pýtania sa na názor.

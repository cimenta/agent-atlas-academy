---
title: Pokyny agenta
section: basics
order: 1.4
summary: Rola a pravidlá, ktoré agentovi dáte. Rovnaký model, iné pokyny, iná práca.
related: [what-is-an-agent, agent-loop, what-each-agent-sees, prompt-injection]
---

Dvaja agenti môžu používať ten istý model a správať sa veľmi odlišne. Odlišujú ich **pokyny**: text, ktorý agentovi hovorí, kto je, čo má robiť a ako odpovedať.

**Čo obsahujú dobré pokyny**

- **Rolu**: „Si dôsledný výskumník.“
- **Prácu**: za čo je tento agent zodpovedný a za čo nie.
- **Tvar odpovede**: zoznam, tri krátke odseky, tabuľka, verdikt.
- **Pravidlá**: čomu sa vyhnúť, čo robiť, keď niečo chýba, kedy povedať, že nevie.

Krátke a konkrétne poráža dlhé a vágne. Jeden agent s jednou úzkou prácou potrebuje málo slov a to je jeden z dôvodov, prečo úlohu rozdeliť medzi agentov.

**Pokyny nie sú úloha**

**Úloha** je to, o čo žiadate v tomto behu. **Pokyny** patria agentovi a zostávajú rovnaké bez ohľadu na úlohu. V reťazi pokyny pisateľa hovoria, ako písať; úloha hovorí, o čom písať.

**Čo agent nevie**

Agent pozná iba svoje pokyny a to, čo dostane pre daný krok. Nevie, čo bolo povedané ostatným agentom, prečo je v návrhu, ani čo sa stalo predtým, pokiaľ sa mu to nepodá. Ak agent potrebuje niečo vedieť, dajte to do jeho pokynov alebo vstupu.

**Pokyny možno napadnúť**

Text, ktorý sa k agentovi dostane zvonku, napríklad webová stránka, sa mu môže pokúsiť dať nové rozkazy. Pokyny by mali hovoriť, že text z nástrojov sú údaje, a aplikácia by nemala nechať nedôveryhodný text prúdiť do pokynov iných agentov. Pozrite si [prompt injection](#/learn/prompt-injection).

**V Agent Atlas**

- Na stránke Vytvoriť každý agent vo vzore začína s pokynmi vhodnými pre jeho prácu. **Voľný agent** je na vás: vyberte ho a pokyny napíšte sami.
- Agentovi, ktorý môže vyhľadávať na webe, aplikácia tiež hovorí, že text z webu sú údaje a nie pokyny. Je to pevné pravidlo a nedá sa vypnúť.
- V prehraní otvorte agenta a prečítajte si, čo dostal pri každom kroku. Keď výsledok vyzerá zle, príčina je často v pokynoch: niečo bolo nejasné, chýbalo, alebo odporovalo inému agentovi.

Zmeňte pokyny jedného agenta, spustite tú istú úlohu znova a porovnajte oba behy. Je to najrýchlejší spôsob, ako vidieť, koľko z výsledku pochádza z modelu a koľko zo slov.

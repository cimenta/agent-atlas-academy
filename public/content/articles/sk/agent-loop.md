---
title: Slučka agenta
section: basics
order: 1.2
summary: Jedno kolo za druhým: model číta, koná, prečíta výsledok a opakuje, kým nie je hotový alebo ho nezastaví limit.
related: [what-is-an-agent, tools, budgets-and-stop-conditions, tokens-cost-and-time]
---

Agent neodpovedá iba raz. Pracuje v **slučke** a každé kolo slučky je **krok**.

**Jeden krok**

1. Aplikácia pošle modelu jeho pokyny a to, čo zatiaľ potrebuje vedieť.
2. Model odpovie. Odpoveď je buď **konečný text**, alebo **žiadosť o nástroj**, napríklad o vyhľadávanie na webe.
3. Ak si pýtal nástroj, aplikácia ho spustí a pridá výsledok k tomu, čo model prečíta nabudúce. Slučka ide znova.
4. Ak napísal konečný text, agent je hotový a jeho odpoveď ide ďalšiemu agentovi alebo vám.

Model sám nikdy nič nespúšťa. Iba vytvára text a aplikácia rozhoduje, čo s ním urobí. Preto môže aplikácia počítať kroky a slučku zastaviť.

**Prečo slučka záleží**

- **Každý krok je volanie modelu.** Trvá čas, stojí tokeny a znovu posiela to, čo musí model čítať. Beh s mnohými agentmi a mnohými krokmi rýchlo narastie.
- **Model rozhoduje, kedy je hotový.** Niekedy sa nerozhodne nikdy: stále hľadá alebo stále prepisuje. Slučka bez limitu môže bežať donekonečna, takže každá slučka potrebuje podmienku zastavenia zvonku.
- **Zlyhaný krok sa dá skúsiť znova.** Ak je poskytovateľ zaneprázdnený, ten istý krok sa pošle ešte raz. Každý pokus sa tiež počíta ako krok.

**V Agent Atlas**

- Limit **Maximum krokov** počíta každé volanie modelu každého agenta v behu vrátane pokusov po zlyhaní. Beh sa pri tomto čísle zastaví a prehranie povie, ktorý limit to urobil.
- V prehraní sú kroky vybraného agenta uvedené jeden po druhom: volanie modelu, vyhľadávanie na webe, opakovanie. Kliknutím na krok si prečítate presnú správu.
- [Laboratórium harnessu](#/learn/lab) prehrá zaznamenaný beh proti limitom, ktoré nastavíte, a ukáže, pri ktorom kroku by sa beh zastavil.

Keď sa čudujete, prečo bol beh pomalý alebo drahý, najprv spočítajte jeho kroky. Povedia vám viac než počet agentov.

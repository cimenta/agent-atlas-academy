---
title: Context window
section: memory
order: 10.9
summary: Koľko textu model prečíta v jednom volaní a prečo sa dlhý beh stáva pomalším a drahším.
related: [what-each-agent-sees, memory-shared-conversation, memory-summaries, tokens-cost-and-time]
---

Model si medzi volaniami nič nepamätá. Zakaždým, keď agent urobí krok, aplikácia mu pošle všetko, čo by mal vedieť, ako jeden blok textu. Najviac textu, ktorý model prijme v jednom volaní, je jeho **context window**.

**Čo ide do okna**

- **Pokyny** agenta.
- **Úloha** a **vstup** pre tento krok, napríklad odpoveď predchádzajúceho agenta.
- Výsledky **nástrojov**, napríklad výsledky vyhľadávania.
- Všetko zo skorších krokov, čo sa návrh rozhodne poslať znova.
- Miesto pre **odpoveď**, ktorá sa tiež počíta do okna.

Ak sa text nezmestí, treba ho skrátiť, zhrnúť alebo vynechať, inak volanie zlyhá.

**Prečo to záleží**

- **Posiela sa znova pri každom kroku.** To, čo plní okno, sa platí ako vstup znova pri každom kroku. V dlhom behu s rastúcou konverzáciou cena rastie rýchlejšie než počet krokov.
- **Väčšie nie je vždy lepšie.** Model, ktorému dáte veľa textu, môže stratiť detail uprostred alebo sledovať nesprávnu časť. Poslať menej, ale správnu časť, často funguje lepšie.
- **Rôzne modely majú rôzne veľké okná** a poskytovatelia ich často menia, preto tento článok neuvádza čísla.

**Ako ho návrhy udržiavajú malé**

- Dajte každému agentovi iba to, čo potrebuje. Pozrite si [čo každý agent vidí](#/learn/what-each-agent-sees).
- Odovzdajte krátky výsledok namiesto celého textu.
- Nahraďte staré správy zhrnutím. Pozrite si [pamäť: zhrnutia](#/learn/memory-summaries).

**V Agent Atlas**

- Tokeny každého kroku sú ukázané v prehraní, takže vidíte, ako vstup rastie z kroku na krok.
- **Veľkosť handoffu** v Nastaveniach, Harness skracuje, čo jeden agent odovzdáva ďalšiemu, aby dlhá odpoveď nezaplnila okno ďalšieho agenta. Ďalší agent sa dozvie, že text bol skrátený, a prehranie uchová celú odpoveď.
- **Maximum tokenov na beh** a **tokeny jednej odpovede** obmedzujú celkový súčet a najdlhšiu jednotlivú odpoveď.
- Agent Atlas staré správy nezhŕňa. Každý agent dostane vstup, ktorý definuje jeho vzor, preto debata, kde všetci čítajú celú doterajšiu konverzáciu, stojí viac než reťaz.

Keď beh stojí viac, než ste čakali, pozrite sa na vstup neskorých krokov. Tam sa okno zvyčajne zaplnilo. Ukazuje to karta **Kontext** v prehraní: pre každé volanie modelu vybraného agenta vstupné tokeny a z čoho pozostávali (pokyny, úloha, čo odovzdali iní agenti, jeho vlastné skoršie správy). Karta Štatistiky ukazuje kontext každého volania v poradí, takže vidíte, ako rastie.

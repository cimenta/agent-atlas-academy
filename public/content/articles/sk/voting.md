---
title: Hlasovanie
section: orchestration
order: 12
summary: Viacerí agenti odpovedajú na tú istú úlohu sami. Spočítanie určí odpoveď, na ktorej sa zhodne väčšina.
related: [parallel-fan-out-fan-in, debate, evaluator-loop, router]
---

Pri **hlasovaní** viacerí agenti, **hlasujúci**, odpovedajú na tú istú úlohu, každý sám. Nikdy nevidia odpovede ostatných. Agent **sčítač** potom prečíta všetky odpovede, nájde tie, ktoré sa zhodujú, a dá odpoveď, ku ktorej dospela väčšina. Táto odpoveď je výsledok.

**Silné stránky**

- Jedna odpoveď môže byť náhodou zlá. Keď sa zhoduje viac nezávislých odpovedí, náhodná chyba je nepravdepodobná.
- Zhoda je signál dôvery. Keď sa hlasujúci líšia, aj to je signál: úloha môže byť nejasná alebo ťažká.
- Zlepšuje spoľahlivosť bez toho, aby musel byť niektorý agent lepší než ostatní.

**Slabé stránky**

- Stojí toľko odpovedí, koľko je hlasujúcich, plus sčítač.
- **Väčšina nie je pravda.** Hlasujúci z toho istého modelu majú rovnaké slepé miesta a môžu sa zhodnúť na tej istej chybe. Použitie rôznych modelov robí ich chyby menej podobnými.
- Sčítač je tiež agent. Posudzuje, čo je rovnaká odpoveď, a môže sa mýliť.

V Agent Atlas stavíte hlasovanie na stránke Vytvoriť: jeden **Sčítač** (pridá sa vám) a troch až piatich hlasujúcich ľubovoľného typu. Nakreslíte šípku od každého hlasujúceho k sčítaču. Každý hlasujúci dostane iba úlohu a pracuje súčasne s ostatnými. Sčítač odpovedá v pevnej forme JSON s odpoveďou, id hlasujúcich, ktorí sa zhodujú, a krátkou poznámkou o tom, čo sa líši, a program ju číta. Ak odpoveď nie je platná, sčítač sa opýta ešte raz a druhá zlá odpoveď beh zlyhá.

Prehranie ukazuje, kto sa zhodol: hlasujúci, ktorí sa zhodujú, majú šípku rozsvietenú, ten, ktorý sa líši, je prerušovaný a stlmený, a sčítač ukazuje počet, napríklad 3 zo 4. Ak sa zhoduje polovica hlasujúcich alebo menej, upozornenie hovorí, že **nie je väčšina**. Výsledok je stále voľba sčítača, preto s ním zaobchádzajte opatrne.

Beh sa končí jedným z troch spôsobov: sčítač **rozhodne** (jeho odpoveď je výsledok, s väčšinou alebo bez nej), **limit** zastaví beh skôr, než sčítač rozhodne (nie je žiadny výsledok), alebo beh **zlyhá**.

V porovnaní s [paralelnou prácou](#/learn/parallel-fan-out-fan-in) robí každý hlasujúci celú prácu a nikto nerobí časť. V porovnaní s [debatou](#/learn/debate) hlasujúci nikdy nečítajú jeden druhého. V porovnaní so [slučkou evaluatora](#/learn/evaluator-loop) hlasovanie iba porovnáva odpovede a nezlepšuje ich. V porovnaní so [routerom](#/learn/router) pracujú všetci agenti, nie jeden.

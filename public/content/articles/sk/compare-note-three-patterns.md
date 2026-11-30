---
title: "Ako čítať porovnanie: krátky text, tri vzory"
section: orchestration
order: 12.6
summary: Jedna malá úloha splnená sekvenčným reťazcom, routerom a slučkou s evaluatorom a ako čítať, koľko ktorá varianta stála a čo dala.
related: [how-to-compare-runs, sequential-chain, router, evaluator-loop]
---

Úloha je zámerne malá: **napíšte krátky text, ktorý vysvetľuje, čo je správca hesiel.** Rovnakú úlohu robia tri návrhy, takže každý rozdiel, ktorý uvidíte, pochádza zo vzoru, a nie z úlohy. Otvorte [porovnanie](#/play/compare/note) a pri čítaní sa pozerajte do tabuľky.

**Sekvenčný reťazec.** Agenti pracujú jeden po druhom a každý vie len to, čo mu odovzdal ten pred ním. Pozrite sa na počet volaní modelu: je to jedno na agenta a nič viac. Výsledok nikto nekontroluje, takže text je taký dobrý, aký bol prvý pokus.

**Router.** Jeden agent prečíta úlohu a vyberie, ktorý expert odpovie. Býva najlacnejší z troch, pretože pracuje len jeden expert. Router odpoveď potom nekontroluje, takže slabá odpoveď ide rovno von.

**Slučka s evaluatorom.** Pisateľ napíše návrh, evaluator ho posúdi podľa kritérií a pisateľ ho prepisuje, kým nie je prijatý alebo nedôjdu kolá. Pozrite sa na volania a tokeny: každé kolo stojí dve volania, takže táto varianta stojí niekoľkokrát viac. To je cena za skontrolovaný výsledok.

**Na čo sa v tabuľke pozerať.**

- **Volania modelu a tokeny** ukazujú prácu. Čas a cena z nich vychádzajú.
- **Agenti** ukazujú, koľko rolí sa zúčastnilo, nie koľko urobila každá z nich.
- Čísla patria k týmto nahraným behom. Iný deň, iný model alebo iná úloha dajú iné čísla, ale poradie variantov býva rovnaké.

**Ako vybrať.** Otázka sady znie: ktorý by ste vybrali pre text, ktorý pôjde zákazníkom? Keď je zlá alebo nedbalá veta drahá, extra cena slučky sa oplatí. Na rýchly koncept, ktorý si prečítate sami, stačia lacné varianty.

Ak chcete porovnať vlastné behy, označte v Knižnici dva až štyri z nich, ako opisuje článok [ako porovnávať behy](#/learn/how-to-compare-runs).

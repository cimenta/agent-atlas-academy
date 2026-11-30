---
title: "Ako čítať porovnanie: krátky text, tri vzory"
section: orchestration
order: 12.6
summary: Jedna malá úloha splnená sekvenčným reťazcom, routerom a slučkou s evaluatorom a ako čítať, koľko ktorá varianta stála a čo dala.
related: [how-to-compare-runs, sequential-chain, router, evaluator-loop]
---

Úloha je zámerne malá: **napíšte krátky text, ktorý vysvetľuje, čo je správca hesiel.** Rovnakú úlohu robia tri návrhy na rovnakom modeli, takže každý rozdiel, ktorý uvidíte, pochádza zo vzoru, a nie z úlohy. Otvorte [porovnanie](#/play/compare/note) a pri čítaní sa pozerajte do tabuľky.

**Sekvenčný reťazec.** Planner, výskumník a pisateľ pracujú jeden po druhom a každý vie len to, čo mu odovzdal ten pred ním. Stálo to 3 volania modelu a asi 2 500 tokenov. Výsledok nikto nekontroluje, takže text je taký dobrý, aký bol prvý pokus. Tu vyšiel na asi 190 slov, čo nie je veľmi krátke.

**Router.** Jeden agent prečíta úlohu a vyberie, ktorý z dvoch expertov odpovie. Bol najlacnejší z troch: 2 volania a asi 1 300 tokenov, pretože pracuje len jeden expert. Router odpoveď potom nekontroluje a odpoveď mala asi 200 slov.

**Slučka s evaluatorom.** Pisateľ napíše návrh, evaluator ho posúdi podľa štyroch kritérií (správne, najviac 120 slov, bez žargónu, jeden príklad z bežného života) a pisateľ ho prepisuje, kým nie je prijatý alebo nedôjdu kolá. Stálo to 4 volania a asi 5 000 tokenov, zhruba štyrikrát viac ako router. Po dvoch kolách mal text stále asi 160 slov, nad limitom, a slučka skončila bez prijatia. Kontrola výsledok nezaručí.

**Na čo sa v tabuľke pozerať.**

- **Volania modelu a tokeny** ukazujú prácu. Čas a cena z nich vychádzajú.
- **Agenti** ukazujú, koľko rolí sa zúčastnilo, nie koľko urobila každá z nich.
- **Čo dostanete** hovorí, čo z toho vyšlo. Čítajte to vedľa čísel, pretože najlacnejší riadok nie je vždy najlepší.
- Čísla patria k týmto nahraným behom. Iný deň, iný model alebo iná úloha dajú iné čísla.

**Ako vybrať.** Otázka sady znie: ktorý by ste vybrali pre text, ktorý pôjde zákazníkom? Keď je zlá alebo nedbalá veta drahá, kontrola sa za svoju cenu oplatí, ale pozrite sa, čo kontrola žiadala: tu dvakrát žiadala kratší text a nedostala ho. Na rýchly koncept, ktorý si prečítate sami, stačia lacné varianty.

Ak chcete porovnať vlastné behy, označte v Knižnici dva až štyri z nich, ako popisuje článok [ako porovnávať behy](#/learn/how-to-compare-runs).

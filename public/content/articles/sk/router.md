---
title: Router
section: orchestration
order: 11
summary: Jeden agent prečíta úlohu a raz vyberie jedného špecialistu. Špecialista odpovie.
related: [handoff, supervisor-and-workers, parallel-fan-out-fan-in, what-each-agent-sees]
---

**Router** prečíta úlohu a vyberie jedného **špecialistu**, ktorý na ňu odpovie. Tento špecialista na úlohe pracuje a jeho odpoveď je výsledok. Router vyberá raz. Odpoveď nevidí a nič sa mu nevracia.

**Silné stránky**

- Cesta závisí od vstupu: otázka o fakturácii a technická otázka sa dostanú k iným špecialistom.
- Je lacný. Dve volania, nech je špecialistov koľkokoľvek, pretože pracuje iba vybraný.
- Každý špecialista sa môže ladiť na jeden druh úlohy.

**Slabé stránky**

- Jedna voľba na základe málo informácií. Nejasný popis špecialistu dá slabú voľbu.
- Žiadna druhá šanca. Nesprávna cesta stále dá odpoveď a nikto si nevšimne, že prišla od nesprávneho špecialistu.
- Router musí niekoho vybrať. Skutočný systém pridáva záložného špecialistu, kontrolu, ako si je router istý, alebo prehodnotenie odpovede.

V Agent Atlas router stavíte na stránke Vytvoriť: jeden **Router** (pridá sa vám) a dvaja až šiesti špecialisti. Nakreslíte šípku od routeru ku každému špecialistovi, ktorého môže vybrať. Router odpovedá v pevnej forme JSON s id špecialistu a krátkym dôvodom a program ju číta. Ak odpoveď nie je platná, router sa opýta ešte raz a druhá zlá odpoveď beh zlyhá.

**Špecialista dostane iba úlohu.** Router odovzdáva voľbu, nie poznámku. Prehranie ukazuje dôvod, ktorý router uviedol, a špecialisti, ktorí neboli vybraní, hovoria „nevolaný“.

Beh skončí jedným z troch spôsobov: vybraný špecialista **odpovie** (jeho odpoveď je výsledok), **limit** zastaví beh skôr, než špecialista odpovie (nie je žiadny výsledok), alebo beh **zlyhá**.

V porovnaní s [handoffom](#/learn/handoff) router rozhoduje raz a práca sa ďalej nepresúva. V porovnaní so [supervisorom](#/learn/supervisor-and-workers) sa mu nevracia žiadny výsledok. V porovnaní s [paralelnou prácou](#/learn/parallel-fan-out-fan-in) pracuje iba jeden špecialista.

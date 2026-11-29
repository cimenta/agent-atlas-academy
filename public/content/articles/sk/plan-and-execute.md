---
title: Plan-and-execute
section: orchestration
order: 12.4
summary: Planner raz napíše plán krokov a executor tieto kroky plní jeden po druhom.
related: [map-reduce, handoff, evaluator-loop, budgets-and-stop-conditions]
---

Pri **plan-and-execute** agent **planner** raz napíše plán o dvoch až šiestich krokoch. **Executor** potom plní kroky jeden po druhom. Každý krok vidí plán a výsledky skorších krokov a posledný krok je odpoveď.

**Silné stránky**

- Plán je viditeľný od začiatku a ukazuje, ako ďaleko beh je.
- Executor robí vždy jednu malú vec a nemusí držať v hlave celú prácu.
- Plán sa robí raz, takže beh nebludí.

**Slabé stránky**

- **Plán sa počas behu nikdy nemení.** Ak krok 2 ukáže, že plán bol zlý, ďalšie kroky ho aj tak sledujú.
- Stojí jednu odpoveď za plán a jednu za každý krok a každý krok číta skoršie výsledky, takže neskoršie kroky stoja viac.
- Planner je tiež agent. Slabý plán dá slabý beh.

V Agent Atlas stavíte plan-and-execute na stránke Vytvoriť s jedným plannerom a jedným executorom spojenými šípkou. Executor je jeden box s odznakom a prerušovanou šípkou, ktorá ukazuje, že sa opakuje. Za behu sa spustí raz pre každý krok, ako Executor 1, Executor 2 a tak ďalej, a prehranie ukazuje plán s každým krokom označeným ako hotový, prebiehajúci alebo čakajúci. Planner odpovedá v pevnej forme JSON, zoznamom dvoch až šiestich krokov, a program ju číta. Ak odpoveď nie je platná, planner sa opýta ešte raz a druhá zlá odpoveď beh zlyhá.

Ak limit zastaví beh, výsledkom je text posledného dokončeného kroku. Ak sa zastaví skôr, než je hotový prvý krok, nie je žiadny výsledok.

V porovnaní s [map-reduce](#/learn/map-reduce) kroky závisia jeden od druhého a bežia v poradí. V porovnaní s [handoffom](#/learn/handoff) nikto počas behu nerozhoduje, kto ide ďalej, pretože plán je pevný pred prvým krokom. V porovnaní so [slučkou evaluatora](#/learn/evaluator-loop) nič nekontroluje prácu. Executor iba plní plán.

---
title: Slučka evaluatora
section: orchestration
order: 10
summary: Pisateľ napíše návrh, evaluator ho posúdi podľa vašich kritérií a pisateľ ho prepracuje, kým nie je návrh prijatý alebo sa minú kolá.
related: [self-critique, budgets-and-stop-conditions, supervisor-and-workers, debate]
---

V **slučke evaluatora** jeden agent, **pisateľ**, vytvorí návrh a iný agent, **evaluator**, ho posúdi podľa **kritérií**, ktoré napíšete. Ak návrh nie je dosť dobrý, spätná väzba evaluatora ide späť pisateľovi, ktorý ho prepracuje. Slučka skončí, keď evaluator návrh prijme alebo sa minú kolá.

**Silné stránky**

- Často zlepší kvalitu bez väčšieho modelu.
- Kritériá sú výslovné, takže vidíte, prečo bol návrh vrátený.

**Slabé stránky**

- Každé kolo stojí čas a tokeny a cena sa s každým kolom mierne zvyšuje, pretože každý agent si drží vlastnú konverzáciu.
- Zhovievavý evaluator prijme slabé návrhy. Prísny nikdy neprijme.
- Pisateľ môže zmeniť veci, ktoré už boli správne.
- Obaja agenti sú modely. Evaluator, ktorý posudzuje podľa nejasných kritérií, iba hádá.

V Agent Atlas slučku stavíte na stránke Vytvoriť: jeden pisateľ, jeden evaluator a návrh pisateľa ide evaluatorovi. Kritériá píšete v nastaveniach evaluatora (je tam vyplnený príklad) a nastavíte kolá, od 1 do 4. Jedno kolo je jeden návrh a jeden verdikt.

Evaluator odpovedá v pevnej forme, buď prijať, alebo prepracovať so spätnou väzbou. Túto odpoveď číta program. Model nerozhoduje, kedy sa beh zastaví: program návrh prijme alebo slučku ukončí po poslednom kole. Ak odpoveď nie je v správnej forme, evaluator sa opýta ešte raz a druhá zlá odpoveď beh zlyhá.

Slučka môže skončiť tromi spôsobmi a prehranie a karta Výsledok povedia, ktorým:

- **Prijaté** v kole N. Tento návrh je výsledok.
- **Neprijaté: kolá sa minuli.** Evaluator aj po poslednom kole žiadal zmeny. Výsledkom je posledný návrh a je označený ako neprijatý. Slučka nezaručuje dobrú odpoveď.
- **Zastavené limitom.** Limit behu (kroky, tokeny, cena, opakované odpovede alebo limit jedného agenta) ukončil beh. Výsledkom je posledný návrh a uvádza sa, či ho evaluator už posúdil.

Kritériá rozhodujú, ako dobre to funguje. „Dobré“ je príliš vágne a evaluator prijme takmer čokoľvek. „Najviac 120 slov, jeden konkrétny príklad, každý dátum správny“ sa dá skontrolovať. Kritériá, ktoré nemôže splniť žiadny návrh, dajú slučku, ktorá nikdy neprijme a vždy minie všetky kolá. Vytvoriť vás upozorní, keď nenapíšete žiadne kritériá. Keďže každé kolo stojí kroky, upozorní aj vtedy, keď sú limity behu príliš nízke pre zvolené kolá. Dobrý evaluator dáva konkrétnu spätnú väzbu („druhý dátum je zlý“), nielen skóre.

Slučku evaluatora použite, keď viete povedať, ako vyzerá dobrý výsledok. [Debatu](#/learn/debate) použite, keď otázka nemá jedinú správnu odpoveď, a [supervisora](#/learn/supervisor-and-workers), keď kroky nie sú vopred známe. Limity nájdete v článku [rozpočty a podmienky zastavenia](#/learn/budgets-and-stop-conditions).

---
title: Opakovania a chyby
section: control-and-cost
order: 23
summary: Volania zlyhávajú. Dobrá orchestrácia s tým počíta.
related: [budgets-and-stop-conditions, structured-output, parallel-fan-out-fan-in, harness]
---

V behu sa môže pokaziť veľa vecí: poskytovateľ je zaneprázdnený, vypadne sieť, požiadavke vyprší čas, nástroj zlyhá alebo model vráti odpoveď v nesprávnom formáte.

Bežné reakcie:

- **Zopakovať** po krátkom čakaní. Opraví to dočasné problémy, ale iba obmedzený početkrát.
- **Zopakovať so spätnou väzbou**: poslať chybu späť agentovi, aby mohol opraviť formát.
- **Prejsť na záložný** model alebo iný postup.
- **Zastaviť** a jasne oznámiť, čo zlyhalo.

Záleží na dvoch pravidlách. Po prvé, každá slučka opakovania potrebuje limit, inak sa jedno zlyhanie môže zmeniť na nekonečnú, drahú slučku. Po druhé, chyby by mali byť viditeľné. Tiché opakovania skrývajú, prečo bol beh pomalý alebo drahý.

Harness môže tiež prejsť na iný model, keď jeden stále zlyháva. V Agent Atlas je to nastavenie Záložný model: môže navrhnúť iný model toho istého poskytovateľa pre Zopakovať alebo na neho raz automaticky prepnúť. Záloha je vždy model, ku ktorému máte kľúč, a prehranie ukazuje, kedy sa to stalo.

V prehraní sa upozornenia a chyby zobrazujú ako samostatné kroky, takže vidíte presne, kde sa beh trápil.

Pri vašich vlastných behoch agent, ktorý zlyhá, ukazuje červené tlačidlo **Zopakovať**. Zopakovať pokračuje v behu od tohto agenta: agenti, ktorí skončili, si ponechajú svoje odpovede a znova sa za ne neplatí. Šípka vedľa neho uvádza modely, takže môžete skúsiť s iným, keď je model zaneprázdnený. Pod zoznamom **Použiť aktuálne limity z Nastavení** určuje, či zopakovanie beží s limitmi, ktoré máte teraz v Nastaveniach (predvolene), alebo s limitmi, ktoré mal beh. **podrobnosti o limitoch** zobrazia obe vedľa seba a upozornia, keď by limity z Nastavení pravdepodobne zastavili beh, kým skončí.

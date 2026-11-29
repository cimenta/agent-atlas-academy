---
title: Štruktúrovaný výstup
section: tools-and-output
order: 17
summary: Požiadať agenta, aby odpovedal v pevnom formáte, na ktorý sa môže ďalší krok spoľahnúť.
related: [guardrails, retries-and-errors, sequential-chain]
---

Keď odpoveď jedného agenta číta programový kód alebo iný agent, ktorý očakáva určité rozloženie, voľný text je riskantný. **Štruktúrovaný výstup** znamená požiadať o odpoveď v pevnom tvare, napríklad JSON s pomenovanými poľami: `title`, `claims`, `sources`.

**Prečo to pomáha**

- Ďalší krok si môže vybrať presne to pole, ktoré potrebuje.
- Tvar sa dá kontrolovať automaticky.
- Handoffy medzi agentmi sú jasnejšie.

**Tri spôsoby, ako získať tvar, a čo stoja**

1. **Požiadať v prompte.** Agentovi poviete polia. Nestojí to nič, ale model môže stále nejaké pole vynechať alebo pridať text navyše. V Agent Atlas je to karta Formát agenta.
2. **Skontrolovať a opraviť.** Harness prečíta odpoveď, skontroluje každé pole a jeho typ a ak je niečo zle, pošle jednu opravnú správu, ktorá pomenuje problémy. Druhé zlyhanie ukončí agenta chybou. Stojí to jedno ďalšie volanie modelu, keď je oprava potrebná. Prehranie ukazuje každú kontrolu ako fajku alebo krížik.
3. **Vynútiť u poskytovateľa.** Niektorým poskytovateľom možno povedať schému odpovede a potom ju dodržia. Oprava je potom zriedkavá, ale nie každý model to skombinuje s každým nástrojom (napríklad s vyhľadávaním na webe), preto sa to nepoužíva pri agentovi, ktorý vyhľadáva. V Agent Atlas je to nastavenie Vynútenie formátu v harnessu.

**Na čo si dať pozor**

- Platný formát neznamená, že obsah je pravdivý. Fakty kontrolujte osobitne.
- Každá kontrola a oprava je volanie modelu, takže sa prejaví v cene. Čo sa stane, keď volania zlyhávajú, nájdete v článku [opakovania a chyby](#/learn/retries-and-errors) a kontroly samotného obsahu v článku [guardrails](#/learn/guardrails).

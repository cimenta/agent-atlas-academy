---
title: Rozpočty a podmienky zastavenia
section: control-and-cost
order: 21
summary: Limity, ktoré ukončia beh skôr, než zbytočne spotrebuje čas alebo peniaze.
related: [evaluator-loop, supervisor-and-workers, tokens-cost-and-time, retries-and-errors, harness]
---

Slučka agenta sama rozhoduje, kedy je hotová, a niekedy sa nerozhodne nikdy. **Podmienka zastavenia** ukončí beh z dôvodu, ktorý nezávisí od úsudku agenta.

Typické limity:

- **Kolá**: najväčší počet krokov alebo slučiek.
- **Tokeny**: najväčšie množstvo spracovaného textu.
- **Čas**: najdlhšie trvanie.
- **Volania nástrojov**: napríklad najviac niekoľko vyhľadávaní na webe.

Dobrý beh sa tiež zastaví čisto. Mal by zachovať, čo už bolo hotové, a povedať, prečo sa zastavil, namiesto toho, aby zmizol.

V Agent Atlas je každý beh obmedzený a časový limit je 270 sekúnd. Beh, ktorý narazí na limit, je označený ako zastavený a dokončená časť sa dá stále prehrať. Tieto limity udržujú aj vzdelávací charakter aplikácie: je určená na malé pokusy, nie na skutočnú prácu.

Okrem limitov celého behu má Agent Atlas ešte niekoľko podmienok zastavenia. Nastavenia, Harness majú **strop ceny**, ktorý zastaví beh, keď jeho odhadovaná cena prekročí sumu, a **opakované odpovede**, ktoré zastavia beh, keď ten istý agent dáva stále tú istú odpoveď. Na stránke Vytvoriť môže mať jeden agent vlastné limity a vyberáte, či sa beh na nich zastaví, alebo agent odovzdá, čo napísal. Beh, ktorý čaká na vaše schválenie, hodiny nezastavia, pretože čakanie sa nepočíta do časového limitu.

Vytvoriť vás pred spustením upozorní, keď návrh pravdepodobne dosiahne limit. Ak chcete vidieť, kde by limit prerušil zaznamenaný beh, bez toho, aby ste niečo minuli, použite [laboratórium harnessu](#/learn/lab).

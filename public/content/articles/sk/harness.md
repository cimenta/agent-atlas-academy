---
title: Čo je harness?
section: control-and-cost
order: 31
summary: Všetko okolo modelu, čo drží beh bezpečný, ohraničený a obnoviteľný.
related: [budgets-and-stop-conditions, retries-and-errors, api-keys-and-secrets, least-privilege]
---

Jazykový model robí iba jednu vec: číta text a píše text. Všetko ostatné, čo robí agenta použiteľným, je postavené **okolo** neho. Tento okolitý kód sa nazýva **harness** (angl. harness). Slovo pochádza z postroja koňa alebo z testovacieho postroja: výstroj, ktorá umožní mocnej veci robiť užitočnú prácu bez toho, aby ušla.

Dobrý obraz je auto. Model je motor. Harness je riadenie, brzdy, bezpečnostný pás a ukazovateľ paliva.

Čo harness zvyčajne obsahuje:

- **Slučku**: opýtať sa modelu, prečítať odpoveď, spustiť nástroj, ak si ho pýtal, opýtať sa znova.
- **Limity**: najväčší počet krokov, tokenov a vyhľadávaní, aby beh nemohol ísť donekonečna.
- **Hodiny**: celkový čas a čas čakania na každú odpoveď.
- **Opakovania**: čo robiť, keď volanie zlyhá alebo je poskytovateľ zaneprázdnený.
- **Oprávnenia**: ktoré nástroje agent smie používať a čo každý nástroj dosiahne.
- **Správu kľúčov**: kde žije tajný kľúč a kto ho môže vidieť.
- **Záznam**: denník toho, čo sa stalo, aby ste sa naň mohli neskôr pozrieť.

Prečo to záleží, sa zhrnie do dvoch vecí. Prvá je **bezpečnosť**: model, ktorý sa točí donekonečna, míňa vaše peniaze a kľúč, ktorý unikne, ich míňa pre niekoho iného. Druhá je **spoľahlivosť**: volania zlyhávajú, odpovede sa odrežú a beh, ktorý zomrie v polovici, by nemal stratiť, čo už urobil. Model sa pred ničím z toho nedokáže ochrániť sám, pretože nevie, koľko stojí ani ako dlho beží. Harness to vie.

Agent Atlas je malý harness okolo modelov Claude a Gemini. Vidíte ho v **Nastaveniach, Harness**, ktoré majú tieto stránky:

- **Nastaviteľný harness** (stránky Limity, Opakovania, Cena a Guardrails s tlačidlom ? pri každom nastavení): limity, ktoré môžete meniť, ako maximum krokov, tokeny behu, vyhľadávania na webe, tokeny jednej odpovede a ako dlho čakať na model, plus koľkokrát sa zlyhané volanie skúsi znova a ako dlho čakať medzi pokusmi. Tri profily (Opatrný, Vyvážený, Veľkorysý) nastavia hlavné limity jedným kliknutím a voliteľný strop ceny zastaví beh, keď jeho odhadovaná cena prekročí sumu, ktorú vyberiete. Vytvoriť vás pred behom upozorní, keď návrh pravdepodobne dosiahne limit. Dve ďalšie guardrails sledujú beh za chodu: jedna ho zastaví, keď agent dáva stále tú istú odpoveď (slučka), a jedna môže skrátiť, koľko textu agent odovzdá ďalšiemu. Vaša voľba sa uchováva vo vašom prehliadači.
- **Pevný harness**: pravidlá, ktoré sa nikdy nemenia, ako celkový čas 270 sekúnd, najviac 8 agentov v návrhu a skutočnosť, že váš kľúč zostáva vo vašom prehliadači. Sú pevné, pretože od nich závisí bezpečnosť alebo hosting.

Limity môžu patriť aj jednému agentovi. Na stránke Vytvoriť môžete dať jednému agentovi vlastné maximum krokov, tokenov alebo vyhľadávaní, aby ukecaný agent nevyčerpal celý rozpočet, a vybrať, či sa beh na ňom zastaví, alebo agent odovzdá, čo napísal. Nižší z limitu agenta a limitu behu vždy vyhráva.

Všimnite si, že aj nastaviteľné limity majú strop. Server oreže všetko, čo dostane, takže zmenené nastavenie alebo požiadavka, ktorú niekto urobil ručne, ho nemôže prekročiť. Pravidlo, ktoré môže vypnúť ten, koho obmedzuje, nie je veľké pravidlo.

Keď limit zastaví beh, nič sa nestratí. Prehranie uchová všetko, čo sa stalo, a pridá upozornenie, ktoré pomenuje limit a jeho hodnotu, napríklad že beh minul všetkých 20 krokov.

Vyskúšajte: v Nastaveniach, Harness nastavte maximum krokov na 2 a spustite beh s troma agentmi. Zastaví sa skoro a prehranie ukáže, ktorý limit to urobil. Potom limit zvýšte a porovnajte.

Vyskúšajte bez míňania čohokoľvek: [laboratórium harnessu](#/learn/lab) prehrá zaznamenaný beh proti limitom, ktoré nastavíte, a ukáže, kde sa zastaví.

Harness model nerobí múdrejším. Robí beh ohraničeným, viditeľným a obnoviteľným a to vám umožňuje zveriť agentovi skutočnú prácu.

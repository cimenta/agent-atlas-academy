---
title: Schválenie človekom
section: control-and-cost
order: 22
summary: Pozastavenie, aby človek mohol skontrolovať, upraviť alebo odmietnuť, než agenti pokračujú.
related: [least-privilege, guardrails, prompt-injection, budgets-and-stop-conditions, harness]
---

Pri kroku **schválenia človekom** sa beh zastaví a čaká na človeka skôr, než sa stane niečo dôležité. Človek môže schváliť, čo sa agent chystá urobiť, alebo beh zastaviť.

**Kde pomáha**

- Pred akciou, ktorú je ťažké vrátiť späť.
- Pred odoslaním čohokoľvek do vonkajšieho sveta.
- Pred krokom, ktorý stojí veľa, alebo ktorý píše konečnú odpoveď.
- V mieste, kde agenti zvyknú robiť chyby a človek môže lacno nasmerovať.

**Kompromis**

- Spomaľuje proces a musí pri ňom byť človek.
- Ľudia sa unavia. Ak sa schválenie pýta príliš často, klikajú „áno“ bez čítania a kontrola nemá hodnotu.

Schválenia preto fungujú najlepšie, keď sú zriedkavé a keď sa človeku jasne ukáže, čo sa stane.

**V Agent Atlas**

Na stránke Vytvoriť vyberte agenta a zapnite **Opýtať sa ma pred spustením tohto agenta**. Keď beh dôjde k tomuto agentovi, zastaví sa pred jeho zavolaním a ukáže text, ktorý by agent dostal. Vyberiete si **Schváliť a pokračovať** alebo **Zastaviť tu**.

- Kým beh čaká, nič nebeží a nič sa neplatí. Agenti, ktorí už skončili, si ponechajú svoje odpovede.
- Čakanie sa nepočíta do časového limitu behu. Nedrží sa otvorené žiadne spojenie: pozastavený beh sa uloží k vašim ostatným behom, takže sa k nemu môžete neskôr vrátiť zo stránky Hrať.
- Schválenie pokračuje v behu rovnako ako Zopakovať: agenti, ktorí skončili, sa nevolajú znova. Prehranie označí krok ako schválený vami.
- Zastaviť tu ukončí beh ako zastavený vami. Všetko doterajšie ostane v prehraní.
- Ak pracuje paralelne viac agentov, keď jeden z nich pozastaví beh, ostatní, ktorí ešte pracovali, sa po vašom schválení spustia znova.
- Schvaľovať možno iba vaše vlastné behy. Beh z knižnice je nahrávka a nie je čo schvaľovať.

Schválenie by malo prísť pred krokom, na ktorom záleží, nie po ňom: keď agent raz bežal, text je napísaný a tokeny sú minuté.

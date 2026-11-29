---
title: Hranice dôvery
section: security
order: 25
summary: Rozhodnúť, ktorý obsah je dôveryhodný a ktorý nie, a udržať obe časti oddelené.
related: [prompt-injection, least-privilege, information-leaking-between-agents]
---

**Hranica dôvery** je čiara medzi obsahom, ktorý ovládate, a obsahom, ktorý neovládate.

**Dôveryhodné**: pokyny, ktoré ste napísali, a nastavenia, ktoré ste vybrali.

**Nedôveryhodné**: webové stránky, nahrané súbory, čokoľvek, čo napísal návštevník, a často aj výstup iného agenta, pretože ho mohol sám ovplyvniť nedôveryhodný text.

Z toho vyplývajú pravidlá:

- Dôveryhodné pokyny a nedôveryhodný obsah držte v tom, čo agent dostane, jasne oddelené a nedôveryhodnú časť označte ako údaje.
- Nikdy nenechajte nedôveryhodný obsah rozhodovať, ktoré nástroje sa spustia a s akými vstupmi, pokiaľ to niečo iné nekontroluje.
- Pamätajte, že obsah prekračuje hranice, keď si agenti odovzdávajú prácu. Zhrnutie škodlivej stránky môže problém preniesť ďalej.

Keď navrhujete beh, najprv nakreslite hranice. Potom sa spýtajte, aká je najmocnejšia akcia, ktorú by nedôveryhodný text mohol dosiahnuť.

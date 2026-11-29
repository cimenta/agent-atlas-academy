---
title: Únik informácií medzi agentmi
section: security
order: 29
summary: To, čo vie jeden agent, sa môže dostať k inému cez zdieľané správy, zhrnutia a poznámky.
related: [what-each-agent-sees, memory-scratchpad, trust-boundaries]
---

Agenti si odovzdávajú informácie správami, zhrnutiami a zdieľanými poznámkami. Takto vzniká tímová práca a takto informácie aj **unikajú**.

Ak jeden agent dostane niečo citlivé, napríklad osobné údaje alebo tajomstvo, môže sa to dostať do:

- vstupu ďalšieho agenta,
- zhrnutia, ktoré nahrádza staré správy,
- zdieľaného zápisníka, ktorý číta každý agent,
- konečnej odpovede zobrazenej používateľovi,
- uloženého behu, ktorý sa neskôr zverejní.

Obrany sa dajú povedať jednoducho:

- Zdieľajte iba to, čo ďalší agent potrebuje.
- Citlivé hodnoty pred handoffom odstráňte alebo zakryte.
- Nikdy nedávajte tajomstvá, ako kľúče API, do pokynov ani správ.
- Beh si pred zverejnením prezrite. Zverejnený beh je verejný a nedá sa úplne vziať späť.

Agent Atlas pri Exporte behu odstráni jazyk, časové pásmo a prehliadač osoby, ktorá beh vytvorila, ale nevidí, čo ste napísali do úlohy. Beh si prečítajte skôr, než ho zdieľate.

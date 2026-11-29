---
title: Pamäť: zhrnutia
section: memory
order: 14
summary: Staršie správy sa nahradia krátkym zhrnutím, aby kontext zostal malý.
related: [memory-shared-conversation, memory-scratchpad, context-window, what-each-agent-sees]
---

Pri **pamäti so zhrnutím** sa staré správy zhustia do krátkeho zhrnutia a agent vidí zhrnutie plus najnovšie správy.

**Dobré pre**

- Dlhé behy, ktoré by inak narástli príliš.
- Nižšiu cenu: pri každom volaní sa posiela menej tokenov.

**Na čo si dať pozor**

- Zhrnutie vynecháva detail. Fakt, ktorý sa zdal nedôležitý, môže byť neskôr potrebný.
- Zhrnutie môže obsahovať chyby a neskoršie kroky mu budú dôverovať.
- Napísanie zhrnutia je samo volaním modelu, ktoré stojí čas a tokeny.

**V Agent Atlas** sa to nazýva *zhusťovanie*. Zapnete ho pre jedného agenta voľbou Zhustiť, čo tento agent dostane, na stránke Vytvoriť. Pred štartom tohto agenta jedno ďalšie volanie rýchleho modelu skráti to, čo napísali skorší agenti, na najviac 150 slov. Úloha sa nikdy neskracuje a text kratší než 1500 znakov sa odovzdá tak, ako je. Ďalšie volanie sa počíta ako krok a jeho tokeny sa započítavajú do vašich limitov. Prehranie ukazuje, čo sa skrátilo, čo agent prečítal namiesto toho a celý text na požiadanie, a karta Kontext ukazuje menší vstup.

Dobré zhrnutie zachová rozhodnutia, otvorené otázky a kľúčové fakty a vynechá formuláciu. V prehraní môžete porovnať zhrnutie so správami, ktoré nahradilo.

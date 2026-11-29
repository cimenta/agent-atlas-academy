---
title: Agenti, ktorí vytvárajú agentov
section: orchestration
order: 8.5
summary: Supervisor alebo Planner smie počas behu vytvoriť nového workera, najviac do stropu, ktorý nastavíte.
related: [supervisor-and-workers, plan-and-execute, least-privilege, budgets-and-stop-conditions]
---

Zvyčajne pred štartom behu rozhodnete, ktorí agenti sa zúčastnia. Pri **vytváraní agentov** sa Supervisor alebo Planner môže uprostred behu rozhodnúť, že potrebuje ešte jedného workera, a vytvoriť ho.

**Ako to funguje v Agent Atlas**

- Túto schopnosť môže mať iba Supervisor a Planner a je **vypnutá**, kým ju nezapnete na karte **Vytváranie** daného agenta.
- Nastavíte **strop**: koľko agentov smie vytvoriť, od 1 do 4. Žiadosť nad strop sa zamietne a beh pokračuje bez nej.
- Nový agent je **Voľný agent**: má meno a pokyny, ktoré napísal tvorca, a používa model tvorcu. Sám nemôže vytvárať agentov a nemá vyhľadávanie na webe, pokiaľ ste ho nepovolili.
- Nepovinné pole **pokyny** vám umožňuje navrhnúť, aký druh workerov vytvárať.

**Čo vidíte v prehraní**

Vytvorený agent sa v diagrame zobrazí ako prerušovaná fialová karta a voľné miesta, ktoré ešte zostávajú, zostávajú viditeľné. Pod diagramom panel uvádza vytvorených agentov a **Otvoriť** zobrazí jedného ako každého iného agenta: jeho správy, výstup a cenu. Zamietnutá žiadosť sa zobrazí tiež ako krok. Stránka Štatistiky behu pridáva tabuľku vytvorených agentov.

**Prečo byť opatrný**

- Tvorca píše pokyny, takže slabé alebo mimo tému zadanie dá slabého workera.
- Každý vytvorený agent pridáva volania, takže cena môže rásť. Strop a limity behu ju držia v medziach.
- Je to pokročilý vzor. V skutočných produktoch sú bežnejší pevní, otestovaní workeri, pretože sa dajú ľahšie predvídať.

Vyskúšajte to: zapnite Vytváranie pre Supervisora, nastavte strop na 2, spustite a porovnajte beh s behom bez vytvárania v Porovnaní.

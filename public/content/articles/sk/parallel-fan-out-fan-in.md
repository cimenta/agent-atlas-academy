---
title: Paralelné rozvetvenie a zlúčenie
section: orchestration
order: 7
summary: Rozdeľte úlohu na nezávislé časti, spustite ich súčasne a potom výsledky spojte.
related: [sequential-chain, budgets-and-stop-conditions, retries-and-errors]
---

**Rozvetvenie** (fan-out) znamená rozdeliť úlohu na časti a každú dať agentovi, ktorý pracuje **súčasne** s ostatnými. **Zlúčenie** (fan-in) znamená zozbierať výsledky a spojiť ich, zvyčajne ďalším agentom.

Príklad: porovnať tri produkty. Traja agenti paralelne preskúmajú každý jeden produkt a potom ich porovná pisateľ.

**Silné stránky**

- Čas čakania určuje najpomalšia časť, nie súčet všetkých častí.
- Každý agent sa môže sústrediť na menší kúsok.

**Slabé stránky**

- Časti musia byť nezávislé. Ak jedna potrebuje výsledok inej, použite reťazec.
- Spotrebuje aspoň toľko tokenov ako reťazec, často viac.
- Veľa volaní naraz môže narážať na limity rýchlosti poskytovateľa.
- Krok zlúčenia musí zosúladiť rozdiely medzi časťami.

V prehraní uvidíte zvýraznených viacerých agentov naraz.

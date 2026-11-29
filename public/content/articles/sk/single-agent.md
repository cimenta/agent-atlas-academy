---
title: Jeden agent
section: orchestration
order: 5
summary: Jeden agent urobí celú úlohu. Základ, s ktorým sa porovnáva všetko ostatné.
related: [sequential-chain, models-size-cost-quality]
coming: true
---

Pri tomto vzore **jeden agent robí všetko**: plánuje, zbiera informácie, premýšľa a píše odpoveď.

**Silné stránky**

- Najjednoduchšie na postavenie a pochopenie.
- Vo väčšine prípadov najlacnejšie: menej volaní a žiadny text na handoffy.
- Nič sa nestratí medzi krokmi, pretože medzi agentmi žiadne kroky nie sú.

**Slabé stránky**

- Jedna sada pokynov musí pokryť každý skill, ktorý úloha potrebuje.
- Dlhá úloha môže zaplniť kontext agenta a on sa v nej stratí.
- Chýba druhý názor.

Vždy najprv skúste jedného agenta. Ak robotu zvládne dobre, ďalší agenti iba pridávajú cenu. Agent Atlas ho používa ako **východisko**: spustite ho na úlohe, potom spustite zložitejší vzor a pozrite sa, či sa pridaná zložitosť oplatila.

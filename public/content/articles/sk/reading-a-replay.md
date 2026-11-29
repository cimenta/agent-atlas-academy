---
title: Ako čítať prehranie
section: basics
order: 4
summary: Čo ukazuje graf, časová os a ovládacie prvky.
related: [how-agents-communicate, tokens-cost-and-time]
---

**Prehranie** ukazuje zaznamenaný beh krok za krokom.

- **Karty agentov** ukazujú agentov v rade s ich stavom a časom. Agent, ktorý pracuje, je zvýraznený, a keď pracuje viac agentov naraz, vidíte zvýraznených viacerých. Šípky medzi kartami ukazujú, kam idú správy a handoffy, a blikajú, keď sa údaje odovzdávajú.
- **Časová os** uvádza kroky v poradí: agent začne, zavolá nástroj, dostane výsledok, odovzdá riadenie alebo skončí.
- **Kliknutím na krok** si prečítate presnú správu.
- **Prehrať a pozastaviť** spúšťajú prehranie zaznamenaným tempom.
- **Spomaliť** uľahčuje sledovanie. Používajte ho voľne.
- **Krok za krokom** sa posúva o jednu správu tlačidlami predchádzajúci a ďalší.
- **Pruh** vám umožní skočiť na ľubovoľné miesto.

Každé číslo, ktoré vidíte (tokeny, čas), pochádza z pôvodného behu. Prehranie nevolá žiadnu službu umelej inteligencie, takže sledovanie nestojí nič.

**Čo hovorí karta**

- **čaká**: agent ešte nezačal.
- **pracuje**, **hotovo** a **zlyhalo** hovoria, čo znamenajú. Zlyhaný agent ukazuje pri vašich behoch červené tlačidlo Zopakovať.
- **zastavené**: agent pracoval, keď beh zastavil limit alebo vy. Karta hovorí, ktorý limit, napríklad limit krokov.
- **nevolaný**: beh skončil a supervisor sa rozhodol tohto agenta nepoužiť. Prečítajte si správy supervisora, aby ste videli prečo.
- **nedosiahnutý**: beh sa zastavil skôr, než prišiel rad na tohto agenta.

Beh z knižnice je nahrávka vytvorená s vlastnými limitmi. Limity z vašich Nastavení platia pre nové behy, nie pre nahrávku; [laboratórium harnessu](#/learn/lab) ukazuje, čo by s ňou urobili.

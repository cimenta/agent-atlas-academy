---
title: Čo je agent umelej inteligencie?
section: basics
order: 1
summary: Jazykový model s rolou, cieľom a nástrojmi, ktorý pracuje v slučke.
related: [what-is-orchestration, agent-loop, agent-instructions, tools, how-agents-communicate]
---

Jazykový model sám iba mení text na text. **Agent** je jazykový model vložený do slučky, aby mohol smerovať k cieľu.

V každom ťahu agent prečíta, čo vie, a potom rozhodne, čo urobí ďalej: napíše odpoveď, alebo si vypýta **nástroj** (napríklad vyhľadávanie na webe). Výsledok nástroja sa vráti, agent ho prečíta a slučka sa opakuje, kým agent nerozhodne, že je hotový, alebo ho nezastaví limit.

Agent sa zvyčajne skladá z:

- **Pokynov**: jeho role a pravidiel („si starostlivý výskumník“).
- **Modelu**: jazykového modelu, ktorý premýšľa.
- **Nástrojov**: vecí, ktoré smie robiť.
- **Pamäte**: toho, čo vidí zo skorších krokov.
- **Podmienky zastavenia**: kedy slučka končí.

Veľa úloh potrebuje iba jedného agenta. Keď jeden nestačí, kombinuje sa viac agentov. To sa nazýva orchestrácia.

---
title: Pamäť: žiadna
section: memory
order: 12
summary: Každé volanie začína odznova, bez histórie.
related: [what-each-agent-sees, memory-shared-conversation]
---

Pri **žiadnej pamäti** každé volanie modelu začína od prázdnej stránky: dostane svoje pokyny a konkrétny vstup pre daný krok a nič iné.

**Dobré pre**

- Nezávislé kroky, ktoré nepotrebujú skorší kontext.
- Udržanie nízkej ceny a malého kontextu.
- Ochranu agentov pred ovplyvnením skoršími krokmi.

**Na čo si dať pozor**

- Agent sa nemôže odvolať na nič, čo odznelo predtým, takže všetko, čo potrebuje, musí byť vo vstupe.
- Môže zopakovať prácu, ktorú už urobil iný agent.

Pamätajte, že „žiadna pamäť“ znamená žiadnu pamäť medzi volaniami. Počas jedného volania model stále vidí všetko, čo dostal.

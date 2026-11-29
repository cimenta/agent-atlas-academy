---
title: Tokeny, cena a čas
section: control-and-cost
order: 20
summary: Čo beh stojí a prečo trvá tak dlho, ako trvá.
related: [models-size-cost-quality, memory-shared-conversation, budgets-and-stop-conditions]
---

Modely čítajú a píšu text po kúskoch, ktoré sa nazývajú **tokeny**. Poskytovatelia účtujú tokeny, ktoré pošlete (**vstup**), a tokeny, ktoré model napíše (**výstup**), zvyčajne za rôzne ceny.

Dve veci prekvapujú začiatočníkov:

- **Vstup rastie.** Každé volanie posiela pokyny a kontext znova. V dlhej konverzácii každý nový krok znova posiela všetko pred ním, takže cena rastie rýchlejšie než počet krokov.
- **Čas sleduje výstup.** Model píše jeden token za druhým, takže dlhé odpovede trvajú dlhšie. Nástroje, ako vyhľadávanie na webe, pridávajú čakanie.

Agent Atlas ukazuje tokeny a čas pre každý krok, takže vidíte, kde ich beh minul. S vaším vlastným kľúčom API cenu účtuje poskytovateľ vám, preto má každý beh limity.

Paralelní agenti skončia skôr, ale nepoužijú menej tokenov.

Pred behom Vytvoriť ukazuje odhad toho, čo bude najviac pravdepodobne stáť, vypočítaný z počtu agentov, vašich limitov a cien vybraných modelov. Je to strop, nie sľub: beh zvyčajne stojí menej. Po behu karta Výsledok ukazuje, čo spotreboval každý agent, a agent na bezplatnom kľúči Gemini sa počíta ako zadarmo. V Nastaveniach, Harness môžete nastaviť aj **strop ceny**, takže sa beh zastaví, keď jeho odhadovaná cena prekročí sumu.

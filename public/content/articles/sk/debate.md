---
title: Debata
section: orchestration
order: 10.5
summary: Viacerí agenti argumentujú v kolách a sudca rozhodne.
related: [evaluator-loop, supervisor-and-workers, budgets-and-stop-conditions]
---

Pri **debate** dvaja alebo viac **debatérov** odpovedá na tú istú úlohu striedavo a každý číta, čo povedali ostatní doteraz. Po určenom počte kôl jeden **sudca** prečíta celú debatu a napíše rozsudok.

**Silné stránky**

- Rôzne pokyny dávajú rôzne uhly pohľadu, takže slabé argumenty sa spochybnia.
- Uvažovanie je viditeľné: môžete si prečítať, prečo sudca rozhodol tak, ako rozhodol.
- Dobré pre otázky s kompromismi, kde neexistuje jediná správna odpoveď.

**Slabé stránky**

- Je to najdrahší vzor. Každý ťah znova posiela celú doterajšiu debatu, takže vstup rastie s každým kolom a každým debatérom.
- Debatéri sa môžu zblížiť v súhlase a debata prináša málo.
- Sudca je tiež model. Môže ho presvedčiť najsebavedomejší text, nie najlepší.

V Agent Atlas debata potrebuje aspoň dvoch debatérov a jedného sudcu a počet kôl vyberáte na stránke Vytvoriť. Prehranie ukazuje, v ktorom je kole, a rozsudok sudcu. Ako pri každom vzore platia limity behu: viac kôl znamená viac krokov a tokenov, takže debata je vzor, ktorý najpravdepodobnejšie narazí na limit. Vytvoriť vás upozorní, keď pravdepodobne narazí.

Debatu použite, keď chcete rozhodnutie zvážiť z viacerých strán. [Sekvenčný reťazec](#/learn/sequential-chain) použite, keď sú etapy známe, a [supervisora](#/learn/supervisor-and-workers), keď cesta známa nie je.

---
title: Kľúče API a tajomstvá
section: security
order: 30
summary: Kľúč je heslo, ktoré míňa peniaze. Ako ten svoj udržať v bezpečí.
related: [information-leaking-between-agents, tokens-cost-and-time]
---

**Kľúč API** umožňuje programu používať váš účet u poskytovateľa umelej inteligencie a poskytovateľ účtuje tento účet. Zaobchádzajte s ním ako s heslom k vašej peňaženke.

**Ako Agent Atlas zaobchádza s vaším kľúčom**

- Vždy používate vlastný kľúč. Stránka nemá žiadny vlastný.
- Kľúč predvolene zostáva iba v pamäti a po zatvorení stránky zmizne.
- Môžete sa rozhodnúť uchovať ho vo svojom zariadení, zašifrovaný prístupovou frázou, ktorú nastavíte.
- Na server sa posiela iba pre samotný beh a neukladá sa ani nezapisuje do záznamov. Kód je verejný, takže si to môžete overiť.

**Čo by ste mali robiť**

- Vytvorte kľúč iba na učenie, s nízkym limitom výdavkov, ak ho váš poskytovateľ ponúka.
- Nikdy nedávajte kľúč do úlohy, promptu ani správy agentovi. Všetko, čo agent vidí, sa môže dostať do uloženého alebo zverejneného behu.
- Ak si myslíte, že kľúč unikol, odstráňte ho u poskytovateľa a vytvorte nový.

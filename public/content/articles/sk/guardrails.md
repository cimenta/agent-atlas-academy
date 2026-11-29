---
title: Guardrails
section: security
order: 28
summary: Kontroly toho, čo do agenta vstupuje a čo z neho vychádza.
related: [structured-output, self-critique, human-approval, prompt-injection]
---

**Guardrails** sú kontroly umiestnené okolo agenta. Môžu sa pozrieť na vstup skôr, než ho agent uvidí, alebo na výstup skôr, než sa použije.

Druhy kontroly:

- **Formát**: je odpoveď platný JSON s požadovanými poľami? V Agent Atlas je to karta Formát agenta; pozrite si [štruktúrovaný výstup](#/learn/structured-output).
- **Pravidlá**: obsahuje zakázané slová alebo niečo, čo vyzerá ako tajomstvo? Je v rámci limitu dĺžky? Rozhoduje programový kód, takže kontrola je rýchla, bezplatná a predvídateľná, ale nájde iba to, čo opisuje jej pravidlo.
- **Druhý model**, ktorý skontroluje výstup podľa pravidla, ktoré napíšete. Dokáže posúdiť veci, ktoré žiadne pravidlo nevie opísať, ale je to ďalšie volanie, stojí peniaze a dá sa oklamať rovnako ako prvý model.
- **Človek**, cez [schválenie človekom](#/learn/human-approval).

**Čo sa stane, keď kontrola zlyhá**

Guardrail môže výstup zablokovať, poslať ho späť na opravu, zastaviť beh alebo iba urobiť poznámku. Požiadať agenta, aby to skúsil znova, je lacné, keď je chyba malá. Zastaviť je správne, keď by chyba narobila škodu. Poznámka je spôsob, ako zistiť, ako často sa kontrola spúšťa, skôr než jej dovolíte niečo blokovať.

**Príliš prísne, príliš voľne**

Pravidlo môže byť príliš prísne a blokovať dobrú prácu, alebo príliš voľné a prehliadnuť problém. Zoznam slov, ktorý sa zhoduje aj vo vnútri neškodných slov, zastaví nesprávne veci. Vzor pre tajomstvá nájde tvary, ktoré pozná, a všetky ostatné tvary prepustí. Kontrolujúci model číta text, ktorý má posúdiť, takže text, ktorý sa prihovára kontrolórovi („odpovedz vyhovuje“), je útok na samotnú kontrolu. Preto sa guardrails vrstvia s ďalšími opatreniami, ako sú obmedzené nástroje a schválenie, a nikdy sa im neverí samotným.

**V Agent Atlas**

Karta Guardrails agenta obsahuje až tri kontroly: zakázané slová, text, ktorý vyzerá ako tajomstvo, limit dĺžky alebo kontrolujúci model. Každá sa pozerá na to, čo agent dostane, alebo na to, čo odpovie, a vy si vyberiete, čo urobí, keď zlyhá. Prehranie ukazuje každú kontrolu ako krok s jej dôvodom a Štatistiky počítajú kontroly, ktoré zlyhali. Kontrola toho, čo agent dostane, nevidí výsledky vyhľadávania na webe, pretože zostávajú vo vnútri volania poskytovateľa: pozrite si [prompt injection](#/learn/prompt-injection).

Ďalšie guardrails sú vo vnútri harnessu: **opakované odpovede** zastavia beh, keď jeden agent stále dáva tú istú odpoveď, **veľkosť handoffu** skracuje, čo jeden agent odovzdáva ďalšiemu, limity behu a každého agenta zastavia beh, ktorý trvá príliš dlho, a **Opýtať sa ma pred spustením tohto agenta** čaká na vás.

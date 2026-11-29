---
title: Čo sú skills?
section: basics
order: 1.5
summary: Opakovane použiteľné kúsky pokynov, ktoré pripojíte k agentovi: rola, postup alebo štýl.
related: [agent-instructions, what-is-an-agent, tools, context-window, how-to-compare-runs]
---

Agent pracuje podľa svojich **pokynov**. Napísať dobré pokyny stojí úsilie a často chcete ten istý kúsok mať v mnohých agentoch: „odpovedaj ako prísny kritik“, „plánuj v číslovaných krokoch“, „píš ako obchodný list“. **Skill** je takýto kúsok, napísaný raz, pomenovaný, uložený v knižnici a pripojený ku každému agentovi, ktorý ho potrebuje.

Skrátka: **skill je opakovane použiteľný text, ktorý sa pridáva do promptu agenta.** Nedáva agentovi nové schopnosti. Mení, ako sa agent správa.

**Slovo znamená inde rôzne veci**

„Skill“ (angl. skill) nie je pevný pojem. V niektorých frameworkoch je to funkcia, ktorú model môže zavolať, čo inde nazývajú nástroj alebo plugin. Inde je to priečinok pokynov a súborov, ktorý agent otvorí, iba keď to úloha vyžaduje. Inde je to len šablóna promptu. Keď čítate o skills v inom produkte, overte si, ktorú z nich myslí. Tento článok je o skills Agent Atlas.

**Tri druhy v Agent Atlas**

- **Rola**: kto agent je. „Si kritik: nájdi slabé miesta, nechváľ.“ Agent má najviac jednu rolu.
- **Postup**: ako agent pracuje. „Najprv rozdeľ úlohu na číslované kroky, potom začni prvým.“ Agent má najviac jeden postup.
- **Štýl**: ako agent píše. „Obchodná korešpondencia: jasný predmet, vecné jadro, ďalší krok s dátumom.“ Agent môže mať ľubovoľný počet štýlov.

Agent môže niesť najviac šesť skills. Limity udržujú prompt krátky a bránia tomu, aby sa dve roly bili o to, kým agent je.

**Skills aplikácie a vaše vlastné**

- **Skills aplikácie** sú pripravené a len na čítanie. Majú verzie, takže ich aplikácia môže vylepšiť bez toho, aby vás prekvapila.
- **Vaše vlastné skills** sa ukladajú v tomto prehliadači. Môžete jednu napísať od nuly alebo **rozšíriť** iný skill: váš skill potom stojí na svojom rodičovi a jeho text sa pridáva za text rodiča. Reťaz môže mať tri úrovne a skill nemôže rozšíriť sama seba, ani priamo, ani cez svojich potomkov.
- Skill, ktorý rozširuje skill aplikácie, zostáva na verzii, na ktorej ste ju postavili. Keď aplikácia zverejní novšiu verziu, uvidíte rozdiel a rozhodnete sa, kedy prejdete.
- Svoje skills môžete dať do **priečinkov**. Priečinky iba udržiavajú poriadok; v behu nič nemenia.
- Niektoré štýly majú **kultúru**. Obchodné písanie môže byť české, anglické, thajské alebo indické: ten istý štýl s návykmi danej krajiny (ako formálne písať, ako povedať zlé správy).

**Skills a pokyny**

Pokyny patria jednému agentovi a hovoria, aká je jeho práca v tomto návrhu. Skill patrí do vašej knižnice a môže ho použiť ľubovoľný agent v ľubovoľnom behu. V prompte idú skills za rolou a pokynmi agenta a dopĺňajú ich; nenahrádzajú ich. Skill je užitočná, keď si všimnete, že kopírujete tie isté vety od jedného agenta k druhému.

**V Agent Atlas**

- **Nastavenia, karta Skills** je miesto, kde ich vytvárate a spravujete. Knižnica uvádza skills podľa druhu s filtrom. Druhá časť, **Predvolené skills agentov**, hovorí, s ktorými skills začína nový agent každého typu, napríklad Kritik s rolou Kritik.
- **Vytvoriť, agent, karta Skills** je miesto, kde ich vyberáte pre jedného agenta. Karta hovorí, či agent má predvolené alebo niečo iné, ukazuje text, ktorý model skutočne dostane, a odhaduje, koľko tokenov pridáva. **Späť na predvolené** vráti vaše zmeny pre tohto agenta.
- Skills sa ponúkajú iba agentom, ktorých odpoveď je voľný text. Agent, ktorého odpoveď program číta ako rozhodnutie (Supervisor, Router), nemá pre štýl využitie.
- **Kópia cestuje s agentom.** Keď spustíte beh, agent nesie celý text svojich skills. Nahrávka, prehranie alebo definícia, ktorú dáte niekomu inému, preto nezávisí od vašej knižnice. V prehraní otvorte agenta a jeho kartu **Nastavenia**, kde uvidíte jeho skills a ich text.
- Nový beh si knižnicu prečíta znova, takže upravený skill sa odvtedy používa. Starý beh si ponechá, čo mal.

**Čo skill stojí**

Text skillu je súčasť promptu, takže sa posiela pri každom volaní tohto agenta a počíta sa ako vstupné tokeny. Dlhý skill na agentovi, ktorý sa volá často, sa sčíta. Odhad na karte ukazuje veľkosť. Radšej niekoľko jasných viet než stranu.

**Čo skill nedokáže**

- Je to text a model ho môže nasledovať voľne alebo ignorovať. Modely sa líšia v tom, ako dobre poslúchajú.
- Dve skills, ktoré si odporujú, model zmätú. Držte roly a postupy oddelene a nerobte štýl, ktorý odporuje pokynu.
- Skill nemôže otvoriť súbor ani hľadať na webe. To robia nástroje. Skills, ktoré používajú nástroje, sú plánované; pole pre ne je už vyhradené.

**Vyskúšajte**

1. Na stránke Vytvoriť vyberte reťaz, pridajte **Plannera** a **Pisateľa** a napíšte úlohu, napríklad „Napíš list dodávateľovi, ktorého dodávka mešká dva týždne. Potrebujeme nový termín a zľavu.“
2. Dajte Plannerovi postup **Planner krokov** a Pisateľovi štýl **Obchodné písanie**. Spustite.
3. Spustite tú istú úlohu znova bez skills. Otvorte oba behy v **Porovnaní** a prečítajte si oba listy vedľa seba.

Pozrite sa, čo sa zmenilo: štruktúra plánu, tón listu, záver. Potom zmeňte kultúru Obchodného písania a spustite ešte raz. Je to najrýchlejší spôsob, ako vidieť, čo skill skutočne pridáva a čo nie.

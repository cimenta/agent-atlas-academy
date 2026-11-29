---
title: Handoff
section: orchestration
order: 9
summary: Agent odovzdá riadenie inému agentovi s poznámkou. Nad nimi nie je žiadny šéf.
related: [supervisor-and-workers, how-agents-communicate, what-each-agent-sees, budgets-and-stop-conditions]
---

Pri **handoffu** jeden agent pracuje na úlohe a potom sa rozhodne, že má pokračovať iný agent. Odovzdá mu riadenie spolu s krátkou **poznámkou**. Nie je tu žiadny centrálny agent: riadenie sa presúva od agenta k agentovi a nič nad nimi nestojí.

**Silné stránky**

- Jednoduché smerovanie bez manažéra. Cesta môže závisieť od toho, čo prvý agent našiel.
- Každý agent zvládne časť, v ktorej je najlepší, a potom pustí.
- Žiadny výsledok sa nemusí vracať šéfovi, takže je menej krokov než pri supervisorovi.

**Slabé stránky**

- Riadenie sa môže odrážať medzi agentmi sem a tam („ping-pong“) a nikto nerozhodne, že práca je hotová.
- Ďalší agent vie iba to, čo hovorí poznámka. Ak je poznámka slabá, ďalší agent začína takmer naslepo.
- Pravidlá, kto smie komu odovzdať, musia byť jasné.

V Agent Atlas handoff stavíte na stránke Vytvoriť: pridáte agentov, nakreslíte šípku všade, kde agent **smie odovzdať** inému, a jedného agenta označíte ako začiatok. Šípky môžu viesť oboma smermi medzi dvoma agentmi.

**Poznámka je všetko, čo ďalší agent vie.** Ďalší agent dostane pôvodnú úlohu a poznámku agenta pred sebou a nič iné. Nevidí, čo povedali alebo si mysleli skorší agenti. Agent, ktorý dostane riadenie znova, si pamätá svoje vlastné skoršie kolá, ale nie kolá ostatných. Prehranie ukazuje presne, čo každý agent dostal. Pomocník popisuje ďalšie spôsoby odovzdávania informácií pri handoffu (celá história, iba poznámka, zhrnutie, zdieľané poznámky) a prečo Agent Atlas používa poznámku plus úlohu.

**Rozhodnutie je JSON, ktorý číta program.** Každý agent odpovedá v pevnej forme: odovzdať agentovi s poznámkou, alebo skončiť s konečnou odpoveďou. Túto odpoveď číta program. Nie je to volanie nástroja modelu. Ak odpoveď nie je v správnej forme, alebo odovzdáva agentovi, ku ktorému nemá šípku, agent sa opýta ešte raz a druhá zlá odpoveď beh zlyhá.

Beh sa môže skončiť tromi spôsobmi:

- **Dokončený.** Agent sa rozhodol, že úloha je hotová. Jeho odpoveď je výsledok.
- **Zastavený limitom.** Minuli sa kroky, cena alebo iný limit, alebo sa opakovala tá istá odpoveď. Nikto úlohu nedokončil, takže výsledkom je posledná poznámka, nie konečná odpoveď. Beh zastavený limitom nie je dokončený beh.
- **Zlyhal.** Agent dvakrát po sebe neodpovedal v správnej forme, alebo poskytovateľ vrátil chybu.

**Ping-pong.** Ak A odovzdá B a B odovzdá späť A a ani jeden nerozhodne, že práca je hotová, beh zastavia iba limity. Vyskúšajte to na stránke Vytvoriť s malým limitom krokov a prečítajte si, ako prehranie končí.

V porovnaní so [supervisorom](#/learn/supervisor-and-workers) nemá handoff žiadneho centrálneho agenta a žiadne spiatočné cesty. V porovnaní s [paralelnou prácou](#/learn/parallel-fan-out-fan-in) pracuje naraz iba jeden agent.

**Šípka je pravidlo.** Agent môže odovzdať iba po šípke. Keď sa pokúsi o iného agenta, Agent Atlas handoff odmietne, povie agentovi prečo a nechá ho skúsiť ešte raz. Druhé odmietnutie ukončí beh chybou a prehranie ukazuje oba pokusy. Menej šípok znamená menej vecí, ktoré sa môžu pokaziť: je to [least privilege](#/learn/least-privilege) uplatnené na to, kto smie prevziať riadenie.

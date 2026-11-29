---
title: Zásady ochrany osobných údajov
---

## Zhrnutie

Agent Atlas je vzdelávacia webová stránka. Nepoužíva **žiadne cookies**, žiadne sledovače a žiadnu analytiku a nenačítava žiadne skripty, štýly ani písma tretích strán. Nemá účty. Ak sa rozhodnete spustiť vlastný pokus, vaša úloha a váš kľúč Anthropic prejdú cez náš server, aby sa dostali k Anthropicu (pozri nižšie); na našej strane sa nič neukladá.

## Kto je zodpovedný

Radek Šimčík (IČO 06018025). Kontakt pre žiadosti o ochranu osobných údajov: info@agentatlas.academy.

## Čo sa ukladá vo vašom prehliadači

Agent Atlas si veci pamätá iba lokálne, vo vašom vlastnom prehliadači. Nič z toho, čo si pamätá, sa nám neodosiela ani neukladá na našich serveroch. Pamätá si:

- jazyk, ktorý si vyberiete (local storage, kľúč `aa.lang`);
- vaše nastavenia, napríklad predvolené limity behu (local storage, kľúč `aa.settings`);
- každý beh, ktorý urobíte, v plnom rozsahu: úlohu, agentov a ich pokyny, každú správu a každú odpoveď Anthropicu tak, ako sa vrátila (vrátane výsledkov vyhľadávania, identifikátora požiadavky, počtov tokenov a časov), kedy sa beh začal a skončil, a základné údaje o vašom prehliadači (jazyk, časové pásmo, identifikácia prehliadača) (databáza prehliadača IndexedDB, databáza `aa`). Váš kľúč API nie je jeho súčasťou;
- iba ak si zvolíte „Zapamätať na tomto zariadení“, váš kľúč API Anthropic, zašifrovaný heslom, ktoré si nastavíte (local storage, kľúč `aa.vault`). Heslo sa nikde neukladá, takže sa nedá obnoviť. Ak ho zabudnete, kľúč zadáte znova.

Predvolene sa váš kľúč API uchováva iba v pamäti otvorenej karty a zmizne, keď ju zatvoríte alebo znova načítate. Všetko môžete kedykoľvek odstrániť v Nastaveniach (zmazať všetky behy, zabudnúť kľúč) alebo vymazaním údajov stránky v prehliadači. Môžete tiež exportovať zálohu do súboru a neskôr ju importovať; súbor je váš a nikdy sa nám neposiela.

## Keď spustíte vlastný pokus

Keď stlačíte Spustiť, vaša úloha, pokyny a správy agentov a váš kľúč API sa posielajú na náš server iba preto, aby sa požiadavka mohla preposlať Anthropicu. Server ich neukladá a nezapisuje do protokolov. Anthropic ich potom spracúva podľa vlastných podmienok a zásad ochrany osobných údajov. Cenu behu účtuje Anthropic na váš vlastný účet. Ak je zapnuté vyhľadávanie na webe, vyhľadávacie dopyty spracúva tiež Anthropic. Nedávajte do úlohy osobné ani dôverné údaje.

To isté platí pre ostatných poskytovateľov, ktorých si zvolíte: s kľúčom Gemini ide vaša úloha ku Googlu, s kľúčom Groq ide ku Groqu, ktorého servery sú v Spojených štátoch, a s kľúčom OpenRouter ide k OpenRouteru, ktorý ju odovzdá spoločnosti prevádzkujúcej model, ktorý ste vybrali. V bezplatnom slote OpenRouteru si tieto spoločnosti môžu vaše prompty uchovávať a trénovať na nich. S kľúčom Cloudflare ide ku Cloudflare, ktorého stránky neuvádzajú, či sa prompty používajú na trénovanie, preto neposielajte súkromné údaje. Spracúvajú ich podľa vlastných podmienok, svoje náklady účtujú na váš účet a v prípade bezplatného plánu ich môžu použiť spôsobmi opísanými na ich stránkach. Stránky Groqu jasne neuvádzajú, či sa prompty používajú na trénovanie, preto neposielajte súkromné údaje.

## Ak odošlete beh do knižnice

Ak v ponuke behu zvolíte Odoslať do knižnice, stránka uloží beh ako súbor na váš počítač a otvorí váš poštový program. Samotná stránka nič neodosiela. Ak správu odošlete, dostaneme ju na submit-run@agentatlas.academy spolu s vašou e-mailovou adresou, priloženým behom a tým, čo napíšete. Používame ju iba na posúdenie behu a na odpoveď vám. Ak sa beh do knižnice nepridá, správu a súbor zmažeme; zmažeme ich aj na vašu žiadosť. Beh, ktorý sa pridá, sa zverejní pod licenciou CC BY 4.0 s menom, ktoré ste uviedli, alebo bez mena.

## Protokoly hostingu

Stránku hostuje Vercel Inc., spoločnosť v Spojených štátoch. Ako každý webový hosting, poskytovateľ uchováva serverové protokoly vrátane adries IP z dôvodu bezpečnosti a prevádzky. Nemáme prístup k žiadnemu vášmu profilu a tieto protokoly s ničím iným nekombinujeme. Doba uchovávania: podľa vlastných zásad poskytovateľa hostingu. Právny základ: oprávnený záujem podľa článku 6 ods. 1 písm. f) GDPR, na udržanie stránky bezpečnej a v prevádzke.

## Vaše práva

Podľa GDPR máte právo na prístup k osobným údajom o vás, na ich opravu alebo vymazanie, na obmedzenie ich spracúvania alebo namietanie proti nemu a na podanie sťažnosti dozornému orgánu: Úradu pre ochranu osobných údajov Českej republiky (Úřad pro ochranu osobních údajů, https://www.uoou.gov.cz). Keďže sami nemáme žiadne osobné údaje, väčšina žiadostí sa týka protokolov hostingu; obráťte sa na adresu uvedenú vyššie.

## Open source

Kód je otvorený vo verejnom repozitári: https://github.com/cimenta/agent-atlas-academy. Môžete si sami overiť, čo stránka robí.

## Zmeny

Ak sa tieto zásady zmenia, nová verzia sa zverejní na tejto stránke.

---
title: Správy, system a nástroje
section: tools-and-output
order: 15.5
summary: Čo aplikácia skutočne posiela modelu v jednom volaní, prečo je konverzácia zoznam správ a ako sa system prompt líši od nich.
related: [context-window, agent-instructions, tools, what-each-agent-sees, structured-output]
---

Keď aplikácia „hovorí“ s modelom, urobí jednu webovú požiadavku a dostane jednu odpoveď. Tá požiadavka je kus JSON-u s niekoľkými pomenovanými časťami. Tento článok prechádza tri, ktoré záleží najviac, **messages** (správy), **system** a **tools** (nástroje), na príklade Messages API od Anthropicu. Iní poskytovatelia používajú iné názvy a trochu iné tvary, ale myšlienky sú rovnaké.

**Volanie nemá pamäť**

Model si medzi volaniami nič nepamätá. Ak sa opýtate otázku a potom doplňujúcu, doplňujúca otázka dáva zmysel len preto, že aplikácia pošle prvú otázku a prvú odpoveď znova spolu s novou otázkou. „Konverzácia“ nie je niečo, čo model drží. Je to **zoznam, ktorý aplikácia uchováva a pri každom volaní posiela celý znova**. Je to najdôležitejší fakt na tejto stránke a vysvetľuje, prečo dlhá konverzácia stojí s každým kolom viac. Pozrite si [context window](#/learn/context-window).

**Hlavné časti požiadavky**

```json
{
  "model": "a model id",
  "max_tokens": 1024,
  "system": "You are a careful research assistant.",
  "messages": [
    { "role": "user", "content": "What is the capital of France?" }
  ],
  "tools": [ ... ]
}
```

- **model** hovorí, ktorý model odpovedá.
- **max_tokens** je najviac textu, ktorý model smie v tejto odpovedi napísať. Neobmedzuje to, čo posielate.
- **system** je stála inštrukcia: kto model je a aké pravidlá dodržiava.
- **messages** je doterajšia konverzácia.
- **tools** uvádza funkcie, ktoré model smie požiadať aplikáciu spustiť. Nepovinné.
- Existujú ďalšie nastavenia, napríklad `stop_sequences` (text, ktorý ukončí odpoveď, keď ho model napíše), `temperature` a `tool_choice`. Ladia volanie. Nie sú to obsah.

**messages: zoznam kôl**

Každá položka v `messages` má **rolu** (role) a **obsah** (content).

- `user` je to, čo prichádza od človeka alebo od aplikácie.
- `assistant` je to, čo model povedal skôr.

Zoznam sa má **striedať**: user, assistant, user, assistant, a posledná položka je normálne od používateľa, pretože model sa chystá napísať ďalšie kolo asistenta. Preto možno poslať viac než jednu správu. Poslanie troch správ neznamená tri otázky. Znamená to „tu je doterajší príbeh, teraz pokračuj“:

```json
"messages": [
  { "role": "user", "content": "Pick a number between 1 and 10." },
  { "role": "assistant", "content": "7." },
  { "role": "user", "content": "Double it." }
]
```

Model odpovie „14“ iba preto, že prvé dve kolá sú v zozname. Odstráňte ich a „Double it“ nič neznamená.

Niekoľko podrobností z dokumentácie API:

- Ak dve kolá po sebe majú rovnakú rolu, API ich **spojí** do jedného kola. Nemôžete sa spoliehať, že dve používateľské správy zostanú oddelené.
- Môžete písať kolá, ktoré model nikdy nenapísal. Aplikácia môže dať ľubovoľný text do kola `assistant`. Takto aplikácia upravuje, skracuje alebo vymýšľa históriu.
- Ak je **posledná** správa od `assistant`, model nezačne nové kolo. **Pokračuje v tom texte.** Volá sa to **prefill** a je to spôsob, ako postrčiť začiatok odpovede, napríklad vložením otváracej zátvorky. Niektoré novšie modely ho už neprijímajú a vrátia chybu.

**content: text alebo zoznam blokov**

`content` je buď obyčajný reťazec, čo je skratka pre jeden textový blok, alebo zoznam **blokov**. Každý blok má `type`:

- `text`: obyčajný text.
- `image` a `document`: obrázok alebo PDF, zadané ako údaje alebo odkaz.
- `tool_use`: model žiada nástroj (pozri nižšie).
- `tool_result`: odpoveď aplikácie na takú žiadosť.
- `thinking`: vlastné uvažovanie modelu, keď je zapnuté premýšľanie. Musí sa poslať späť nezmenené.

Jedno kolo môže mixovať, napríklad používateľské kolo s otázkou a dokumentom.

**system: stála inštrukcia mimo konverzácie**

`system` je samostatné pole. Je to reťazec alebo zoznam textových blokov. V zozname správ **nie je rola „system“**: inštrukcia sa nezúčastňuje na striedaní a nie je jedným z kôl.

Čo to v praxi mení?

- **Iná práca.** `system` hovorí, kto model je a ako sa správa počas celého volania: jeho rola, pravidlá, formát, v akom má odpovedať. `messages` je to, o čom sa hovorí. Slovami agenta, `system` je **popis práce** a `messages` je **práca na stole**.
- **Iná váha.** Modely sú trénované tak, aby systémový text brali ako trvalejšiu, autoritatívnejšiu časť. Pravidlo tam sa dodržiava spoľahlivejšie než to isté pravidlo zahrabané v používateľskom kole. Nie je to však zámok. Model sa dá stále od neho odhovoriť, preto je [prompt injection](#/learn/prompt-injection) skutočný problém.
- **Iná životnosť.** Aplikácia zvyčajne posiela rovnaký `system` pri každom volaní behu a `messages` rastú. Tento stabilný začiatok tiež umožňuje **cachovanie promptu**: poskytovateľ môže znovu použiť spracovaný začiatok požiadavky, takže dlhý, nezmenený system je lacnejšie poslať znova.
- **Iný autor.** `system` píše staviteľ aplikácie. Používateľské kolo môže pochádzať od koncového používateľa alebo z webovej stránky či výsledku nástroja. Tento rozdiel v dôvere je dôvod, prečo sa obe držia oddelene. Pozrite si [hranice dôvery](#/learn/trust-boundaries).

Obe sa účtujú ako vstupné tokeny. Presunutie textu z jedného do druhého ho nerobí bezplatným.

**tools: o čo model smie žiadať**

Model iba vytvára text. **Nástroj** je spôsob, ako dosiahne čokoľvek iné. Aplikácia popíše každý nástroj v `tools`:

```json
"tools": [
  {
    "name": "get_weather",
    "description": "Current weather for a city.",
    "input_schema": {
      "type": "object",
      "properties": { "city": { "type": "string" } },
      "required": ["city"]
    }
  }
]
```

`description` je to, čo model číta, aby sa rozhodol, kedy nástroj použiť, takže záleží rovnako ako názov. `input_schema` je JSON Schema, ktorá hovorí, aké vstupy nástroj berie.

Použitie nástroja je **spiatočná cesta cez viac než jednu správu**. Je to druhý dôvod, prečo má volanie veľa správ:

1. Aplikácia pošle otázku a zoznam nástrojov.
2. Model odpovie kolom `assistant`, ktoré obsahuje blok `tool_use`, napríklad `{ "type": "tool_use", "id": "toolu_1", "name": "get_weather", "input": { "city": "Prague" } }`. Jeho `stop_reason` je `tool_use`: nie je hotový, čaká.
3. Aplikácia nástroj sama spustí. Model nikdy nič nespúšťa.
4. Aplikácia pošle celý zoznam znova, teraz s pridaným kolom asistenta a novým kolom **user**, ktoré obsahuje blok `tool_result` s rovnakým `tool_use_id` a výsledkom ako obsahom. Zlyhaný nástroj to môže povedať cez `is_error`.
5. Model prečíta výsledok a buď požiada o ďalší nástroj, alebo napíše konečnú odpoveď so `stop_reason` `end_turn`.

To je [slučka agenta](#/learn/agent-loop) v najjednoduchšej podobe: zoznam, ktorý rastie o dve kolá za každý použitý nástroj. Nastavenie `tool_choice` môže nechať model rozhodnúť (`auto`), vyžadovať nejaký nástroj (`any`), vyžadovať jeden pomenovaný nástroj alebo nástroje zakázať (`none`).

**Odpoveď**

Odpoveď je jedna správa asistenta: zoznam blokov obsahu, `stop_reason` a počet `usage`.

- `stop_reason` hovorí, prečo sa zastavil: `end_turn` (skončil), `max_tokens` (bol odrezaný), `stop_sequence`, `tool_use` (chce nástroj) a niekoľko ďalších, napríklad odmietnutie.
- `usage` obsahuje vstupné a výstupné tokeny, za ktoré platíte. Keď sa používa cachovanie, počíta aj cachovaný vstup.

Aplikácia pridá túto správu asistenta do svojho zoznamu, pridá ďalšie kolo používateľa a volá znova.

**Prečo návrh s mnohými agentmi posiela rôzne zoznamy**

Každý agent v behu je vlastná postupnosť volaní s vlastným `system` a vlastnými `messages`. To, čo jeden agent vie, je iba to, čo je v jeho zozname. Preto je [čo každý agent vidí](#/learn/what-each-agent-sees) rozhodnutím návrhu: zdieľaná konverzácia dá všetko do každého zoznamu, reťaz dá iba predchádzajúcu odpoveď.

**Iní poskytovatelia**

Myšlienky cestujú, názvy polí nie. Google Gemini nazýva rolu asistenta `model`, systémový text berie ako `systemInstruction` a kolá drží v `contents`. Poskytovatelia, ktorí kopírujú formát OpenAI, dávajú systémový text ako prvú správu s rolou `system`. V Agent Atlas engine vždy zostaví jednu požiadavku v tvare Anthropic a malý prekladač pre každého poskytovateľa ju zmení na miestny tvar, takže agentom a prehraniu je jedno, ktorý poskytovateľ odpovedal.

**V Agent Atlas**

- Pokyny každého agenta sa posielajú ako `system` a úloha a to, čo odovzdali iní agenti, je prvá používateľská správa.
- Karta **Volania API** v prehraní ukazuje presnú požiadavku každého volania (adresu, hlavičky a telo s `system`, `messages` a `tools`) a čo sa vrátilo, so `stop_reason` a `usage`. Použite ju, aby ste tieto časti videli sami. Váš kľúč je zobrazený ako skrytý.
- Keď musí agent odpovedať v pevnom tvare, aplikácia to môže vynútiť nástrojom s názvom `reply` a `tool_choice`, takže odpoveď príde ako štruktúrovaný vstup a nie ako voľný text. Pozrite si [štruktúrovaný výstup](#/learn/structured-output).
- Vlastné skoršie správy agenta sú to, čo rozkladá karta **Kontext**, takže vidíte, ako zoznam rastie od volania k volaniu.

Keď nabudúce beh stojí viac, než ste čakali, otvorte kartu Volania API a pozrite sa na počet správ v neskorých volaniach. Ten zoznam je to, za čo platíte zakaždým.

---
title: Pamäť: zdieľaný zápisník
section: memory
order: 15
summary: Spoločná sada poznámok, z ktorej agenti čítajú a do ktorej píšu.
related: [memory-summaries, context-window, information-leaking-between-agents, trust-boundaries]
---

**Zápisník** je zdieľané miesto pre poznámky. Agenti do neho píšu fakty, rozhodnutia a úlohy, na ktorých záleží, a čítajú poznámky, keď ich potrebujú. Na rozdiel od konverzácie obsahuje iba to, čo sa agenti rozhodli uchovať.

**V Agent Atlas** sa nazýva *zdieľaný zápisník*. Zapnete ho v Pamäti na stránke Vytvoriť a potom pre každého agenta vyberiete, či smie zápisník čítať, písať do neho, oboje alebo nič. Agent, ktorý smie písať, ukončí odpoveď krátkou poznámkou; program poznámku z odpovede vyberie a vloží do zápisníka a agent, ktorý smie čítať, dostane doteraz napísané poznámky na konci vstupu. Zápisník trvá iba jeden beh. Prehranie ho ukazuje ako panel, ktorý rastie s poznámkami, a karta Kontext ukazuje, koľko vstupných tokenov poznámky stoja.

**Dobré pre**

- Udržanie dôležitých faktov k dispozícii bez nosenia celej histórie.
- Umožnenie paralelným agentom zdieľať zistenia.
- Zabránenie neskoršiemu agentovi, aby robil znova to, čo už urobil skorší.

**Na čo si dať pozor**

- Agenti môžu písať príliš veľa, príliš málo alebo nesprávne veci.
- Poznámky môžu zastarať alebo si odporovať.
- Poznámky stoja vstupné tokeny pri každom agentovi, ktorý ich číta.
- Čokoľvek sa napíše, zostáva tam. Ak agent napíše text z nedôveryhodného zdroja, napríklad z webovej stránky, tento text môže ovplyvniť každého agenta, ktorý zápisník neskôr číta.

Zápisník berte ako zdieľaný, nie súkromný.

V Agent Atlas možno agentovi dať aj **nástroj poznámok**. Namiesto vkladania poznámok do odpovede model zavolá nástroj, aby zapísal poznámku do zdieľaného zápisníka alebo prečítal doterajšie poznámky, keď sa tak rozhodne. Je to ten istý zápisník, takže ostatní agenti poznámku vidia tak či onak.

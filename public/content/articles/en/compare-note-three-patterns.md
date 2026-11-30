---
title: "Reading a comparison: a short note, three patterns"
section: orchestration
order: 12.6
summary: One small task done by a sequential chain, a router and an evaluator loop, and how to read what each one cost and gave.
related: [how-to-compare-runs, sequential-chain, router, evaluator-loop]
---

The task is small on purpose: **write a short note that explains what a password manager is.** Three designs do the same task on the same model, so any difference you see comes from the pattern and not from the task. Open the [comparison](#/play/compare/note) and read the table while you read this.

**Sequential chain.** A planner, a researcher and a writer work one after another, and each only knows what the one before passed on. It took 3 model calls and about 2,500 tokens. Nobody checks the result, so the note is as good as the first try. Here it came out at about 190 words, which is not very short.

**Router.** One agent reads the task and chooses which of two experts answers. It was the cheapest of the three: 2 calls and about 1,300 tokens, because only one expert works. The router does not look at the answer afterwards, and the answer was about 200 words.

**Evaluator loop.** A writer drafts, an evaluator checks the draft against four criteria (correct, at most 120 words, no jargon, one everyday example), and the writer rewrites until the draft is accepted or the rounds run out. It took 4 calls and about 5,000 tokens, roughly four times the router. After two rounds the note was still about 160 words, over the limit, and the loop ended without accepting it. A check does not guarantee the result.

**What to look at in the table.**

- **Model calls and tokens** show the work. Time and cost follow from them.
- **Agents** show how many roles took part, not how much each one did.
- **What you get** says what came out. Read it next to the numbers, because the cheapest row is not always the best one.
- The numbers belong to these recorded runs. Another day, another model or another task gives different numbers.

**How to choose.** The question of the set is: which would you pick for a note that goes to customers? If a wrong or sloppy sentence is expensive, the check is worth its price, but look at what the check asked for: here it asked for a shorter note twice and did not get it. For a quick draft that you will read yourself, the cheap designs are enough.

To compare your own runs, tick two to four of them in the Library, as described in [how to compare runs](#/learn/how-to-compare-runs).

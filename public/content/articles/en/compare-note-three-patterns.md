---
title: "Reading a comparison: a short note, three patterns"
section: orchestration
order: 12.6
summary: One small task done by a sequential chain, a router and an evaluator loop, and how to read what each one cost and gave.
related: [how-to-compare-runs, sequential-chain, router, evaluator-loop]
---

The task is small on purpose: **write a short note that explains what a password manager is.** Three designs do the same task, so any difference you see comes from the pattern and not from the task. Open the [comparison](#/play/compare/note) and read the table while you read this.

**Sequential chain.** The agents work one after another, and each only knows what the one before passed on. Look at the number of model calls: it is one per agent, and nothing more. Nobody checks the result, so the note is as good as the first try.

**Router.** One agent reads the task and chooses which expert answers. It is usually the cheapest of the three, because only one expert works. The router does not look at the answer afterwards, so a weak answer goes straight out.

**Evaluator loop.** A writer drafts, an evaluator checks the draft against criteria, and the writer rewrites until the draft is accepted or the rounds run out. Look at the calls and the tokens: each round costs two calls, so this design costs several times more. That is the price of a checked result.

**What to look at in the table.**

- **Model calls and tokens** show the work. Time and cost follow from them.
- **Agents** show how many roles took part, not how much each one did.
- The numbers belong to these recorded runs. Another day, another model or another task gives different numbers, but the order of the designs usually stays the same.

**How to choose.** The question of the set is: which would you pick for a note that goes to customers? If a wrong or sloppy sentence is expensive, the extra cost of the loop is worth it. For a quick draft that you will read yourself, the cheap designs are enough.

To compare your own runs, tick two to four of them in the Library, as described in [how to compare runs](#/learn/how-to-compare-runs).

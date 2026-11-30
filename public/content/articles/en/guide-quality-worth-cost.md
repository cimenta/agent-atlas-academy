---
title: "Which pattern, question 3: is a better answer worth paying more for?"
section: orchestration
order: 12.82
summary: What a check costs, what it gives, and how to decide whether it is worth it for your task.
related: [evaluator-loop, self-critique, tokens-cost-and-time]
---

The third question of the chooser is: **is a better answer worth paying more for?**

**What a check costs.** An [evaluator loop](#/learn/evaluator-loop) writes a draft, judges it against your criteria and rewrites it. Each round is at least two more calls to the model. In the recorded comparison of the short note, the loop took 4 calls and about 5,000 tokens, while the router took 2 calls and about 1,300.

**What it gives, and what it does not.** A check can find a mistake. It does not promise that the mistake gets fixed: in that recording the note was still over its word limit after two rounds, and the loop stopped without accepting it. See [reading a comparison](#/learn/compare-note-three-patterns).

**When it is worth it.** A text that goes to customers, a plan that a school will follow, an answer where a wrong number is expensive: the check is cheap next to the mistake. A first sketch for yourself, or a quick draft you will read anyway, does not need it.

**A simple test.** Ask what happens if the answer is slightly wrong. If someone else suffers or pays, a check is worth its calls. If you would just fix it yourself, skip it.

Try it in the [Which pattern? guide](#/learn/which-pattern).

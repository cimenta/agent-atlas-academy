---
title: "Which pattern, question 1: does each step need the step before?"
section: orchestration
order: 12.8
summary: How to tell whether the parts of a task depend on each other, and why that decides between a chain and parallel work.
related: [sequential-chain, parallel-fan-out-fan-in, evaluator-loop]
---

The first question of the chooser is: **does each step need the result of the one before?**

**Yes, it does.** Writing a plan, then checking the budget against it, then writing the final text: you cannot check a budget that does not exist yet. The steps must run one after another, so the pattern is a [sequential chain](#/learn/sequential-chain), or an [evaluator loop](#/learn/evaluator-loop) when the answer has to be checked.

**No, it does not.** Three ways to waste less food at home: each way can be found without looking at the others. The parts can run at the same time and a combiner joins them, which is [parallel fan-out and fan-in](#/learn/parallel-fan-out-fan-in).

**A simple test.** Take the second part of the task and ask: could someone start it before the first part is finished? If yes, the parts are independent. If the second part would have to wait for a number, a name or a decision from the first, they depend on each other.

**What a wrong answer costs.** Running dependent steps in parallel gives parts that do not fit together. Running independent steps one by one gives the same result later, and it takes longer for nothing.

Try it in the [Which pattern? guide](#/learn/which-pattern).

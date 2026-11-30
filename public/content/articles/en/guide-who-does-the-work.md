---
title: "Which pattern, question 2: does the task decide who should do the work?"
section: orchestration
order: 12.81
summary: When the right worker depends on what was asked, and why a router chooses once while a supervisor keeps choosing.
related: [router, supervisor-and-workers, handoff]
---

The second question of the chooser is: **does the task itself decide who should do the work?**

**Yes.** A question about a password manager goes to a security expert, a question about a recipe goes to a cook. The right worker depends on what was asked. A [router](#/learn/router) reads the task once, picks one specialist, and the specialist answers. This is the cheapest way to use several experts, because only one of them works.

**More than one choice.** When the choice has to be made again and again while the work goes on, a [supervisor](#/learn/supervisor-and-workers) reads each result and picks the next worker, or workers pass the task on themselves with a [handoff](#/learn/handoff). That costs more calls, because the choosing is a model call too.

**No.** If every part of the task needs the same kind of worker, or you already know which workers you want and in what order, nobody has to choose. A plain chain or parallel workers are enough.

**A simple test.** Imagine two different tasks given to the same team. Would you send them to different people? If yes, the task decides who works, and a router is the first thing to try.

Try it in the [Which pattern? guide](#/learn/which-pattern).

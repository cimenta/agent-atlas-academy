---
title: "Reading a comparison: a school trip plan, four patterns"
section: orchestration
order: 12.7
summary: A bigger task done by four patterns, and how to see whether the best pattern changes when the task gets bigger.
related: [how-to-compare-runs, sequential-chain, supervisor-and-workers, plan-and-execute, evaluator-loop]
---

This task is bigger: **plan a one-day school trip to a science museum for 30 students, with a budget, a timetable and a risk list.** The parts depend on each other. A timetable changes the budget, and a risk can change the timetable. All four designs run on the same model. Open the [comparison](#/play/compare/trip) and read the table while you read this.

**Sequential chain.** A planner, a researcher and a writer work one after another. It was the cheapest by far: 3 model calls and about 4,400 tokens, a plan of about 310 words. But nothing checks the budget against the timetable, so the parts fit only as well as the writer made them.

**Supervisor and workers.** One agent decides which worker goes next and reads each result. Here it called a researcher and a planner together, then a writer, and decided itself that the plan was done: 6 calls, about 12,600 tokens. The price is calls, because the supervisor is called after the workers.

**Plan and execute.** A planner writes five steps first, then an executor carries them out one by one. You see the plan before the work. In this recording it was the most expensive: 6 calls, about 18,400 tokens and 40 seconds, and the longest answer, about 500 words.

**Evaluator loop.** The plan is written, checked against criteria and rewritten. It took 4 calls and about 11,600 tokens. It was the only design that found a real fault: the timetable had a guided session that the budget did not cost. Two rounds did not settle it, and the loop ended without accepting the plan.

**What to look at in the table.**

- Compare **model calls** and **tokens** first. For a bigger task the differences between the designs grow.
- Then read **what you get** and ask what you got for the extra calls. More calls are only worth it when the result is better in a way you care about.
- Look at the order. On a small task such as the [short note](#/learn/compare-note-three-patterns) the cheap designs were enough. Does the best choice change here?

**How to choose.** The question of the set is: which would you pick when the plan goes to the school? A plan that people will act on is worth a check, and here only the evaluator loop looked for faults, but it also shows that a check can find a problem without solving it. A first sketch for yourself is not worth that price.

See also [how to compare runs](#/learn/how-to-compare-runs) for comparing your own runs.

---
title: "Reading a comparison: a school trip plan, four patterns"
section: orchestration
order: 12.7
summary: A bigger task done by four patterns, and how to see whether the best pattern changes when the task gets bigger.
related: [how-to-compare-runs, sequential-chain, supervisor-and-workers, plan-and-execute, evaluator-loop]
---

This task is bigger: **plan a one-day school trip to a science museum for 30 students, with a budget, a timetable and a risk list.** The parts depend on each other. A timetable changes the budget, and a risk can change the timetable. Open the [comparison](#/play/compare/trip) and read the table while you read this.

**Sequential chain.** Budget, timetable and risks are written one after another. The result is complete, but nothing checks the budget against the timetable, so the parts may not fit each other.

**Supervisor and workers.** One agent decides which worker goes next and reads each result. The parts fit best, because the supervisor sees what came back. The price is calls: the supervisor is called after every worker.

**Plan and execute.** A planner writes the steps first, then workers carry them out. You see the plan before the work. The cost is in the middle: one planner call and one call for every step.

**Evaluator loop.** The plan is written, checked against criteria and rewritten. It gives the cleanest result at the highest cost.

**What to look at in the table.**

- Compare **model calls** first. For a bigger task the differences between the designs grow.
- Then look at what you got for the extra calls. More calls are only worth it when the result is better in a way you care about.
- Look at the order. On a small task such as the [short note](#/learn/compare-note-three-patterns) a cheap design is often good enough. Does the best choice change here?

**How to choose.** The question of the set is: which would you pick when the plan goes to the school? A plan that people will act on is worth a check. A first sketch for yourself is not.

See also [how to compare runs](#/learn/how-to-compare-runs) for comparing your own runs.

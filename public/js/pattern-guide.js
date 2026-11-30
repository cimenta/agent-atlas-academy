// The data of the "Which pattern?" guide in Learn: for each pattern the problem it solves, whether the program or a model
// chooses the route, the article, and two recorded examples (a very simple run and a complex one; null = not recorded yet).
// The texts are in the locale files under guide.p.<id>.*; the name of a pattern is the key pattern.<id>.

export const PROBLEMS = ["dep", "ind", "who", "qual"];

const entry = (id, problem, route, simple, article, simpleRun, complexRun) => ({ id, problem, route, simple, article, examples: { simple: simpleRun, complex: complexRun } });

export const GUIDE_PATTERNS = [
  entry("sequential", "dep", "fixed", true, "sequential-chain", "sequential-simple", "sequential-complex"),
  entry("parallel", "ind", "fixed", true, "parallel-fan-out-fan-in", "parallel-simple", "parallel-tools-split"),
  entry("router", "who", "model", true, "router", "router-simple", "router-complex"),
  entry("evaluator", "qual", "model", true, "evaluator-loop", "evaluator-simple", "evaluator-complex"),
  entry("supervisor", "who", "model", false, "supervisor-and-workers", "supervisor-simple", "supervisor-complex"),
  entry("handoff", "who", "model", false, "handoff", "handoff-simple", "handoff-complex"),
  entry("voting", "qual", "fixed", false, "voting", "voting-simple", "voting-complex"),
  entry("debate", "qual", "fixed", false, "debate", "debate-simple", "debate-complex"),
  entry("mapreduce", "ind", "fixed", false, "map-reduce", "mapreduce-simple", "mapreduce-complex"),
  entry("planexec", "dep", "model", false, "plan-and-execute", "planexec-simple", "planexec-complex"),
];

// The three questions of the chooser: the task decides who works -> router; steps that need each other -> evaluator when quality is worth the cost, else sequential; otherwise parallel.
export function recommend({ dependsOnPrevious, taskDecidesWho, qualityWorthCost }) {
  if (taskDecidesWho) return "router";
  if (dependsOnPrevious) return qualityWorthCost ? "evaluator" : "sequential";
  return "parallel";
}

// The id of the example run, or null when it is not recorded (not in the run index).
export function guideExample(pattern, kind, runs) {
  const id = pattern?.examples?.[kind] ?? null;
  return id && (runs || []).some((run) => run.id === id) ? id : null;
}

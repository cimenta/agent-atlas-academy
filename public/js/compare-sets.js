// The comparison sets of the Compare tab: one task, several patterns, each a recorded run. The data is public/compare-sets.json;
// the texts are locale keys compare.set.<id>.*. A run that is not recorded yet is a row without numbers.
import { getJson } from "./pages.js";
import { buildStatistics } from "./play-model.js";

export const SETS_URL = "/compare-sets.json";

export async function loadSets(ctx) {
  try {
    const data = await getJson(ctx, SETS_URL);
    return Array.isArray(data?.sets) ? data.sets : [];
  } catch {
    return [];
  }
}

const finite = (n) => (typeof n === "number" && Number.isFinite(n) ? n : null);

export function setRows(set, runs) {
  const list = Array.isArray(runs) ? runs : [];
  return set.runs.map(({ id, pattern }) => {
    const run = list.find((r) => r?.id === id);
    if (!run) return { id, pattern, recorded: false, agents: null, calls: null, tokens: null, timeMs: null, cost: null, free: false };
    const stats = buildStatistics(run);
    const tokens = finite(stats.usage?.input) !== null || finite(stats.usage?.output) !== null ? (finite(stats.usage.input) ?? 0) + (finite(stats.usage.output) ?? 0) : null;
    return { id, pattern, recorded: true, agents: Array.isArray(run.design?.nodes) ? run.design.nodes.length : null, calls: finite(stats.calls), tokens, timeMs: finite(stats.totalMs), cost: finite(stats.cost), free: stats.free === true };
  });
}

export const missingRuns = (set, runs) => set.runs.filter((r) => !(Array.isArray(runs) ? runs : []).some((x) => x?.id === r.id)).map((r) => r.id);

export const noteKey = (set, row) => `compare.set.${set.id}.note.${row.pattern}`;

export const pickKey = (set, row) => `compare.set.${set.id}.pick.${row.pattern}`;

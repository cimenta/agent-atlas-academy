// Which parts of Settings and of the Statistics tab the Simple view keeps open. The rest is greyed (see simple-lock.js).

const SETTINGS_TABS_OPEN = ["key", "harness"];
const HARNESS_SUBS_OPEN = ["limits"];
const STAT_TILES_OPEN = ["time", "cost", "calls"];

export const settingsTabLocked = (id, simple) => simple && !SETTINGS_TABS_OPEN.includes(id);
export const harnessSubLocked = (id, simple) => simple && !HARNESS_SUBS_OPEN.includes(id);
export const statTileLocked = (id, simple) => simple && !STAT_TILES_OPEN.includes(id);

// The tab Settings opens on: the one asked for in the address (shortcuts, skills when there are skills), unless Simple keeps it locked.
export function openSettingsTab(asked, simple, hasSkills) {
  const id = asked === "shortcuts" ? "shortcuts" : asked === "skills" && hasSkills ? "skills" : "key";
  return settingsTabLocked(id, simple) ? "key" : id;
}

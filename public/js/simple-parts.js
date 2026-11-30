// Which parts of the Statistics tab the Simple view keeps open. The rest is greyed (see simple-lock.js). Settings is not locked in Simple.

const STAT_TILES_OPEN = ["time", "cost", "calls"];

export const statTileLocked = (id, simple) => simple && !STAT_TILES_OPEN.includes(id);

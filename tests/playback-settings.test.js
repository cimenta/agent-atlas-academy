import { test } from "node:test";
import assert from "node:assert/strict";
import { createPlayer, playbackIsManual, playbackPolicy, setPlaybackPolicy } from "../public/js/replay/player.js";
import { createSettingsStore, PLAYBACK_CHOICES, PLAYBACK_DEFAULT } from "../public/js/storage/settings.js";

const memory = () => {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) };
};
const fakeClock = () => {
  const delays = [];
  return { delays, setTimeout: (fn, ms) => (delays.push(ms), delays.length), clearTimeout() {} };
};
const events = [{ t: 0, type: "run_start" }, { t: 12000, type: "round" }];
const firstWait = (playback, { speed = 1, timeScale = 1 } = {}) => {
  setPlaybackPolicy(playback ? () => playbackPolicy(playback) : null);
  try {
    const clock = fakeClock();
    const player = createPlayer({ events: events.map((e) => ({ ...e })), clock, timeScale, speed });
    player.play();
    player.pause();
    player.play();
    return clock.delays.at(-1);
  } finally {
    setPlaybackPolicy(null);
  }
};

test("the settings keep how a replay waits: normal with a 2 s limit until changed, and a value that is not offered is ignored", () => {
  const storage = memory();
  const store = createSettingsStore(storage);
  assert.deepEqual(store.get().playback, PLAYBACK_DEFAULT);
  store.setPlayback({ mode: "fast", fastFactor: 5 });
  store.setPlayback({ normalCap: 99, slowCap: "x", mode: "nonsense" });
  assert.deepEqual(createSettingsStore(storage).get().playback, { mode: "fast", slowCap: 4, normalCap: 2, fastFactor: 5 });
  for (const key of Object.keys(PLAYBACK_CHOICES)) assert.ok(PLAYBACK_CHOICES[key].includes(PLAYBACK_DEFAULT[key]), key);
});

test("each way of playing cuts a pause of 12 s as the card says, and the speed button divides the result", () => {
  const base = { slowCap: 4, normalCap: 2, fastFactor: 3 };
  assert.equal(firstWait({ ...base, mode: "normal" }), 2000);
  assert.equal(firstWait({ ...base, mode: "normal", normalCap: 0.5 }), 500);
  assert.equal(firstWait({ ...base, mode: "slow", slowCap: 8 }), 8000);
  assert.ok(Math.abs(firstWait({ ...base, mode: "fast" }) - 2000 / 3) < 1e-6);
  assert.equal(firstWait({ ...base, mode: "real" }), 12000);
  assert.equal(firstWait({ ...base, mode: "normal" }, { speed: 2 }), 1000);
});

test("the settings win over the timeScale of a run, and without them the run keeps its own", () => {
  assert.equal(firstWait({ mode: "normal", slowCap: 4, normalCap: 2, fastFactor: 3 }, { timeScale: 3 }), 2000);
  assert.ok(Math.abs(firstWait(null, { timeScale: 3 }) - 2000 / 3) < 1e-6);
});

test("By hand means a replay does not start by itself", () => {
  setPlaybackPolicy(() => playbackPolicy({ mode: "manual", slowCap: 4, normalCap: 2, fastFactor: 3 }));
  assert.equal(playbackIsManual(), true);
  setPlaybackPolicy(() => playbackPolicy({ mode: "normal", slowCap: 4, normalCap: 2, fastFactor: 3 }));
  assert.equal(playbackIsManual(), false);
  setPlaybackPolicy(null);
  assert.equal(playbackIsManual(), false);
});

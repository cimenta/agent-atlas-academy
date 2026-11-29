export const SPEEDS = [0.25, 0.5, 1, 2];

// The way replays wait between events comes from the settings (the page gives a function that reads them). Without one, a player uses its own
// limit and the timeScale of the run.
let policySource = null;
export function setPlaybackPolicy(source) {
  policySource = typeof source === "function" ? source : null;
}

// What the settings mean for a player: the longest wait of one pause (ms), how many times faster it plays and whether it starts by hand.
export function playbackPolicy(playback) {
  switch (playback?.mode) {
    case "slow":
      return { maxGapMs: playback.slowCap * 1000, factor: 1, manual: false };
    case "fast":
      return { maxGapMs: 2000, factor: playback.fastFactor, manual: false };
    case "real":
      return { maxGapMs: Infinity, factor: 1, manual: false };
    case "manual":
      return { maxGapMs: 2000, factor: 1, manual: true };
    default:
      return { maxGapMs: (playback?.normalCap ?? 2) * 1000, factor: 1, manual: false };
  }
}

// True when the settings say a replay does not start by itself.
export function playbackIsManual() {
  return policySource ? Boolean(policySource()?.manual) : false;
}

const validSpeed = (x) => typeof x === "number" && Number.isFinite(x) && x > 0;

export function createPlayer({ events, clock, maxGapMs = 2000, speeds = SPEEDS, speed = 1, timeScale = 1, live = false }) {
  const ownScale = validSpeed(timeScale) ? timeScale : 1;
  // The wait before the next event: a pause cut to the limit, divided by the speed. The settings (when the page gave them) win over the run.
  const waitFor = (gap) => {
    const policy = policySource ? policySource() : null;
    return Math.min(gap, policy ? policy.maxGapMs : maxGapMs) / (currentSpeed * (policy ? policy.factor : ownScale));
  };
  let isLive = Boolean(live);
  let following = true;
  let cursor = 0;
  let playing = false;
  let currentSpeed = validSpeed(speed) ? speed : 1;
  let timer = null;
  const listeners = new Set();

  const isFinished = () => !isLive && events.length > 0 && cursor >= events.length;
  const updateFollowing = () => {
    if (isLive) following = cursor >= events.length;
  };
  const notify = () => listeners.forEach((listener) => listener(player));

  function clearTimer() {
    if (timer !== null) {
      clock.clearTimeout(timer);
      timer = null;
    }
  }

  function stop() {
    playing = false;
    clearTimer();
  }

  function gapBefore(index) {
    if (index <= 0) return 0;
    const gap = events[index].t - events[index - 1].t;
    return Number.isFinite(gap) && gap > 0 ? gap : 0;
  }

  function schedule() {
    clearTimer();
    if (!playing) return;
    if (cursor >= events.length) {
      playing = false;
      return;
    }
    timer = clock.setTimeout(step, waitFor(gapBefore(cursor)));
  }

  function step() {
    timer = null;
    cursor += 1;
    if (cursor >= events.length) playing = false;
    else schedule();
    notify();
  }

  const player = {
    speeds,
    get cursor() {
      return cursor;
    },
    get playing() {
      return playing;
    },
    get speed() {
      return currentSpeed;
    },
    // How long the player waits before it shows the next event (0 when it is not playing): the timeline glides over this time.
    get stepDelay() {
      if (!playing || cursor >= events.length) return 0;
      return waitFor(gapBefore(cursor));
    },
    get finished() {
      return isFinished();
    },
    get live() {
      return isLive;
    },
    append(event) {
      events.push(event);
      if (following) cursor = events.length;
      notify();
    },
    endLive() {
      isLive = false;
      stop();
      notify();
    },
    play() {
      if (isLive || events.length === 0) return;
      if (isFinished()) cursor = 0;
      playing = true;
      if (cursor === 0) cursor = 1;
      if (cursor >= events.length) playing = false;
      schedule();
      notify();
    },
    pause() {
      stop();
      notify();
    },
    setSpeed(x) {
      if (!validSpeed(x)) return;
      currentSpeed = x;
      schedule();
      notify();
    },
    next() {
      stop();
      if (cursor < events.length) cursor += 1;
      updateFollowing();
      notify();
    },
    prev() {
      stop();
      if (cursor > 0) cursor -= 1;
      updateFollowing();
      notify();
    },
    seek(target) {
      const n = Math.floor(Number(target));
      if (!Number.isFinite(n)) return;
      cursor = Math.max(0, Math.min(events.length, n));
      updateFollowing();
      if (playing && isFinished()) playing = false;
      schedule();
      notify();
    },
    restart() {
      stop();
      cursor = 0;
      updateFollowing();
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return player;
}

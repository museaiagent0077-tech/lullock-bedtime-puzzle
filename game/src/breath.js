// Lullock — the closing breath. After the last star comes home the
// puzzle is done and the session ends on slow breathing: five seconds in,
// five seconds out, three breaths, then goodnight. No score, no timer
// shown, nothing to win — only the breath.

export const BREATH_IN_SECONDS = 5;
export const BREATH_OUT_SECONDS = 5;
export const BREATHS_TO_REST = 3;

export function createBreath() {
  return {
    startedAt: 0,
    breathsDone: 0,
    phase: 'in',
    finished: false,
    tonePlayedFor: -1,
  };
}

export function startBreath(breath, nowSeconds) {
  breath.startedAt = nowSeconds;
  breath.breathsDone = 0;
  breath.phase = 'in';
  breath.finished = false;
  breath.tonePlayedFor = -1;
}

// Advance the breath; returns the words to show, or '' to keep the last.
export function tickBreath(breath, nowSeconds) {
  const elapsed = nowSeconds - breath.startedAt;
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const inCycle = elapsed % cycle;
  const breathNumber = Math.floor(elapsed / cycle);
  const phase = inCycle < BREATH_IN_SECONDS ? 'in' : 'out';
  const changed = phase !== breath.phase;
  breath.phase = phase;
  breath.breathsDone = breathNumber;
  if (breathNumber >= BREATHS_TO_REST) {
    breath.finished = true;
    return { words: 'goodnight. sleep well.', finished: true, phaseChanged: changed };
  }
  return {
    words: phase === 'in' ? 'breathe in…' : 'breathe out…',
    finished: false,
    phaseChanged: changed,
  };
}

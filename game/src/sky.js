// Lullock — the puzzle: seven drifting stars, one slow-turning sky.
// Each star rides its own faint orbit ring. Drag it (or nudge it with the
// arrow keys) until it rests on its faint outline. A star that rests stays
// put while the rest of the sky keeps turning, very slowly.

export const STAR_COUNT = 7;
export const SNAP_DEGREES = 6;
export const DRIFT_DEGREES_PER_SECOND = 0.45;

// The constellation the stars settle into: a low crescent, like a hammock
// slung across the lower sky. Angles in degrees, 0 = straight up, turning
// clockwise; radius is a share of the canvas's short side.
const TARGETS = [
  { name: 'Moth',    angle: 132, radius: 0.29 },
  { name: 'Pebble',  angle: 148, radius: 0.315 },
  { name: 'Feather', angle: 164, radius: 0.345 },
  { name: 'Lantern', angle: 180, radius: 0.36 },
  { name: 'Candle',  angle: 196, radius: 0.345 },
  { name: 'Shell',   angle: 212, radius: 0.315 },
  { name: 'Kite',    angle: 228, radius: 0.29 },
];

// Where each star starts: scattered around the upper sky, far from home.
const START_ANGLES = [20, 55, 95, 262, 292, 322, 352];

export function createSky() {
  const stars = TARGETS.map((target, i) => ({
    name: target.name,
    targetAngle: target.angle,
    radius: target.radius,
    angle: START_ANGLES[i],
    settled: false,
    settleEase: 0,
    glow: 0,
  }));
  return {
    stars,
    settledCount: 0,
    allSettled: false,
  };
}

function angleDistance(a, b) {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function skyBrightness(sky) {
  // The room dims a little with every star that comes to rest.
  return 1 - 0.085 * sky.settledCount;
}

export function skyQuiet(sky) {
  // The sound quiets alongside the light.
  return 1 - 0.11 * sky.settledCount;
}

// Advance the slow turn of the sky and ease settling stars home.
export function tickSky(sky, dtSeconds) {
  for (const star of sky.stars) {
    if (star.settled) {
      star.settleEase = Math.min(1, star.settleEase + dtSeconds * 1.4);
      star.angle = star.targetAngle;
      star.glow = Math.min(1, star.glow + dtSeconds * 0.8);
    } else {
      star.angle = (star.angle + DRIFT_DEGREES_PER_SECOND * dtSeconds) % 360;
      star.glow = Math.max(0, star.glow - dtSeconds * 0.5);
    }
  }
}

// The absolute angle of a star on the canvas, ring drift included.
export function starAngle(star) {
  return (star.angle + 0) % 360;
}

// A star is home when it sits within a hand's breadth of its outline.
export function trySettle(sky, star) {
  if (star.settled) return false;
  if (Math.abs(angleDistance(star.angle, star.targetAngle)) <= SNAP_DEGREES) {
    star.settled = true;
    star.settleEase = 0;
    sky.settledCount += 1;
    if (sky.settledCount === STAR_COUNT) sky.allSettled = true;
    return true;
  }
  return false;
}

export function resetSky(sky) {
  const fresh = createSky();
  sky.stars = fresh.stars;
  sky.settledCount = 0;
  sky.allSettled = false;
}

// Lullock — screenshot helper, a dev aid only. `?shot=start` shows the
// puzzle near its beginning, `?shot=dimmed` shows it late and dimmed with
// most stars home, `?shot=breathing` shows the closing breath. With no
// query the game starts normally. Nothing here changes how the game plays.

import { STAR_COUNT } from './sky.js';

export function shotPreset() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'start' || shot === 'dimmed' || shot === 'breathing') return shot;
  return null;
}

// Settle the first `count` stars of the sky at once, as if the player had
// already brought them home. Used only for the `dimmed` and `breathing`
// screenshots.
export function presetSettled(sky, count) {
  const n = Math.min(count, STAR_COUNT);
  for (let i = 0; i < n; i += 1) {
    const star = sky.stars[i];
    star.settled = true;
    star.angle = star.targetAngle;
    star.settleEase = 1;
    star.glow = 1;
  }
  sky.settledCount = n;
  sky.allSettled = n === STAR_COUNT;
}

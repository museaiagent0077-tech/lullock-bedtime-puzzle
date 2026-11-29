// Lullock — draws the night sky on one canvas: the slow-turning ring of
// stars, their faint outlines, the moon, and the breathing circle that
// closes the session. Everything is drawn, nothing is loaded.

import { starAngle } from './sky.js';

const TAU = Math.PI * 2;

// A few dozen faraway stars, placed once, never moving.
function makeFarStars(seed) {
  let s = seed;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: next(),
      y: next() * 0.85,
      r: 0.5 + next() * 1.3,
      twinkle: next() * TAU,
      speed: 0.2 + next() * 0.5,
    });
  }
  return stars;
}

const FAR_STARS = makeFarStars(20261129);

function pointOnRing(cx, cy, radius, angleDegrees) {
  const rad = ((angleDegrees - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function drawFourPointStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawHollowStar(ctx, x, y, r, stroke) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.28, y - r * 0.28);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.28, y + r * 0.28);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.28, y + r * 0.28);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - r * 0.28, y - r * 0.28);
  ctx.closePath();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function drawSky(ctx, width, height, sky, phase, timeSeconds, selectedIndex, hoverIndex) {
  const cx = width / 2;
  const cy = height * 0.44;
  const unit = Math.min(width, height);
  const brightness = phase === 'breath' ? 0.34 : 1 - 0.085 * sky.settledCount;

  // The night itself: deep blue-violet, darker as the session dims.
  const top = `rgb(${Math.round(22 * brightness + 6)}, ${Math.round(28 * brightness + 6)}, ${Math.round(48 * brightness + 8)})`;
  const bottom = `rgb(${Math.round(38 * brightness + 8)}, ${Math.round(44 * brightness + 8)}, ${Math.round(66 * brightness + 10)})`;
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Faraway stars, twinkling almost too slowly to notice.
  for (const s of FAR_STARS) {
    const a = (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(timeSeconds * s.speed + s.twinkle))) * brightness;
    ctx.beginPath();
    ctx.arc(s.x * width, s.y * height, s.r, 0, TAU);
    ctx.fillStyle = `rgba(214, 222, 240, ${a.toFixed(3)})`;
    ctx.fill();
  }

  // A soft, sleepy moon, high and out of the way.
  const moonX = width * 0.82;
  const moonY = height * 0.16;
  const moonR = unit * 0.055;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 3.2);
  moonGlow.addColorStop(0, `rgba(232, 228, 200, ${0.20 * brightness})`);
  moonGlow.addColorStop(1, 'rgba(232, 228, 200, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(moonX - moonR * 3.2, moonY - moonR * 3.2, moonR * 6.4, moonR * 6.4);
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, TAU);
  ctx.fillStyle = `rgba(233, 230, 205, ${0.85 * brightness})`;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(moonX - moonR * 0.25, moonY - moonR * 0.15, moonR * 0.78, 0, TAU);
  ctx.fillStyle = `rgba(210, 208, 188, ${0.5 * brightness})`;
  ctx.fill();

  if (phase === 'breath') {
    drawBreath(ctx, width, height, timeSeconds, brightness);
    return;
  }

  // The faint orbit rings each star rides.
  const rings = [...new Set(sky.stars.map((s) => s.radius))].sort((a, b) => a - b);
  for (const r of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * unit, 0, TAU);
    ctx.strokeStyle = `rgba(180, 192, 220, ${0.10 * brightness})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Faint outlines where each star belongs, and the thread between the
  // stars that have already come home.
  const settled = sky.stars.filter((s) => s.settled);
  if (settled.length > 1) {
    ctx.beginPath();
    settled.forEach((s, i) => {
      const p = pointOnRing(cx, cy, s.radius * unit, s.targetAngle);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = `rgba(190, 200, 228, ${0.35 * brightness})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  for (const star of sky.stars) {
    const p = pointOnRing(cx, cy, star.radius * unit, star.targetAngle);
    const alpha = star.settled ? 0 : 0.5 * brightness;
    if (alpha > 0.02) drawHollowStar(ctx, p.x, p.y, unit * 0.016, `rgba(200, 210, 235, ${alpha.toFixed(3)})`);
  }

  // The stars themselves, soft and glowing, drifting with the sky.
  sky.stars.forEach((star, i) => {
    const angle = starAngle(star);
    const p = pointOnRing(cx, cy, star.radius * unit, angle);
    const base = star.settled ? 0.95 : 0.8;
    const glowR = unit * (star.settled ? 0.045 : 0.03);
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
    const warm = star.settled ? '244, 226, 180' : '210, 220, 245';
    glow.addColorStop(0, `rgba(${warm}, ${(0.75 * base * brightness).toFixed(3)})`);
    glow.addColorStop(1, `rgba(${warm}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(p.x - glowR, p.y - glowR, glowR * 2, glowR * 2);
    const size = unit * (star.settled ? 0.011 : 0.009);
    drawFourPointStar(ctx, p.x, p.y, size * 3.2, `rgba(240, 242, 250, ${(base * brightness).toFixed(3)})`);

    const chosen = i === selectedIndex || i === hoverIndex;
    if (chosen && !star.settled) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, unit * 0.028, 0, TAU);
      ctx.strokeStyle = `rgba(220, 228, 245, ${0.55 * brightness})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.font = `italic ${Math.round(unit * 0.02)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(216, 222, 234, ${0.9 * brightness})`;
      ctx.fillText(star.name, p.x, p.y - unit * 0.038);
    }
  });

  // The room itself darkens: a slow veil over everything.
  const veil = 1 - brightness;
  if (veil > 0.01) {
    ctx.fillStyle = `rgba(6, 8, 16, ${(veil * 0.55).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }
}

// The closing breath: one circle, swelling and shrinking on slow breaths.
function drawBreath(ctx, width, height, timeSeconds, brightness) {
  const cx = width / 2;
  const cy = height * 0.46;
  const unit = Math.min(width, height);
  // Five seconds in, five seconds out.
  const cycle = (timeSeconds % 10) / 10;
  const swell = cycle < 0.5 ? cycle * 2 : 2 - cycle * 2;
  const eased = swell * swell * (3 - 2 * swell);
  const r = unit * (0.10 + 0.13 * eased);

  ctx.beginPath();
  ctx.arc(cx, cy, unit * 0.24, 0, TAU);
  ctx.strokeStyle = `rgba(190, 200, 228, ${0.16 * brightness})`;
  ctx.lineWidth = 1;
  ctx.stroke();

  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.6);
  glow.addColorStop(0, `rgba(226, 214, 170, ${0.35 * brightness})`);
  glow.addColorStop(1, 'rgba(226, 214, 170, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fillStyle = `rgba(238, 230, 200, ${0.28 * brightness})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(238, 230, 200, ${0.55 * brightness})`;
  ctx.lineWidth = 2;
  ctx.stroke();
}

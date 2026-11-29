// Lullock — mouse and keyboard: drag a star along its ring, or choose one
// and turn it gently with the arrow keys. Nothing here is fast.

import { starAngle } from './sky.js';

function geometry(canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    cx: rect.width / 2,
    cy: rect.height * 0.44,
    unit: Math.min(rect.width, rect.height),
    rect,
  };
}

// Pointer position as an angle around the sky's centre: 0 = straight up,
// turning clockwise, the same measure the renderer draws with.
function pointerAngle(canvas, clientX, clientY) {
  const { cx, cy, rect } = geometry(canvas);
  const dx = clientX - rect.left - cx;
  const dy = clientY - rect.top - cy;
  return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
}

function starPosition(canvas, star) {
  const { cx, cy, unit } = geometry(canvas);
  const rad = ((starAngle(star) - 90) * Math.PI) / 180;
  return {
    x: cx + star.radius * unit * Math.cos(rad),
    y: cy + star.radius * unit * Math.sin(rad),
  };
}

function starAt(canvas, sky, clientX, clientY) {
  const { unit, rect } = geometry(canvas);
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  let best = -1;
  let bestDist = unit * 0.045;
  sky.stars.forEach((star, i) => {
    if (star.settled) return;
    const p = starPosition(canvas, star);
    const d = Math.hypot(px - p.x, py - p.y);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}

// Hooks the canvas up to the game. `handlers` receives:
//   pick(index) — a star was chosen; nudge(deltaDegrees) — arrow keys;
//   dragTo(angleDegrees) — the pointer turned a dragged star;
//   release() — the drag ended; cycle(step) — move the choice along.
export function attachInput(canvas, sky, handlers) {
  let dragging = -1;

  canvas.addEventListener('pointerdown', (event) => {
    const index = starAt(canvas, sky, event.clientX, event.clientY);
    if (index < 0) return;
    dragging = index;
    handlers.pick(index);
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('dragging');
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragging < 0) {
      handlers.hover(starAt(canvas, sky, event.clientX, event.clientY));
      return;
    }
    handlers.dragTo(pointerAngle(canvas, event.clientX, event.clientY));
  });

  const endDrag = () => {
    if (dragging < 0) return;
    dragging = -1;
    canvas.classList.remove('dragging');
    handlers.release();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      // A slow, sleepy nudge: two degrees a press, never a spin.
      handlers.nudge(event.key === 'ArrowRight' ? 2 : -2);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      handlers.cycle(event.shiftKey ? -1 : 1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      handlers.cycle(event.key === 'ArrowDown' ? 1 : -1);
    }
  });
}

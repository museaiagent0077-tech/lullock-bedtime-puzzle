// Lullock — the session itself: one slow rotating puzzle that dims and
// quiets as its stars come home, then ends on a short breathing cue.
// No score, no timer, no fail state, no fast action.

import { createSky, tickSky, trySettle, resetSky, skyQuiet } from './sky.js';
import { drawSky } from './render.js';
import { attachInput } from './input.js';
import { startSound, setQuiet, playSettleChime, playBreathTone } from './sound.js';
import { createBreath, startBreath, tickBreath } from './breath.js';
import { shotPreset, presetSettled } from './shots.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const wordsEl = document.getElementById('words');
const hintEl = document.getElementById('hint');
const againBtn = document.getElementById('again');

const sky = createSky();
const breath = createBreath();

let phase = 'puzzle';
let selected = 0;
let hovered = -1;
let lastWords = '';

const PUZZLE_WORDS = [
  'turn the stars home, slowly',
  'one star rests. the room grows a little darker.',
  'the sky is settling. there is no hurry.',
  'almost there. the night is nearly ready.',
];

function puzzleWords() {
  const settled = sky.settledCount;
  if (settled === 0) return PUZZLE_WORDS[0];
  if (settled <= 2) return PUZZLE_WORDS[1];
  if (settled <= 5) return PUZZLE_WORDS[2];
  return PUZZLE_WORDS[3];
}

function setWords(text) {
  if (text === lastWords) return;
  lastWords = text;
  wordsEl.textContent = text;
}

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function settleStar(star) {
  if (!trySettle(sky, star)) return;
  playSettleChime();
  setQuiet(skyQuiet(sky));
  setWords(puzzleWords());
}

attachInput(canvas, sky, {
  pick(index) {
    selected = index;
    startSound();
  },
  hover(index) {
    hovered = index;
  },
  dragTo(angle) {
    if (phase !== 'puzzle') return;
    const star = sky.stars[selected];
    if (!star || star.settled) return;
    star.angle = angle;
    settleStar(star);
  },
  release() {
    if (phase !== 'puzzle') return;
    const star = sky.stars[selected];
    if (star) settleStar(star);
  },
  nudge(delta) {
    if (phase !== 'puzzle') return;
    startSound();
    const star = sky.stars[selected];
    if (!star || star.settled) return;
    star.angle = (star.angle + delta + 360) % 360;
    settleStar(star);
  },
  cycle(step) {
    const n = sky.stars.length;
    for (let i = 1; i <= n; i += 1) {
      const next = (selected + step * i + n * 10) % n;
      if (!sky.stars[next].settled) {
        selected = next;
        return;
      }
    }
  },
});

againBtn.addEventListener('click', () => {
  resetSky(sky);
  phase = 'puzzle';
  selected = 0;
  againBtn.hidden = true;
  hintEl.hidden = false;
  setWords(puzzleWords());
});

// A screenshot preset only stages the scene; the game still plays the
// same way afterwards.
const shot = shotPreset();
if (shot === 'dimmed') {
  presetSettled(sky, 5);
  setQuiet(skyQuiet(sky));
} else if (shot === 'breathing') {
  presetSettled(sky, 7);
  setQuiet(skyQuiet(sky));
  phase = 'breath';
  hintEl.hidden = true;
  startBreath(breath, 0);
}
setWords(shot === 'breathing' ? 'breathe in…' : puzzleWords());

let lastTime = performance.now();
let breathToneFor = -1;

function frame(nowMs) {
  const dt = Math.min((nowMs - lastTime) / 1000, 0.1);
  lastTime = nowMs;
  const nowSeconds = nowMs / 1000;

  if (phase === 'puzzle') {
    tickSky(sky, dt);
    if (sky.allSettled) {
      phase = 'breath';
      hintEl.hidden = true;
      startBreath(breath, nowSeconds);
      breathToneFor = -1;
      playBreathTone();
    }
  }

  if (phase === 'breath') {
    const result = tickBreath(breath, nowSeconds);
    setWords(result.words);
    if (result.phaseChanged && breath.phase === 'in' && breath.breathsDone < 3) {
      if (breathToneFor !== breath.breathsDone) {
        breathToneFor = breath.breathsDone;
        playBreathTone();
      }
    }
    if (result.finished) {
      phase = 'rest';
      againBtn.hidden = false;
    }
  }

  drawSky(ctx, canvas.clientWidth, canvas.clientHeight, sky, phase === 'puzzle' ? 'puzzle' : 'breath', nowSeconds, selected, hovered);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

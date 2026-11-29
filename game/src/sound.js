// Lullock — sound, made of nothing but soft sine tones. No audio files,
// no network: a low warm pad that starts on the first touch, and a single
// quiet chime when a star comes home. The pad quiets as the sky dims.

let ctx = null;
let padGain = null;
let padOscillators = [];
let masterVolume = 1;
let started = false;

// A slow major chord, low and warm: C3, E3, G3, softened by detune.
const PAD_FREQUENCIES = [130.81, 164.81, 196.0];

function ensureContext() {
  if (ctx) return ctx;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  ctx = new AudioContext();
  padGain = ctx.createGain();
  padGain.gain.value = 0;
  padGain.connect(ctx.destination);
  PAD_FREQUENCIES.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = i === 1 ? 4 : -3;
    const voice = ctx.createGain();
    voice.gain.value = 0.5;
    osc.connect(voice);
    voice.connect(padGain);
    osc.start();
    padOscillators.push(osc);
  });
  return ctx;
}

// Begin the pad after the first touch or keypress: browsers only allow
// sound once the player has done something.
export function startSound() {
  if (started) return;
  const audio = ensureContext();
  if (!audio) return;
  started = true;
  if (audio.state === 'suspended') void audio.resume();
  const now = audio.currentTime;
  padGain.gain.cancelScheduledValues(now);
  padGain.gain.setValueAtTime(0, now);
  padGain.gain.linearRampToValueAtTime(0.05 * masterVolume, now + 4);
}

export function setQuiet(quietFactor) {
  masterVolume = Math.max(0.05, quietFactor);
  if (ctx && padGain && started) {
    padGain.gain.linearRampToValueAtTime(0.05 * masterVolume, ctx.currentTime + 2);
  }
}

// One note, struck softly, fading over four slow seconds.
export function playSettleChime() {
  const audio = ensureContext();
  if (!audio || !started) return;
  if (audio.state === 'suspended') void audio.resume();
  const now = audio.currentTime;
  const notes = [523.25, 659.25, 783.99];
  const note = notes[Math.floor(Math.random() * notes.length)];
  const osc = audio.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = note;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.12 * masterVolume, now + 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 4);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 4.2);
}

// A low, slow breath tone for the closing cue: one soft swell.
export function playBreathTone() {
  const audio = ensureContext();
  if (!audio || !started) return;
  if (audio.state === 'suspended') void audio.resume();
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 196.0;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.05 * masterVolume, now + 2.5);
  gain.gain.linearRampToValueAtTime(0, now + 5);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 5.2);
}

// Tiny synthesized sound effects (WebAudio oscillators, no audio files).
// Audio only starts after the player's first click/keypress, per browser rules.

let context = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (muted) return null;
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, seconds, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export const sfx = {
  playCard() { tone(520, 0.09, 'triangle', 0.06, 760); },
  hit() { tone(180, 0.14, 'square', 0.07, 70); },
  block() { tone(300, 0.1, 'triangle', 0.06, 240); },
  hurt() { tone(140, 0.2, 'sawtooth', 0.07, 80); },
  poison() { tone(700, 0.16, 'sine', 0.05, 320); },
  gold() { tone(990, 0.08, 'sine', 0.05); tone(1320, 0.12, 'sine', 0.05, null, 0.07); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, null, i * 0.11)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.07, null, i * 0.16)); },
  select() { tone(660, 0.05, 'sine', 0.04); },
};

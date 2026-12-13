// Synthesized sound effects (WebAudio oscillators + noise, no audio files).
// The context only starts after the player's first gesture, per browser rules.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export function sfx(name) {
  switch (name) {
    case 'click': tone(620, 0.06, 'triangle', 0.06); break;
    case 'card': noise(0.09, 0.05); tone(440, 0.08, 'triangle', 0.05, 660); break;
    case 'hit': noise(0.14, 0.14); tone(160, 0.16, 'square', 0.08, 70); break;
    case 'bigHit': noise(0.24, 0.2); tone(110, 0.3, 'square', 0.12, 45); break;
    case 'block': tone(300, 0.12, 'triangle', 0.1, 210); noise(0.06, 0.05); break;
    case 'poison': tone(520, 0.22, 'sine', 0.08, 190); break;
    case 'heal': tone(523, 0.16, 'sine', 0.09); tone(784, 0.22, 'sine', 0.09, null, 0.1); break;
    case 'gold': tone(988, 0.09, 'square', 0.05); tone(1319, 0.14, 'square', 0.05, null, 0.07); break;
    case 'power': tone(262, 0.25, 'sawtooth', 0.06, 523); break;
    case 'hurt': tone(220, 0.18, 'sawtooth', 0.1, 110); break;
    case 'die': tone(392, 0.3, 'triangle', 0.1, 98); noise(0.3, 0.08, 0.05); break;
    case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, null, i * 0.12)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.16)); break;
    case 'potion': tone(700, 0.14, 'sine', 0.08, 1200); break;
    case 'achieve': tone(880, 0.14, 'triangle', 0.09); tone(1175, 0.2, 'triangle', 0.09, null, 0.09); break;
    default: break;
  }
}

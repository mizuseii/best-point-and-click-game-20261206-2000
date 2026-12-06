// audio.js — every sound is synthesized with WebAudio: no audio files, no
// network. The context is created on the first click (browsers demand a
// gesture), and every effect is a few oscillators with envelopes.

let ctx = null;
let master = null;

function ensure(state) {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = state && state.muted ? 0 : 0.22;
    master.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

export function unlockAudio(state) {
  if (ensure(state) && ctx.state === 'suspended') ctx.resume();
}

export function setMuted(state, muted) {
  state.muted = muted;
  if (master) master.gain.value = muted ? 0 : 0.22;
}

/** One tone: frequency, start time, length, shape, and volume. */
function tone(freq, at, dur, type = 'sine', vol = 0.5) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.05);
}

function noiseBurst(at, dur, vol = 0.2) {
  if (!ctx || !master) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(gain);
  gain.connect(master);
  src.start(ctx.currentTime + at);
}

/** Play a named effect. Unknown names are silent — never an error. */
export function playSound(state, name) {
  if (!ensure(state)) return;
  if (ctx.state === 'suspended') ctx.resume();
  switch (name) {
    case 'click':
      tone(660, 0, 0.06, 'triangle', 0.25);
      break;
    case 'take':
      tone(520, 0, 0.09, 'triangle', 0.35);
      tone(780, 0.07, 0.12, 'triangle', 0.35);
      break;
    case 'wind':
      for (let i = 0; i < 5; i++) tone(300 + i * 90, i * 0.07, 0.08, 'square', 0.12);
      break;
    case 'tick':
      tone(880, 0, 0.05, 'square', 0.18);
      tone(660, 0.5, 0.05, 'square', 0.18);
      break;
    case 'drawer':
      noiseBurst(0, 0.25, 0.16);
      tone(180, 0.05, 0.2, 'sawtooth', 0.08);
      break;
    case 'unlock':
      tone(440, 0, 0.08, 'triangle', 0.3);
      tone(660, 0.09, 0.14, 'triangle', 0.3);
      break;
    case 'step':
      noiseBurst(0, 0.08, 0.12);
      noiseBurst(0.18, 0.08, 0.12);
      break;
    case 'dud':
      tone(160, 0, 0.16, 'sawtooth', 0.14);
      break;
    case 'caw':
      tone(900, 0, 0.09, 'sawtooth', 0.2);
      tone(700, 0.1, 0.12, 'sawtooth', 0.2);
      break;
    case 'purr':
      tone(55, 0, 0.9, 'sine', 0.4);
      tone(82, 0.1, 0.8, 'sine', 0.2);
      break;
    case 'chime':
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.5, 'sine', 0.35));
      break;
    case 'win':
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.16, 0.7, 'sine', 0.32));
      noiseBurst(0, 0.4, 0.05);
      break;
    default:
      break;
  }
}

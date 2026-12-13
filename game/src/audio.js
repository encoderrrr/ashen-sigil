// audio.js — synthesized WebAudio: card snaps, blade hits, coin chimes and
// a low reliquary drone. No samples, no network, starts on first input.

let ctx = null;
let muted = false;
let droneNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
  catch { return null; }
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (!ensureAudio() || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain = 0.12, freq = 1800, delay = 0) {
  if (!ensureAudio() || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass';
  filter.frequency.value = freq; filter.Q.value = 0.8;
  const amp = ctx.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  card: () => { noiseBurst(0.09, 0.1, 2600); tone(660, 0.08, 'triangle', 0.06, 990); },
  hit: () => { noiseBurst(0.16, 0.2, 900); tone(160, 0.18, 'sawtooth', 0.12, 70); },
  hurt: () => { tone(220, 0.22, 'sawtooth', 0.14, 110); noiseBurst(0.14, 0.14, 600); },
  block: () => { tone(420, 0.14, 'square', 0.07, 300); noiseBurst(0.08, 0.07, 1400); },
  poison: () => { tone(520, 0.3, 'sine', 0.1, 240); tone(780, 0.24, 'sine', 0.06, 360, 0.07); },
  coin: () => { tone(1320, 0.1, 'triangle', 0.1); tone(1760, 0.16, 'triangle', 0.1, null, 0.07); },
  heal: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.28, 'sine', 0.09, null, i * 0.09)); },
  power: () => { tone(196, 0.5, 'triangle', 0.14, 392); tone(587, 0.4, 'sine', 0.08, null, 0.12); },
  die: () => { tone(330, 0.5, 'sawtooth', 0.1, 55); noiseBurst(0.4, 0.12, 400); },
  victory: () => { [523, 659, 784, 1046].forEach((f, i) =>
    tone(f, 0.42, 'triangle', 0.13, null, i * 0.13)); },
  defeat: () => { [392, 330, 262, 196].forEach((f, i) =>
    tone(f, 0.5, 'triangle', 0.12, null, i * 0.18)); },
  turn: () => tone(880, 0.09, 'triangle', 0.07, 1174),
  select: () => tone(740, 0.06, 'triangle', 0.06),
};

export function startDrone() {
  if (!ensureAudio() || droneNodes) return;
  const gain = ctx.createGain(); gain.gain.value = muted ? 0 : 0.035;
  const a = ctx.createOscillator(); a.type = 'sine'; a.frequency.value = 73.4;
  const b = ctx.createOscillator(); b.type = 'sine'; b.frequency.value = 110;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.014;
  lfo.connect(lfoGain).connect(gain.gain);
  a.connect(gain); b.connect(gain); gain.connect(ctx.destination);
  a.start(); b.start(); lfo.start();
  droneNodes = { gain };
}

/**
 * Synthesised UI sounds (no audio files). Disabled by default and never
 * autoplayed; the AudioContext is only created after the visitor turns
 * sound on, which is itself a user gesture.
 */
let ctx: AudioContext | null = null;
let enabled = false;

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (on && !ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (on) void ctx?.resume();
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'square', vol = 0.04) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** A burst of filtered white noise: glass, debris, impacts. */
function noise(start: number, dur: number, vol = 0.08, freq = 3000, q = 0.8) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export type SoundName = 'click' | 'open' | 'close' | 'error' | 'boot' | 'type' | 'crack' | 'crumble' | 'squawk' | 'thud';

export function playSound(name: SoundName) {
  if (!enabled || !ctx) return;
  switch (name) {
    case 'click':
      tone(1400, 0, 0.025, 'square', 0.025);
      break;
    case 'type':
      tone(900 + Math.random() * 300, 0, 0.015, 'square', 0.012);
      break;
    case 'open':
      tone(520, 0, 0.06);
      tone(780, 0.06, 0.08);
      break;
    case 'close':
      tone(700, 0, 0.05);
      tone(420, 0.05, 0.08);
      break;
    case 'error':
      tone(140, 0, 0.18, 'sawtooth', 0.05);
      break;
    case 'crack':
      tone(70, 0, 0.16, 'sine', 0.12); // the thud of the hammer
      noise(0, 0.09, 0.14, 4200, 0.6); // glass snapping
      noise(0.05, 0.25, 0.05, 6500, 1.2); // splinters
      break;
    case 'crumble':
      tone(110, 0, 0.06, 'square', 0.03);
      for (let i = 0; i < 5; i++) noise(0.02 + i * 0.045 + Math.random() * 0.02, 0.04, 0.04, 1800 + Math.random() * 2500, 2);
      break;
    case 'squawk':
      tone(90, 0, 0.08, 'sine', 0.1); // bonk
      tone(1650, 0.01, 0.05, 'square', 0.03);
      tone(1150, 0.06, 0.08, 'square', 0.03);
      noise(0.01, 0.12, 0.04, 5200, 1.5); // feathers
      break;
    case 'thud':
      tone(75, 0, 0.1, 'sine', 0.08);
      noise(0, 0.06, 0.04, 600, 0.8);
      break;
    case 'boot':
      tone(392, 0, 0.1);
      tone(523, 0.1, 0.1);
      tone(784, 0.2, 0.2);
      break;
  }
}

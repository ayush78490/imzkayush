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

export type SoundName = 'click' | 'open' | 'close' | 'error' | 'boot' | 'type';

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
    case 'boot':
      tone(392, 0, 0.1);
      tone(523, 0.1, 0.1);
      tone(784, 0.2, 0.2);
      break;
  }
}

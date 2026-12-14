// Tiny WebAudio synth: no audio files, every sound is made on the spot.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.1, freq = 900, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}
export const sfx = {
  cast()   { noise(0.35, 0.06, 1600); },
  splash() { noise(0.28, 0.14, 700); tone(320, 0.18, 'sine', 0.05, -180); },
  bite()   { tone(880, 0.12, 'triangle', 0.14); tone(1320, 0.16, 'triangle', 0.12, 0, 0.09); },
  hook()   { tone(520, 0.14, 'square', 0.06, 260); noise(0.2, 0.1, 1100); },
  reel()   { tone(1900, 0.03, 'square', 0.025); },
  surge()  { tone(140, 0.4, 'sawtooth', 0.07, -50); noise(0.4, 0.08, 500); },
  snap()   { noise(0.12, 0.18, 2400); tone(900, 0.25, 'sawtooth', 0.06, -700); },
  escape() { tone(600, 0.35, 'sine', 0.08, -380); noise(0.3, 0.08, 800, 0.05); },
  catchBig() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.13, 0, i * 0.11)); },
  coin()   { tone(1568, 0.1, 'square', 0.05); tone(2093, 0.18, 'square', 0.05, 0, 0.07); },
  buy()    { tone(784, 0.12, 'triangle', 0.1); tone(1047, 0.2, 'triangle', 0.1, 0, 0.09); },
  deny()   { tone(220, 0.18, 'square', 0.06, -60); },
};

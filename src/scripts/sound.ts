/**
 * Forest sound, synthesized with the Web Audio API (no audio files).
 * Off by default; the choice is remembered in localStorage (`fj-sound`).
 *
 * Ambience: soft wind, plus crickets at dusk/night or the odd bird at
 * dawn/day (follows <html data-mood>). Effects: page flip, journal open, tick.
 */

type Effect = 'flip' | 'open' | 'tick';

const KEY = 'fj-sound';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let ambient: { stop: () => void } | null = null;
let enabled = readPref();

function readPref() {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
    // Two seconds of soft (brown-ish) noise, reused by everything.
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noiseSource(c: AudioContext, loop = false) {
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = loop;
  return src;
}

// ---------------------------------------------------------------------------
// Mood
// ---------------------------------------------------------------------------
function isNight() {
  const mood = document.documentElement.dataset.mood;
  if (mood) return mood === 'night' || mood === 'dusk';
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h < 5 || h >= 16.5;
}

// ---------------------------------------------------------------------------
// Ambience
// ---------------------------------------------------------------------------
function startAmbient() {
  const c = audio();
  if (!c || !master || ambient) return;
  const out = c.createGain();
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(1, c.currentTime + 5);
  out.connect(master);

  // Breeze: a very quiet, heavily filtered noise bed that swells slowly,
  // more "air" than "wind".
  const wind = noiseSource(c, true);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 240;
  lp.Q.value = 0.3;
  const lp2 = c.createBiquadFilter();
  lp2.type = 'lowpass';
  lp2.frequency.value = 520;
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 60;
  const windGain = c.createGain();
  windGain.gain.value = 0.03;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.045;
  const lfoDepth = c.createGain();
  lfoDepth.gain.value = 0.012;
  lfo.connect(lfoDepth).connect(windGain.gain);
  wind.connect(hp).connect(lp).connect(lp2).connect(windGain).connect(out);
  wind.start();
  lfo.start();

  // Crickets or birds, scheduled with a little randomness.
  let timer = 0;
  const schedule = () => {
    if (isNight()) cricket(c, out);
    else if (Math.random() < 0.6) bird(c, out);
    timer = window.setTimeout(schedule, isNight() ? 2400 + Math.random() * 3600 : 5000 + Math.random() * 8000);
  };
  timer = window.setTimeout(schedule, 1200);

  ambient = {
    stop() {
      window.clearTimeout(timer);
      const t = c.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(0, t + 0.6);
      window.setTimeout(() => {
        wind.stop();
        lfo.stop();
        out.disconnect();
      }, 700);
    },
  };
}

function stopAmbient() {
  ambient?.stop();
  ambient = null;
}

function cricket(c: AudioContext, out: AudioNode) {
  const t0 = c.currentTime + 0.02;
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 4200 + Math.random() * 500;
  const g = c.createGain();
  g.gain.value = 0;
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.6 - 0.8;
  const pulses = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < pulses; i++) {
    const t = t0 + i * 0.065;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.0045 + Math.random() * 0.002, t + 0.012);
    g.gain.linearRampToValueAtTime(0, t + 0.04);
  }
  osc.connect(g).connect(pan).connect(out);
  osc.start(t0);
  osc.stop(t0 + pulses * 0.065 + 0.05);
}

function bird(c: AudioContext, out: AudioNode) {
  const t0 = c.currentTime + 0.02;
  const base = 2300 + Math.random() * 900;
  const notes = 2 + Math.floor(Math.random() * 3);
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.4 - 0.7;
  pan.connect(out);
  for (let i = 0; i < notes; i++) {
    const t = t0 + i * 0.17;
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.05);
    osc.frequency.exponentialRampToValueAtTime(base * 1.1, t + 0.11);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.006, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(g).connect(pan);
    osc.start(t);
    osc.stop(t + 0.13);
  }
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------
export function sfx(effect: Effect) {
  if (!enabled) return;
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime + 0.005;

  if (effect === 'flip' || effect === 'open') {
    // A soft paper "fwip": low-passed noise that swells gently and closes
    // down, then a muted tap as the page settles.
    const long = effect === 'open';
    const len = long ? 0.55 : 0.36;
    const src = noiseSource(c);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.4;
    lp.frequency.setValueAtTime(2200, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + len);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(long ? 0.1 : 0.08, t + len * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(lp).connect(g).connect(master);
    src.start(t);
    src.stop(t + len + 0.05);

    const tapAt = t + len * 0.78;
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(long ? 150 : 210, tapAt);
    osc.frequency.exponentialRampToValueAtTime(long ? 70 : 140, tapAt + 0.14);
    const tg = c.createGain();
    tg.gain.setValueAtTime(0.0001, tapAt);
    tg.gain.exponentialRampToValueAtTime(long ? 0.09 : 0.045, tapAt + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.0001, tapAt + 0.16);
    osc.connect(tg).connect(master);
    osc.start(tapAt);
    osc.stop(tapAt + 0.2);
  }
  if (effect === 'tick') {
    const osc = c.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.05);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.04, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.08);
  }
}

// ---------------------------------------------------------------------------
// Toggle buttons
// ---------------------------------------------------------------------------
const toggles = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]'));

function render() {
  for (const b of toggles) {
    b.setAttribute('aria-pressed', String(enabled));
    const label = b.querySelector('[data-sound-label]');
    if (label) label.textContent = enabled ? 'Sound on' : 'Sound off';
  }
}

function setEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    /* ignore */
  }
  render();
  if (on) startAmbient();
  else stopAmbient();
}

toggles.forEach((b) => b.addEventListener('click', () => setEnabled(!enabled)));
render();

// Browsers only allow audio after a user gesture: if sound was left on,
// start the ambience on the first click or key press.
if (enabled) {
  const kick = (e: Event) => {
    if ((e.target as HTMLElement | null)?.closest('[data-sound-toggle]')) return;
    if (enabled) startAmbient();
  };
  window.addEventListener('pointerdown', kick, { once: true });
  window.addEventListener('keydown', kick, { once: true });
}

// Pause when the tab is hidden.
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) void ctx.suspend();
  else if (enabled) void ctx.resume();
});

import { sfx } from './sound';
import './fireflies';
/**
 * Landing page behaviour: time-of-day moods, very subtle parallax, the
 * journal-opening animation, and the "entries found" counter.
 */

type Mood = 'dawn' | 'day' | 'dusk' | 'night';
type Mode = 'current' | Mood;

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------------------
// Time of day
// ---------------------------------------------------------------------------
const MODES: Mode[] = ['current', 'dawn', 'day', 'dusk', 'night'];
const LABEL: Record<Mood, string> = { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };

/** Map the visitor's clock to the nearest mood. (Smooth interpolation comes later.) */
function moodForNow(d = new Date()): Mood {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h < 5) return 'night';
  if (h < 8) return 'dawn';
  if (h < 16.5) return 'day';
  if (h < 20) return 'dusk';
  return 'night';
}

// ?mood=dusk (etc.) opens the page in a fixed mood: handy for sharing and testing.
const requested = new URLSearchParams(location.search).get('mood') as Mode | null;
let mode: Mode = requested && MODES.includes(requested) ? requested : 'current';
const button = document.querySelector<HTMLButtonElement>('[data-time-button]');
const label = document.querySelector<HTMLElement>('[data-time-label]');

function applyMode() {
  const mood = mode === 'current' ? moodForNow() : mode;
  root.dataset.mood = mood;
  if (label) label.textContent = mode === 'current' ? `Now · ${LABEL[mood]}` : LABEL[mood];
  button?.setAttribute(
    'aria-label',
    mode === 'current'
      ? `Time of day: ${LABEL[mood]}, following your clock. Click to change.`
      : `Time of day: ${LABEL[mood]}. Click to change.`,
  );
}

button?.addEventListener('click', () => {
  sfx('tick');
  mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
  applyMode();
});
applyMode();
setInterval(() => mode === 'current' && applyMode(), 60_000);

// ---------------------------------------------------------------------------
// Framing: the 1440×900 scene is cropped to fit the screen. Keep the stump and
// cabin in frame, and tell the sky which part of the scene is visible so the
// sun and moon stay on screen at any size.
// ---------------------------------------------------------------------------
const landing = document.querySelector<HTMLElement>('.landing');
const stageEl = document.querySelector<HTMLElement>('[data-stage]');
const FOCUS_X = 860; // between the journal stump (690) and the cabin (1180)

function frame() {
  if (!landing || !stageEl) return;
  const vw = landing.clientWidth;
  const vh = landing.clientHeight;
  const W = stageEl.clientWidth;
  const H = (W * 900) / 1440;
  const scale = W / 1440;
  // Horizontal position: centre on the focus point, without showing gaps.
  const left = Math.min(0, Math.max(vw - W, vw / 2 - FOCUS_X * scale));
  stageEl.style.left = `${left}px`;
  stageEl.style.translate = '0 0';

  const visL = -left / scale;
  const visW = Math.min(1440, vw / scale);
  const visT = Math.max(0, (H - vh) / scale);
  const pad = Math.min(90, visW * 0.12);
  // On tall screens the headline fills the upper left, so keep the sun and
  // moon to the right half of the sky there.
  const portrait = vw / vh < 1.1;
  const start = portrait ? visW * 0.45 : pad;
  stageEl.style.setProperty('--vis-l', `${(visL + start).toFixed(1)}px`);
  stageEl.style.setProperty('--vis-k', ((visW - start - pad) / 1440).toFixed(4));
  // Heights are remapped into the visible sky above the treeline (~y 450),
  // so a low dusk sun never sinks behind the trees when the top is cropped.
  const SKY_BOTTOM = 420;
  stageEl.style.setProperty('--vis-t', `${visT.toFixed(1)}px`);
  stageEl.style.setProperty('--vis-ky', Math.max(0.25, (SKY_BOTTOM - visT) / SKY_BOTTOM).toFixed(4));
  // Keep the disc below the top menu, and below the headline on tall screens.
  const intro = document.querySelector<HTMLElement>('.intro');
  const minPx = portrait && intro ? intro.getBoundingClientRect().bottom - landing.getBoundingClientRect().top + 70 : 130;
  stageEl.style.setProperty('--vis-min', `${(minPx / scale).toFixed(1)}px`);
}
frame();
if (landing) new ResizeObserver(frame).observe(landing);

// ---------------------------------------------------------------------------
// Parallax: very subtle, slow, throttled to one update per frame.
// Layers carry data-depth = max offset in scene units.
// ---------------------------------------------------------------------------
const stage = document.querySelector<HTMLElement>('[data-stage]');
const layers = Array.from(document.querySelectorAll<HTMLElement | SVGGElement>('[data-depth]'));
let px = 0;
let py = 0;
let queued = false;

function paint() {
  queued = false;
  // HTML layers move in CSS px, SVG layers in scene units: convert.
  const scale = stage ? stage.clientWidth / 1440 : 1;
  for (const el of layers) {
    const depth = Number(el.dataset.depth) || 0;
    const k = el instanceof SVGElement ? 1 : scale;
    el.style.transform = `translate(${(-px * depth * k).toFixed(2)}px, ${(-py * depth * 0.4 * k).toFixed(2)}px)`;
  }
}

function onPointer(e: PointerEvent) {
  if (reduceMotion.matches || e.pointerType !== 'mouse') return;
  px = e.clientX / window.innerWidth - 0.5;
  py = e.clientY / window.innerHeight - 0.5;
  if (!queued) {
    queued = true;
    requestAnimationFrame(paint);
  }
}
window.addEventListener('pointermove', onPointer, { passive: true });

// ---------------------------------------------------------------------------
// Opening the journal: the cover swings open (~0.95s), the inside page
// shows for a beat, then the book zooms in as the page fades to the journal.
// ---------------------------------------------------------------------------
let opening = false;
document.querySelectorAll<HTMLAnchorElement>('[data-open-journal]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (reduceMotion.matches) return; // follow the link straight away
    e.preventDefault();
    if (opening) return;
    opening = true;
    document.body.classList.add('is-opening');
    sfx('open');
    window.setTimeout(() => document.body.classList.add('is-leaving'), 1350);
    window.setTimeout(() => {
      window.location.href = link.href;
    }, 2000);
  });
});

// Coming back with the browser's back button restores the page from cache:
// make sure the book is closed again.
window.addEventListener('pageshow', () => {
  opening = false;
  document.body.classList.remove('is-opening', 'is-leaving');
});

// ---------------------------------------------------------------------------
// Entries found counter (pages the visitor has opened in the journal).
// ---------------------------------------------------------------------------
const found = document.querySelector<HTMLElement>('[data-found]');
try {
  const seen = JSON.parse(localStorage.getItem('fj-found') ?? '[]');
  if (found && Array.isArray(seen)) found.textContent = String(Math.min(seen.length, Number(found.dataset.total) || seen.length));
} catch {
  /* storage unavailable: leave it at 0 */
}

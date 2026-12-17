import { sfx } from './sound';
/**
 * Journal behaviour: one spread at a time, page-flip animation, pager with
 * leaf dots, tabs, arrow keys, swipe, deep links (#about, #projects, #beyond,
 * or a spread id) and the "entries found" counter shared with the landing.
 */

const pages = document.querySelector<HTMLElement>('[data-pages]');
const spreads = Array.from(document.querySelectorAll<HTMLElement>('.spread'));
const leaf = document.querySelector<HTMLElement>('[data-leaf]');
const prevBtn = document.querySelector<HTMLButtonElement>('[data-prev]');
const nextBtn = document.querySelector<HTMLButtonElement>('[data-next]');
const pos = document.querySelector<HTMLElement>('[data-pos]');
const dotsEls = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-go]'));
const tabs = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-tab]'));
const announce = document.querySelector<HTMLElement>('[data-announce]');
const foundEl = document.querySelector<HTMLElement>('[data-found]');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrow = window.matchMedia('(max-width: 900px)');
const FOUND_KEY = 'fj-found';

let current = -1;
let busy = false;

// ---------------------------------------------------------------------------
// Entries found (stored as a list of spread ids).
// ---------------------------------------------------------------------------
function readFound(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(FOUND_KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function markFound(id: string) {
  const found = readFound();
  if (!found.includes(id)) {
    found.push(id);
    try {
      localStorage.setItem(FOUND_KEY, JSON.stringify(found));
    } catch {
      /* storage unavailable */
    }
  }
  if (foundEl) foundEl.textContent = String(found.filter((f) => spreads.some((s) => s.id === f)).length);
}

// ---------------------------------------------------------------------------
// Hash ↔ spread
// ---------------------------------------------------------------------------
function indexFromHash(hash: string): number {
  let id = hash.replace(/^#/, '');
  if (id === 'projects') id = 'entries';
  if (!id) return 0;
  if (id === 'entries' || id === 'beyond' || id === 'about') {
    return Math.max(0, spreads.findIndex((s) => s.dataset.section === id));
  }
  const i = spreads.findIndex((s) => s.id === id);
  return i >= 0 ? i : 0;
}

// ---------------------------------------------------------------------------
// Showing a spread
// ---------------------------------------------------------------------------
function redraw(spread: HTMLElement) {
  // Restart the ink draw-in on the sketches of this spread.
  spread.classList.remove('is-drawing');
  void spread.offsetWidth;
  spread.classList.add('is-drawing');
}

function activate(i: number) {
  spreads.forEach((s, k) => s.classList.toggle('is-active', k === i));
  const spread = spreads[i];
  current = i;
  redraw(spread);
  markFound(spread.id);

  const total = spreads.length;
  if (pos) pos.textContent = `Page ${i + 1} of ${total}`;
  prevBtn?.setAttribute('aria-disabled', String(i === 0));
  nextBtn?.setAttribute('aria-disabled', String(i === total - 1));
  dotsEls.forEach((d, k) => {
    d.classList.toggle('is-filled', k <= i);
    d.setAttribute('aria-current', String(k === i));
  });
  tabs.forEach((t) => t.setAttribute('aria-current', String(t.dataset.tab === spread.dataset.section)));

  const title = spread.querySelector('h2')?.textContent?.trim() ?? '';
  if (announce) announce.textContent = `Page ${i + 1} of ${total}: ${title}`;
  history.replaceState(null, '', `#${spread.id}`);
}

function go(to: number, focusHeading = false) {
  if (busy || to === current || to < 0 || to >= spreads.length) return;
  const dir = to > current ? 'next' : 'prev';
  sfx('flip');
  const done = () => {
    if (focusHeading) spreads[to].querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };

  // Phones and reduced motion: a quick slide/fade instead of a page turn.
  if (reduceMotion.matches || narrow.matches || !leaf || !pages) {
    activate(to);
    if (pages && !reduceMotion.matches) {
      pages.style.setProperty('--fade-from', dir === 'next' ? '16px' : '-16px');
      pages.classList.remove('is-fading');
      void pages.offsetWidth;
      pages.classList.add('is-fading');
    }
    if (narrow.matches) pages?.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    done();
    return;
  }

  busy = true;
  leaf.className = `leaf ${dir}`;
  void leaf.offsetWidth;
  leaf.classList.add('is-turning');
  requestAnimationFrame(() => leaf.classList.add('go'));
  // Swap the content halfway through, while the leaf is edge-on.
  window.setTimeout(() => activate(to), 360);
  window.setTimeout(() => {
    leaf.className = 'leaf';
    busy = false;
    done();
  }, 760);
}

// Headings receive focus after tab/pager navigation (for screen readers).
spreads.forEach((s) => s.querySelector('h2')?.setAttribute('tabindex', '-1'));

prevBtn?.addEventListener('click', () => go(current - 1));
nextBtn?.addEventListener('click', () => go(current + 1));
dotsEls.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.go))));
tabs.forEach((t) =>
  t.addEventListener('click', (e) => {
    e.preventDefault();
    go(indexFromHash(t.getAttribute('href') ?? ''), true);
  }),
);

document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const el = e.target as HTMLElement;
  if (el.closest('input, textarea, select, [contenteditable], dialog[open]')) return;
  if (e.key === 'ArrowRight') go(current + 1);
  if (e.key === 'ArrowLeft') go(current - 1);
});

// Swipe on touch screens.
let touchX = 0;
let touchY = 0;
pages?.addEventListener(
  'touchstart',
  (e) => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  },
  { passive: true },
);
pages?.addEventListener(
  'touchend',
  (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx < 0 ? 1 : -1));
  },
  { passive: true },
);

window.addEventListener('hashchange', () => go(indexFromHash(location.hash)));

activate(indexFromHash(location.hash));

// ---------------------------------------------------------------------------
// Fit: on wide screens, if the book (sized by its longest page) would make the
// window scroll, scale the whole book down just enough to fit, never below
// 72%. Phones scroll normally.
// ---------------------------------------------------------------------------
const bookWrap = document.querySelector<HTMLElement>('.book-wrap');
function fit() {
  if (!bookWrap) return;
  bookWrap.style.zoom = '';
  if (narrow.matches) return;
  for (let i = 0; i < 2; i++) {
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over <= 0) return;
    const current = Number(bookWrap.style.zoom || 1);
    const h = bookWrap.getBoundingClientRect().height;
    const next = Math.max(0.72, current * ((h - over - 2) / h));
    bookWrap.style.zoom = next.toFixed(3);
  }
}
let fitTimer = 0;
const scheduleFit = () => {
  window.clearTimeout(fitTimer);
  fitTimer = window.setTimeout(fit, 60);
};
window.addEventListener('resize', scheduleFit);
narrow.addEventListener('change', scheduleFit);
// Re-fit whenever the pages' natural size changes (fonts loading, etc.).
if (pages && 'ResizeObserver' in window) {
  let lastW = 0;
  new ResizeObserver(([e]) => {
    const w = Math.round(e.contentRect.width);
    if (w !== lastW) {
      lastW = w;
      scheduleFit();
    }
  }).observe(pages);
}
document.fonts?.ready.then(scheduleFit);
window.addEventListener('load', scheduleFit, { once: true });
scheduleFit();
// A #link would make the browser jump-scroll to that spread; keep the whole
// book in view instead.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const toTop = () => window.scrollTo(0, 0);
toTop();
requestAnimationFrame(toTop);
// The browser's own jump to the #fragment can land after load; undo it too.
if (document.readyState === 'complete') setTimeout(toTop, 0);
else window.addEventListener('load', () => setTimeout(toTop, 0), { once: true });

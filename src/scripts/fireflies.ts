/**
 * Fireflies are shy: when the cursor comes close they drift a little way
 * away from it, then wander back home once it has gone. Mouse/trackpad only; off for reduced motion.
 * Each firefly's wrapper <g data-ff> gets an SVG translate in scene units;
 * its own CSS bobbing animation keeps running inside.
 */

const svg = document.querySelector<SVGSVGElement>('svg.scene');
const group = document.querySelector<SVGGElement>('[data-fireflies]');
const fine = window.matchMedia('(pointer: fine)');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const RADIUS = 150; // scene units: how close the cursor must be
const MAX_PUSH = 34; // furthest a firefly will drift from home

interface Fly {
  el: SVGGElement;
  x: number;
  y: number;
  ox: number;
  oy: number;
  phase: number;
}

if (svg && group && fine.matches && !reduce.matches) {
  const flies: Fly[] = Array.from(group.querySelectorAll<SVGGElement>('[data-ff]')).map((el, i) => ({
    el,
    x: Number(el.dataset.x),
    y: Number(el.dataset.y),
    ox: 0,
    oy: 0,
    phase: i * 1.7,
  }));

  let pointer: { x: number; y: number } | null = null;
  let raf = 0;

  const toScene = (cx: number, cy: number) => {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  const tick = (now: number) => {
    let moving = false;
    const t = now / 1000;
    for (const f of flies) {
      let tx = 0;
      let ty = 0;
      if (pointer) {
        const dx = pointer.x - f.x;
        const dy = pointer.y - f.y;
        const d = Math.hypot(dx, dy);
        if (d < RADIUS) {
          // Closer cursor = bigger nudge away, with a faint wobble.
          const push = MAX_PUSH * (1 - d / RADIUS) ** 1.5;
          const k = d > 0 ? push / d : 0;
          tx = -dx * k + Math.cos(t * 0.7 + f.phase) * 2.5;
          ty = -dy * k + Math.sin(t * 0.8 + f.phase) * 2;
        }
      }
      // Ease toward the target: slow, floaty.
      f.ox += (tx - f.ox) * 0.02;
      f.oy += (ty - f.oy) * 0.02;
      if (Math.abs(f.ox) < 0.05 && Math.abs(f.oy) < 0.05 && !tx && !ty) {
        f.ox = 0;
        f.oy = 0;
      } else {
        moving = true;
      }
      f.el.setAttribute('transform', `translate(${f.ox.toFixed(2)} ${f.oy.toFixed(2)})`);
    }
    raf = moving || pointer ? requestAnimationFrame(tick) : 0;
  };

  const start = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer = toScene(e.clientX, e.clientY);
      start();
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
    start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
}

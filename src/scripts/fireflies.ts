/**
 * Fireflies drift toward the cursor when it comes near, circle it lazily,
 * and wander back when it leaves. Mouse/trackpad only; off for reduced motion.
 * Each firefly's wrapper <g data-ff> gets an SVG translate in scene units;
 * its own CSS bobbing animation keeps running inside.
 */

const svg = document.querySelector<SVGSVGElement>('svg.scene');
const group = document.querySelector<SVGGElement>('[data-fireflies]');
const fine = window.matchMedia('(pointer: fine)');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const RADIUS = 210; // scene units: how close the cursor must be
const MAX_PULL = 90; // furthest a firefly will travel from home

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
          // Closer cursor = stronger pull; stop short so they hover around
          // it, with a slow orbit so they don't stack on one point.
          const pull = Math.min(MAX_PULL, d * 0.75) * (1 - d / RADIUS) ** 0.6;
          const k = d > 0 ? pull / d : 0;
          tx = dx * k + Math.cos(t * 0.9 + f.phase) * 14;
          ty = dy * k + Math.sin(t * 1.1 + f.phase) * 10;
        }
      }
      // Ease toward the target: slow, floaty.
      f.ox += (tx - f.ox) * 0.035;
      f.oy += (ty - f.oy) * 0.035;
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

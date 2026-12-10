/**
 * Build-time generators for the hand-inked (linocut-style) forest scene.
 *
 * Everything here runs once during `astro build` and outputs plain SVG path
 * strings, so the browser only receives static shapes. The wobble that makes
 * lines look hand-cut is baked into the points (no runtime SVG filters).
 */

export type Rng = () => number;

/** Small deterministic PRNG (mulberry32) so the scene is identical every build. */
export function rng(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];
const f = (n: number) => (Math.round(n * 10) / 10).toString();
const between = (r: Rng, a: number, b: number) => a + r() * (b - a);

/** Signed area (shoelace). Used to give every shape the same winding. */
function area(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

/**
 * Many shapes are merged into one <path>. With the default nonzero fill
 * rule, overlapping shapes drawn in opposite directions cancel out and punch
 * see-through holes, so every polygon is normalised to the same winding.
 */
function wind(pts: Pt[]): Pt[] {
  return area(pts) < 0 ? [...pts].reverse() : pts;
}

function poly(pts: Pt[]): string {
  return 'M' + wind(pts).map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}

/**
 * A tapered stroke shaped like a gouge mark: thin at both ends, widest in the
 * middle. `bend` curves it slightly to one side.
 */
export function taper(x1: number, y1: number, x2: number, y2: number, w: number, bend = 0): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (x1 + x2) / 2 + nx * bend;
  const my = (y1 + y2) / 2 + ny * bend;
  return (
    `M${f(x1)} ${f(y1)}` +
    `Q${f(mx + nx * w)} ${f(my + ny * w)} ${f(x2)} ${f(y2)}` +
    `Q${f(mx - nx * w)} ${f(my - ny * w)} ${f(x1)} ${f(y1)}Z`
  );
}

/** Jagged edge between two points, like needles cut along a branch. */
function jag(r: Rng, a: Pt, b: Pt, steps: number, amp: number): Pt[] {
  const out: Pt[] = [];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let k = 1; k < steps; k++) {
    const t = k / steps;
    const s = (k % 2 ? 1 : -0.6) * amp * between(r, 0.5, 1.2);
    out.push([a[0] + dx * t + nx * s, a[1] + dy * t + ny * s]);
  }
  out.push(b);
  return out;
}

export interface TreeInk {
  fill: string;
  carve: string;
}

/**
 * A conifer silhouette with drooping tiers, plus light "carved" strokes on the
 * lit side (`light` = 1 for light from the right, -1 from the left).
 */
export function pine(r: Rng, cx: number, base: number, h: number, w: number, light = 1, carveDensity = 1): TreeInk {
  const tiers = 5 + Math.floor(r() * 3);
  const trunkH = h * 0.07;
  const top = base - h;
  const crown = h - trunkH;
  const lean = between(r, -0.025, 0.025) * h;
  const tierInfo: { yt: number; yb: number; hw: number }[] = [];

  for (let i = 0; i < tiers; i++) {
    const t = (i + 1) / tiers;
    const yb = top + crown * (0.12 + 0.88 * t) + between(r, -2, 2);
    const hw = (w / 2) * (0.22 + 0.78 * Math.pow(t, 0.9)) * between(r, 0.85, 1.12);
    const yt = i === 0 ? top : tierInfo[i - 1].yb - (crown / tiers) * between(r, 0.3, 0.45);
    tierInfo.push({ yt, yb, hw });
  }

  const side = (sign: number): Pt[] => {
    const pts: Pt[] = [];
    let cur: Pt = [cx + lean, top];
    tierInfo.forEach(({ yb, hw }, i) => {
      const k = 1 - (yb - top) / crown; // 1 near the top, 0 at the bottom
      const tip: Pt = [cx + lean * k + sign * hw, yb + between(r, 0, 5)];
      pts.push(...jag(r, cur, tip, 3 + Math.floor(r() * 3), Math.max(1.2, w * 0.025)));
      if (i < tierInfo.length - 1) {
        cur = [cx + lean * k + sign * hw * between(r, 0.38, 0.55), yb - (crown / tiers) * between(r, 0.25, 0.4)];
        pts.push(cur);
      }
    });
    return pts;
  };

  const left = side(-1);
  const right = side(1).reverse();
  const tw = Math.max(1.6, w * 0.045);
  const last = tierInfo[tierInfo.length - 1].yb;
  const pts: Pt[] = [
    [cx + lean, top - between(r, 2, 6)],
    ...left,
    [cx - tw, last],
    [cx - tw * 1.2, base + 2],
    [cx + tw * 1.2, base + 2],
    [cx + tw, last],
    ...right,
  ];

  let carve = '';
  tierInfo.forEach(({ yt, yb, hw }) => {
    const n = Math.round(between(r, 1, 3.4) * carveDensity);
    for (let j = 0; j < n; j++) {
      const k = 1 - (yb - top) / crown;
      const x0 = cx + lean * k + light * between(r, 0.5, hw * 0.25);
      const y0 = between(r, yt + (yb - yt) * 0.25, yt + (yb - yt) * 0.6);
      const x1 = cx + lean * k + light * hw * between(r, 0.45, 0.85);
      const y1 = yb - between(r, 1, (yb - yt) * 0.25);
      carve += taper(x0, y0, x1, y1, Math.max(0.5, w * between(r, 0.008, 0.016)), between(r, -2, 2));
    }
  });

  return { fill: poly(pts), carve };
}

/** A round, leafy (deciduous) tree: bumpy canopy on a short trunk. */
export function leafy(r: Rng, cx: number, base: number, h: number, w: number, light = 1, carveDensity = 1): TreeInk {
  const R = w / 2;
  const cy = base - h + R * 0.95;
  const n = 22;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const bump = 0.86 + 0.18 * Math.sin(a * 5 + r() * 2) + between(r, -0.05, 0.05);
    const squash = Math.sin(a) > 0 ? 0.82 : 1.05; // flatter underside
    pts.push([cx + Math.cos(a) * R * bump, cy + Math.sin(a) * R * bump * squash]);
  }
  const lobes = wind(pts);
  pts.splice(0, pts.length, ...lobes);
  // Smooth closed curve through midpoints, giving soft lobes.
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${f(mid(pts[n - 1], pts[0])[0])} ${f(mid(pts[n - 1], pts[0])[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += `Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`;
  }
  d += 'Z';
  const tw = Math.max(1.8, w * 0.05);
  d += poly([
    [cx - tw, cy + R * 0.5],
    [cx - tw * 1.4, base + 2],
    [cx + tw * 1.4, base + 2],
    [cx + tw, cy + R * 0.5],
  ]);

  let carve = '';
  const count = Math.round(between(r, 4, 7) * carveDensity);
  for (let j = 0; j < count; j++) {
    const a = between(r, -Math.PI * 0.85, -Math.PI * 0.1) + (light < 0 ? -Math.PI * 0.4 : 0);
    const rr = R * between(r, 0.35, 0.8);
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    const len = R * between(r, 0.18, 0.32);
    carve += taper(x, y, x + light * len, y + len * 0.35, Math.max(0.5, w * 0.012), -light * 2.5);
  }
  return { fill: d, carve };
}

export interface LineOpts {
  seed: number;
  count: number;
  x0: number;
  x1: number;
  base: number;
  baseJitter: number;
  hMin: number;
  hMax: number;
  widthRatio: number;
  leafyChance: number;
  light?: number;
  carveDensity?: number;
  /** Keep trees out of these [from, to] x ranges (e.g. behind the cabin). */
  avoid?: [number, number][];
}

/** A row of mixed trees merged into a single fill path and a single carve path. */
export function treeline(o: LineOpts): TreeInk {
  const r = rng(o.seed);
  let fill = '';
  let carve = '';
  for (let i = 0; i < o.count; i++) {
    const x = o.x0 + ((o.x1 - o.x0) * (i + between(r, 0.1, 0.9))) / o.count;
    if (o.avoid?.some(([a, b]) => x > a && x < b)) continue;
    const h = between(r, o.hMin, o.hMax);
    const base = o.base + between(r, -o.baseJitter, o.baseJitter);
    const isLeafy = r() < o.leafyChance;
    const t = isLeafy
      ? leafy(r, x, base, h * 0.58, h * o.widthRatio * 1.15, o.light ?? 1, o.carveDensity ?? 1)
      : pine(r, x, base, h, h * o.widthRatio, o.light ?? 1, o.carveDensity ?? 1);
    fill += t.fill;
    carve += t.carve;
  }
  return { fill, carve };
}

/** Gentle rolling ground under a treeline, so trunks don't float. */
export function ground(seed: number, y: number, amp: number, x0 = -40, x1 = 1480, bottom = 940): string {
  const r = rng(seed);
  const pts: Pt[] = [[x0, bottom]];
  for (let x = x0; x <= x1; x += 40) {
    pts.push([x, y + Math.sin(x / 210 + r()) * amp + between(r, -2, 2)]);
  }
  pts.push([x1, bottom]);
  return poly(pts);
}

/**
 * Engraved fog: rows of long, slightly wavy dashes, densest in the middle of
 * the band. Returns paths grouped by opacity so they can be styled.
 */
export function fogLines(seed: number, y0: number, y1: number, gap = 7, keep = 1, x0 = -60, x1 = 1500): { d: string; o: number }[] {
  const r = rng(seed);
  const rows: { d: string; o: number }[] = [];
  for (let y = y0; y <= y1; y += gap) {
    const t = (y - y0) / (y1 - y0);
    const o = Math.sin(t * Math.PI); // fade at the edges of the band
    let d = '';
    let x = x0 + between(r, 0, 60);
    while (x < x1) {
      const len = between(r, 40, 220);
      const yy = y + between(r, -1.5, 1.5);
      const amp = between(r, 0.6, 2);
      if (r() < keep) d += `M${f(x)} ${f(yy)}Q${f(x + len / 2)} ${f(yy - amp)} ${f(x + len)} ${f(yy)}`;
      x += len + between(r, 10, 70);
    }
    rows.push({ d, o: Math.round(o * 100) / 100 });
  }
  return rows;
}

/** Grass blades along a ground edge, as tapered filled shapes. */
export function grass(seed: number, x0: number, x1: number, y: number, hMin: number, hMax: number, density = 1): string {
  const r = rng(seed);
  let d = '';
  for (let x = x0; x < x1; x += between(r, 2.5, 6) / density) {
    const h = between(r, hMin, hMax);
    const lean = between(r, -0.45, 0.45) * h;
    const w = between(r, 1.2, 2.6);
    const by = y + between(r, -2, 3);
    d += `M${f(x - w)} ${f(by)}Q${f(x + lean * 0.3)} ${f(by - h * 0.6)} ${f(x + lean)} ${f(by - h)}Q${f(x + lean * 0.3 + w * 0.4)} ${f(by - h * 0.55)} ${f(x + w)} ${f(by)}Z`;
  }
  return d;
}

/** A fern frond: a curved stem with leaflets that shrink towards the tip. */
export function fern(seed: number, sx: number, sy: number, cx: number, cy: number, ex: number, ey: number, size: number): string {
  const r = rng(seed);
  const q = (t: number): Pt => {
    const u = 1 - t;
    return [u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sy + 2 * u * t * cy + t * t * ey];
  };
  let d = taper(sx, sy, ex, ey, 1.6, 0);
  const n = 16;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const [x, y] = q(t);
    const [x2, y2] = q(Math.min(1, t + 0.01));
    const ang = Math.atan2(y2 - y, x2 - x);
    const len = size * (1 - t * 0.85) * between(r, 0.85, 1.1);
    for (const s of [-1, 1]) {
      const a = ang + s * 1.05;
      d += taper(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len + len * 0.25, Math.max(1, len * 0.16), s * len * 0.12);
    }
  }
  return d;
}

/** Contour hatching that follows a ridge line downwards (for the mountain). */
export function contours(seed: number, ridge: Pt[], rows: number, spacing: number): { d: string; o: number }[] {
  const r = rng(seed);
  const out: { d: string; o: number }[] = [];
  for (let k = 1; k <= rows; k++) {
    let d = '';
    const dy = k * spacing;
    for (let i = 0; i < ridge.length - 1; i++) {
      // Break each segment into dashes so the shading reads as hand-cut lines.
      const [ax, ay] = ridge[i];
      const [bx, by] = ridge[i + 1];
      let t = between(r, 0, 0.2);
      while (t < 1) {
        const t2 = Math.min(1, t + between(r, 0.15, 0.5));
        if (r() > 0.25) {
          d +=
            `M${f(ax + (bx - ax) * t)} ${f(ay + (by - ay) * t + dy + between(r, -1.5, 1.5))}` +
            `L${f(ax + (bx - ax) * t2)} ${f(ay + (by - ay) * t2 + dy + between(r, -1.5, 1.5))}`;
        }
        t = t2 + between(r, 0.04, 0.12);
      }
    }
    out.push({ d, o: Math.round((1 - k / (rows + 1)) * 100) / 100 });
  }
  return out;
}

export interface Dot {
  x: number;
  y: number;
  r: number;
  dur: number;
  delay: number;
}

export function dots(seed: number, n: number, x0: number, x1: number, y0: number, y1: number, rMin: number, rMax: number): Dot[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({
    x: Math.round(between(r, x0, x1)),
    y: Math.round(between(r, y0, y1)),
    r: Math.round(between(r, rMin, rMax) * 10) / 10,
    dur: Math.round(between(r, 3, 7) * 10) / 10,
    delay: Math.round(between(r, 0, 6) * 10) / 10,
  }));
}

/**
 * Soft fog wisps: long, thin, tapered shapes (thick in the middle, fading to
 * points) instead of hairlines, so they read as mist rather than scanlines.
 */
export function fogWisps(seed: number, y0: number, y1: number, count: number, x0 = -80, x1 = 1520): string {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const len = between(r, 180, 460);
    const x = between(r, x0, x1 - len);
    const y = between(r, y0, y1);
    d += taper(x, y, x + len, y + between(r, -4, 4), between(r, 1.6, 3.6), between(r, -3, 3));
  }
  return d;
}

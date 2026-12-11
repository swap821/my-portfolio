/* The GAGOS being, generated in code: a brain made of points, a segmented
   spine whose vertebrae seat the eight GAGOS stages, and nerves that fan out
   below like a siphonophore. One seeded generator feeds both the light SVG
   drawing (phones) and the 3D point field (desktop), so they always match.
   Colours follow GAGOS's own cortex palette. No model file is downloaded. */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

// GAGOS cortex palette (frontal red-orange, parietal cyan, temporal green and
// lime, occipital violet and magenta, cerebellum deep violet).
const C = {
  frontal: hex('#ff3b28'),
  frontalEdge: hex('#ff7a26'),
  parietal: hex('#19d4f0'),
  temporal: hex('#36f07a'),
  lime: hex('#a8e62b'),
  occipital: hex('#9b3bff'),
  magenta: hex('#e62bd4'),
  cerebellum: hex('#6a35ff'),
  spine: hex('#c9bcff'),
  nerveMid: hex('#c6f04a'),
  nerveEnd: hex('#7bf5fb'),
};

const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const wobble = (x, y, z) => Math.sin(x * 5.1 + Math.sin(y * 4.3)) * Math.cos(z * 4.7 + y * 2.1);

export const BRAIN_CENTER = [0, 1.15, 0];

function brainColour(x, y, z) {
  const n = wobble(x, y, z) * 0.18;
  const zn = z / 0.95 + n;
  const yn = y / 0.6 + n;
  const wF = sstep(0.05, 0.55, zn);
  const wP = sstep(0.2, 0.75, yn) * (1 - wF * 0.4);
  const wO = sstep(0.1, 0.6, -zn);
  const wT = 0.45 * (1 - sstep(0.1, 0.6, Math.abs(zn))) + 0.15;
  const sum = wF + wP + wO + wT;
  let c = [0, 0, 0];
  const add = (col, w) => {
    c = [c[0] + col[0] * w, c[1] + col[1] * w, c[2] + col[2] * w];
  };
  add(mix(C.frontal, C.frontalEdge, sstep(0.3, 0.8, yn)), wF);
  add(C.parietal, wP);
  add(mix(C.occipital, C.magenta, sstep(-0.2, 0.4, yn)), wO);
  add(mix(C.temporal, C.lime, sstep(0.1, -0.5, yn)), wT);
  return [c[0] / sum, c[1] / sum, c[2] / sum];
}

/* Points on a brain-shaped surface: two hemispheres with a fissure, folded
   gyri, a flatter base and a striped cerebellum at the back. */
function makeBrain(count, rand) {
  const pos = [];
  const col = [];
  const [cx, cy, cz] = BRAIN_CENTER;
  for (let i = 0; i < count; i += 1) {
    const cere = rand() < 0.14;
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    let dx = s * Math.cos(th);
    let dy = u;
    let dz = s * Math.sin(th);
    let x;
    let y;
    let z;
    let c;
    if (cere) {
      const stripe = 1 + 0.06 * Math.sin(dy * 38);
      x = dx * 0.5 * stripe;
      y = dy * 0.2 - 0.42;
      z = dz * 0.32 * stripe - 0.6;
      if (z > -0.45) z = -0.45 - rand() * 0.05;
      c = mix(C.cerebellum, C.occipital, rand() * 0.5);
    } else {
      const fold = 1 + 0.1 * Math.sin(9 * th + 3 * Math.sin(5 * dy)) * Math.cos(8 * dy + 2 * dz) + 0.025 * wobble(dx * 3, dy * 3, dz * 3);
      x = dx * 0.74 * fold;
      y = dy * 0.6 * fold;
      z = dz * 0.95 * fold;
      if (y < 0) y *= 0.62;
      if (y < 0.05 && Math.abs(z) < 0.55) x *= 1.07; // temporal bulge
      const side = x >= 0 ? 1 : -1;
      if (y > -0.1) x += side * 0.045 * sstep(-0.1, 0.4, y); // fissure between hemispheres
      c = brainColour(x, y, z);
    }
    const inward = 1 - rand() * 0.05;
    pos.push(cx + x * inward, cy + y * inward, cz + z * inward);
    const glow = 0.82 + rand() * 0.3;
    col.push(c[0] * glow, c[1] * glow, c[2] * glow);
  }
  return { pos, col };
}

/* The spine: a gentle S from the brainstem down. */
export function spineAt(t) {
  const y = 0.85 - t * 2.75;
  const z = -0.2 + Math.sin(t * Math.PI * 1.1) * 0.12;
  return [0, y, z];
}

// Seat 1 is the brainstem, seats 2 to 8 are vertebrae further down.
export const SEAT_T = [0.1, 0.21, 0.32, 0.43, 0.54, 0.65, 0.76, 0.87];

function makeSpine(count, rand) {
  const pos = [];
  const col = [];
  for (let i = 0; i < count; i += 1) {
    const t = rand();
    const [x, y, z] = spineAt(t);
    const seg = 0.5 + 0.5 * Math.cos(t * 22 * Math.PI * 2); // vertebra segments
    const r = (0.07 + 0.05 * seg) * (1 - t * 0.35);
    const a = rand() * Math.PI * 2;
    pos.push(x + Math.cos(a) * r, y + (rand() - 0.5) * 0.02, z + Math.sin(a) * r);
    const c = mix(C.spine, C.nerveEnd, t * 0.6);
    col.push(c[0], c[1], c[2]);
  }
  return { pos, col };
}

/* Nerves: quadratic curves that leave the lower spine and fan outwards. */
export const NERVES = (() => {
  // Twelve nerves leave the lower spine and fan out all the way round,
  // like the tentacles of a siphonophore, so the fan reads from any angle.
  const list = [];
  const count = 12;
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + 0.26;
    const t0 = 0.5 + (i % 6) * 0.075;
    const start = spineAt(t0);
    const spread = 1.0 + (i % 3) * 0.28;
    const end = [Math.cos(ang) * spread, -2.0 - (i % 4) * 0.14, start[2] + Math.sin(ang) * spread * 0.75];
    const ctrl = [Math.cos(ang) * spread * 0.3, start[1] - 0.3, start[2] + Math.sin(ang) * spread * 0.22];
    list.push({ start, ctrl, end });
  }
  return list;
})();

export function nerveAt(n, t) {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return [0, 1, 2].map((k) => a * n.start[k] + b * n.ctrl[k] + c * n.end[k]);
}

function makeNerves(perNerve, rand) {
  const pos = [];
  const col = [];
  NERVES.forEach((n) => {
    for (let i = 0; i < perNerve; i += 1) {
      const t = rand();
      const [x, y, z] = nerveAt(n, t);
      const r = 0.035 * (1 - t * 0.5);
      const a = rand() * Math.PI * 2;
      pos.push(x + Math.cos(a) * r, y + Math.sin(a) * r, z + (rand() - 0.5) * r);
      const c = t < 0.5 ? mix(C.spine, C.nerveMid, t * 2) : mix(C.nerveMid, C.nerveEnd, (t - 0.5) * 2);
      col.push(c[0], c[1], c[2]);
    }
  });
  return { pos, col };
}

function makeStars(count, rand) {
  const pos = [];
  for (let i = 0; i < count; i += 1) {
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = 7 + rand() * 6;
    pos.push(s * Math.cos(th) * r, u * r * 0.7, s * Math.sin(th) * r - 3);
  }
  return pos;
}

export function makeOrganism({ brain = 5200, spine = 1100, perNerve = 140, stars = 500 } = {}) {
  const rand = rng(821);
  return {
    brain: makeBrain(brain, rand),
    spine: makeSpine(spine, rand),
    nerves: makeNerves(perNerve, rand),
    stars: makeStars(stars, rand),
  };
}

export const seatPoint = (i) => spineAt(SEAT_T[i]);

export const toHex = (c) =>
  `#${c
    .map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0'))
    .join('')}`;

/* Branches: when a seat opens a surface, a nerve grows out of its vertebra
   and hangs with a slight downward sag, like a root, to where the surface
   materialises. Endpoints fan out so surfaces never stack on each other. */
const BRANCH_END = {
  1: [1.2, 0.72, 0.4],
  2: [1.45, 0.06, 0.5],
  4: [1.35, -0.66, 0.45],
  5: [1.15, -1.34, 0.4],
};
export const branchEnd = (seat) => BRANCH_END[seat] || [1.5, spineAt(SEAT_T[seat])[1], 0.4];
export function branchPoint(seat, t) {
  const a = seatPoint(seat);
  const b = branchEnd(seat);
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.34, (a[2] + b[2]) / 2];
  const u = 1 - t;
  return [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]);
}

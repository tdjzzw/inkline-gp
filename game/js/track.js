// Track geometry: closed Catmull-Rom centreline, sampled once.
// Provides nearest-point lookup (progress, lateral offset, curvature)
// that physics, AI, lap counting and rendering all share.
import { TRACKS } from './data.js';

const SAMPLES = 720;

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildTrack(index) {
  const def = TRACKS[index];
  const pts = def.points, n = pts.length;
  const line = [];
  for (let i = 0; i < SAMPLES; i++) {
    const f = (i / SAMPLES) * n, seg = Math.floor(f) % n, t = f - Math.floor(f);
    line.push(catmull(pts[(seg - 1 + n) % n], pts[seg], pts[(seg + 1) % n], pts[(seg + 2) % n], t));
  }
  // Tangents, normals, curvature, cumulative length.
  const seg = [], length = [0];
  for (let i = 0; i < SAMPLES; i++) {
    const a = line[i], b = line[(i + 1) % SAMPLES];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    seg.push({ x: a[0], y: a[1], tx: dx / d, ty: dy / d, nx: -dy / d, ny: dx / d, len: d });
    length.push(length[i] + d);
  }
  const total = length[SAMPLES];
  for (let i = 0; i < SAMPLES; i++) {
    const prev = seg[(i - 6 + SAMPLES) % SAMPLES], next = seg[(i + 6) % SAMPLES];
    const cross = prev.tx * next.ty - prev.ty * next.tx;
    const dot = prev.tx * next.tx + prev.ty * next.ty;
    seg[i].curve = Math.atan2(cross, dot); // signed bend ahead, radians
  }
  return { def, seg, total, samples: SAMPLES, half: def.width / 2 };
}

// Point at fraction f of a lap, offset laterally by `lat` px.
export function pointAt(track, f, lat = 0) {
  const i = ((Math.floor(f * track.samples) % track.samples) + track.samples) % track.samples;
  const s = track.seg[i];
  return { x: s.x + s.nx * lat, y: s.y + s.ny * lat, tx: s.tx, ty: s.ty, nx: s.nx, ny: s.ny, curve: s.curve, i };
}

// Nearest centreline sample to (x,y), searching around a hint index so
// per-frame lookups stay cheap and progress never jumps across the map.
export function nearest(track, x, y, hint = 0) {
  let best = hint, bestD = Infinity;
  for (let k = -40; k <= 40; k++) {
    const i = ((hint + k) % track.samples + track.samples) % track.samples;
    const s = track.seg[i], dx = x - s.x, dy = y - s.y, d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = i; }
  }
  const s = track.seg[best];
  const lat = (x - s.x) * s.nx + (y - s.y) * s.ny;
  return { i: best, frac: best / track.samples, lat, dist: Math.sqrt(bestD), curve: s.curve };
}

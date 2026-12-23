// The ink system — the game's core mechanism.
// Drifting paints a wet grip line in your colour. Any kart riding a wet
// line (yours or a rival's) gains grip and top speed, so a line you
// paint is a public road: rivals can steal it, and an eraser wipes
// every rival line off the page. Ink dries after RULES.inkLifeSec.
import { RULES } from './data.js';

const CELL = 26;

export function makeInk() {
  return { cells: new Map(), strokes: [] }; // strokes: {owner,color,pts:[[x,y,t]..]}
}

const key = (x, y) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;

export function paint(ink, kart, now) {
  const k = key(kart.x, kart.y);
  ink.cells.set(k, { owner: kart.id, until: now + RULES.inkLifeSec });
  let stroke = kart.stroke;
  if (!stroke || now - stroke.last > 0.35) {
    stroke = { owner: kart.id, color: kart.color, pts: [], last: now };
    ink.strokes.push(stroke);
    kart.stroke = stroke;
  }
  const lastPt = stroke.pts[stroke.pts.length - 1];
  if (!lastPt || Math.hypot(kart.x - lastPt[0], kart.y - lastPt[1]) > 9) {
    stroke.pts.push([kart.x, kart.y, now]);
  }
  stroke.last = now;
  kart.stats.inkLaid += 1;
}

// Owner id of the wet ink under (x,y), or -1 when dry.
export function inkAt(ink, x, y, now) {
  const c = ink.cells.get(key(x, y));
  return c && c.until > now ? c.owner : -1;
}

export function eraseRivals(ink, ownerId) {
  let wiped = 0;
  for (const [k, c] of ink.cells) if (c.owner !== ownerId) { ink.cells.delete(k); wiped++; }
  ink.strokes = ink.strokes.filter(s => s.owner === ownerId);
  return wiped;
}

export function pruneInk(ink, now) {
  for (const [k, c] of ink.cells) if (c.until <= now) ink.cells.delete(k);
  ink.strokes = ink.strokes.filter(s => s.pts.some(p => now - p[2] < RULES.inkLifeSec));
}

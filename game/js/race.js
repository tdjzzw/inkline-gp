// Race simulation: kart physics, AI drivers, items, laps, rankings.
// Pure logic, no DOM — the browser shell and the screenshot tool both
// drive this same code, so screenshots are real renders of the game.
import { RULES, ROSTER, CUPS } from './data.js';
import { buildTrack, pointAt, nearest } from './track.js';
import { makeInk, paint, inkAt, eraseRivals, pruneInk } from './ink.js';

const ITEM_SPOTS = [0.08, 0.30, 0.52, 0.74, 0.92]; // lap fractions, 2 boxes each
const ITEM_KINDS = ['tank', 'eraser', 'turbo'];

export function makeRace(cupIndex = 0, seed = 7) {
  const cup = CUPS[cupIndex];
  const track = buildTrack(cup.track);
  let rngState = seed >>> 0;
  const rng = () => (rngState = (rngState * 1664525 + 1013904223) >>> 0) / 4294967296;

  const karts = ROSTER.map((r, id) => {
    const row = Math.floor(id / 2), col = id % 2;
    const f = 0.985 - row * 0.012;
    const p = pointAt(track, f, col === 0 ? -26 : 26);
    return {
      id, name: r.name, color: r.color, dark: r.dark, player: !!r.player,
      x: p.x, y: p.y, a: Math.atan2(p.ty, p.tx), vx: 0, vy: 0,
      hint: p.i, frac: f, lat: col === 0 ? -26 : 26, lap: 1, progress: f - 1,
      ink: RULES.inkMax, item: null, boost: 0, drifting: false, onInk: -1,
      finished: false, finishTime: 0, lapStart: 0, skill: r.player ? 1 : cup.aiSkill * (0.97 + rng() * 0.06),
      lane: (rng() - 0.5) * 44, aggression: rng(), stroke: null,
      stats: { drifts: 0, inkLaid: 0, stolenSec: 0, ownSec: 0, items: 0, erased: 0, topSpeed: 0, bestLap: 0, offSec: 0 },
    };
  });

  const items = [];
  for (const f of ITEM_SPOTS) for (const lat of [-30, 30]) {
    const p = pointAt(track, f, lat);
    items.push({ x: p.x, y: p.y, kind: ITEM_KINDS[Math.floor(rng() * 3)], until: 0 });
  }

  return {
    cup, cupIndex, track, karts, items, ink: makeInk(), rng,
    time: 0, countdown: 3.2, over: false, events: [],
  };
}

export function aiInput(race, k) {
  const look = 0.018 + Math.hypot(k.vx, k.vy) / 15000;
  // Steal lines: if wet ink is near the racing lane, aim for it.
  let lane = k.lane + Math.sin(race.time * 0.35 + k.id * 2.1) * 12;
  const ahead = pointAt(race.track, k.frac + look, lane);
  const owner = inkAt(race.ink, ahead.x, ahead.y, race.time);
  if (owner >= 0 && owner !== k.id) lane = lane * 0.2 + (k.lat > lane ? -14 : 14);
  const target = pointAt(race.track, k.frac + look, lane);
  const want = Math.atan2(target.y - k.y, target.x - k.x);
  let diff = want - k.a;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  const bend = Math.abs(target.curve);
  return {
    steer: Math.max(-1, Math.min(1, diff * 2.4)),
    throttle: bend > 0.55 && Math.hypot(k.vx, k.vy) > 150 ? 0.25 : 1,
    brake: bend > 0.85 && Math.hypot(k.vx, k.vy) > 185,
    drift: bend > 0.20 && k.ink > 18 && Math.abs(diff) > 0.12,
    useItem: k.item && (k.item === 'turbo' ? bend < 0.35 : k.item === 'tank' ? k.ink < 72 : race.ink.strokes.length > 6),
  };
}

function useItem(race, k) {
  if (!k.item) return;
  k.stats.items++;
  if (k.item === 'tank') k.ink = Math.min(RULES.inkMax, k.ink + 60);
  if (k.item === 'turbo') k.boost = 2.0;
  if (k.item === 'eraser') {
    k.stats.erased += eraseRivals(race.ink, k.id);
    race.events.push({ t: race.time, text: `${k.name} ERASED EVERY RIVAL LINE` });
  }
  k.item = null;
}

export function stepRace(race, dt, playerInput) {
  if (race.countdown > 0) { race.countdown -= dt; return; }
  race.time += dt;
  const { track } = race;

  for (const k of race.karts) {
    if (k.finished) { k.vx *= 0.98; k.vy *= 0.98; k.x += k.vx * dt; k.y += k.vy * dt; continue; }
    const input = k.player ? playerInput : aiInput(race, k);
    if (input.useItem) useItem(race, k);

    const speed = Math.hypot(k.vx, k.vy);
    const near = nearest(track, k.x, k.y, k.hint);
    k.hint = near.i;
    const prevFrac = k.frac;
    k.frac = near.frac; k.lat = near.lat;
    if (prevFrac > 0.9 && k.frac < 0.1) { // crossed the line
      const lapTime = race.time - k.lapStart;
      if (k.lap >= 1 && lapTime > 5 && (!k.stats.bestLap || lapTime < k.stats.bestLap)) k.stats.bestLap = lapTime;
      k.lapStart = race.time;
      k.lap++;
      if (k.lap > RULES.laps) { k.finished = true; k.finishTime = race.time; }
    } else if (prevFrac < 0.1 && k.frac > 0.9) k.lap = Math.max(1, k.lap - 1);
    k.progress = (k.lap - 1) + k.frac;

    k.onInk = inkAt(race.ink, k.x, k.y, race.time);
    if (k.onInk === k.id) k.stats.ownSec += dt;
    else if (k.onInk >= 0) k.stats.stolenSec += dt;
    const offTrack = Math.abs(near.lat) > track.half;
    if (offTrack) k.stats.offSec += dt;

    const wantDrift = input.drift && speed > 90 && k.ink > 0 && Math.abs(input.steer) > 0.15;
    if (wantDrift && !k.drifting) k.stats.drifts++;
    k.drifting = wantDrift;
    if (k.drifting) {
      k.ink = Math.max(0, k.ink - RULES.inkDrainPerSec * dt);
      paint(race.ink, k, race.time);
    } else {
      k.ink = Math.min(RULES.inkMax, k.ink + RULES.inkRegenPerSec * dt);
    }

    const grip = (k.onInk >= 0 ? 1.35 : 1) * (k.drifting ? 0.45 : 1);
    k.a += input.steer * (k.drifting ? 2.9 : 2.15) * grip * dt * Math.min(1, speed / 80 + 0.25);

    const fx = Math.cos(k.a), fy = Math.sin(k.a);
    const fwd = k.vx * fx + k.vy * fy;
    const latV = -k.vx * fy + k.vy * fx;
    let top = 188 * k.skill * (k.onInk >= 0 ? RULES.gripBoost : 1) * (offTrack ? 0.52 : 1);
    if (k.boost > 0) { top *= 1.45; k.boost -= dt; }
    let accel = 0;
    if (input.throttle > 0 && fwd < top) accel = 168 * input.throttle * (k.onInk >= 0 ? 1.18 : 1);
    if (input.brake) accel = fwd > 20 ? -225 : -85;
    const drag = offTrack ? 0.9 : 0.28;
    const newFwd = fwd + (accel - fwd * drag * (fwd > top ? 2.2 : 1)) * dt;
    const newLat = latV * Math.exp(-(k.drifting ? 2.2 : 7.5) * grip * dt);
    k.vx = fx * newFwd - fy * newLat;
    k.vy = fy * newFwd + fx * newLat;
    k.x += k.vx * dt; k.y += k.vy * dt;
    k.x = Math.max(24, Math.min(1256, k.x)); k.y = Math.max(24, Math.min(696, k.y));
    k.stats.topSpeed = Math.max(k.stats.topSpeed, Math.hypot(k.vx, k.vy));
  }

  // Kart-to-kart bumps: readable, physical, no spin-outs.
  for (let i = 0; i < race.karts.length; i++) for (let j = i + 1; j < race.karts.length; j++) {
    const a = race.karts[i], b = race.karts[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0.01 && d < 30) {
      const push = (30 - d) / 2, ux = dx / d, uy = dy / d;
      a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
      const rel = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
      if (rel < 0) { a.vx += ux * rel * 0.6; a.vy += uy * rel * 0.6; b.vx -= ux * rel * 0.6; b.vy -= uy * rel * 0.6; }
    }
  }

  for (const item of race.items) {
    if (item.until > race.time) continue;
    for (const k of race.karts) {
      if (!k.item && !k.finished && Math.hypot(k.x - item.x, k.y - item.y) < 34) {
        k.item = item.kind;
        item.until = race.time + RULES.itemRespawnSec;
        item.kind = ITEM_KINDS[Math.floor(race.rng() * 3)];
        break;
      }
    }
  }

  pruneInk(race.ink, race.time);
  race.events = race.events.filter(e => race.time - e.t < 3.5);
  const player = race.karts[0];
  if (player.finished || race.karts.filter(k => k.finished).length >= 4) race.over = true;
}

export function standings(race) {
  return [...race.karts].sort((a, b) =>
    (b.finished - a.finished) ||
    (a.finished && b.finished ? a.finishTime - b.finishTime : b.progress - a.progress));
}

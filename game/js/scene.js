// Poster-style top-down rendering: dark asphalt, neon wet ink as the
// hero, enlarged karts with volume shading, generous negative space.
// The simulation is untouched; this only draws the same world.
import { RULES, ITEMS } from './data.js';
import { pointAt } from './track.js';
import { KART_SPRITES, ASPHALT } from './assets.js';

const W = 1280, H = 720;
const f1 = n => Math.round(n * 10) / 10;

function trackPath(track) {
  return track.seg.filter((_, i) => i % 3 === 0)
    .map((s, i) => `${i ? 'L' : 'M'}${f1(s.x)},${f1(s.y)}`).join(' ') + ' Z';
}

function drawTrack(race) {
  const { track } = race, d = trackPath(track), w = track.def.width;
  let out = `<path d="${d}" fill="none" stroke="#05070d" stroke-width="${w + 30}" stroke-linejoin="round" opacity="0.65"/>`;
  out += `<path d="${d}" fill="none" stroke="#171b26" stroke-width="${w + 10}" stroke-linejoin="round"/>`;
  out += `<path d="${d}" fill="none" stroke="#11141d" stroke-width="${w}" stroke-linejoin="round"/>`;
  out += `<path d="${d}" fill="none" stroke="#161a25" stroke-width="${w - 34}" stroke-linejoin="round"/>`;
  for (const side of [-1, 1]) {
    const edge = track.seg.filter((_, i) => i % 3 === 0)
      .map((s, i) => `${i ? 'L' : 'M'}${f1(s.x + s.nx * side * (track.half - 3))},${f1(s.y + s.ny * side * (track.half - 3))}`).join(' ') + ' Z';
    out += `<path d="${edge}" fill="none" stroke="#e8ecf4" stroke-width="3" opacity="0.75"/>`;
    out += `<path d="${edge}" fill="none" stroke="#ff4655" stroke-width="7" stroke-dasharray="30 30" opacity="0.8"/>`;
  }
  out += `<path d="${d}" fill="none" stroke="#8fa3c8" stroke-width="2.5" stroke-dasharray="16 24" opacity="0.4"/>`;
  const s0 = pointAt(track, 0, 0);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) {
    const lat = -track.half + 8 + c * ((track.def.width - 16) / 8);
    const p = pointAt(track, r * 0.004, lat);
    out += `<rect x="-7" y="-7" width="14" height="14" fill="${(r + c) % 2 ? '#0c0e14' : '#f2f4f8'}" transform="translate(${f1(p.x)},${f1(p.y)}) rotate(${f1(Math.atan2(s0.ty, s0.tx) * 180 / Math.PI)})"/>`;
  }
  return out;
}

function drawInk(race) {
  // Wet ink trails: each segment fades and narrows with age, so the
  // line reads as flowing from the kart's tail — fresh ink bright,
  // old ink a faint sheen. Translucent throughout; karts stay hero.
  let out = '';
  for (const stroke of race.ink.strokes) {
    const pts = stroke.pts.filter(p => race.time - p[2] < RULES.inkLifeSec);
    for (let i = 1; i < pts.length; i++) {
      const age = race.time - pts[i][2];
      const fresh = Math.max(0, 1 - age / RULES.inkLifeSec);
      const fade = fresh * fresh;
      if (fade < 0.015) continue;
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      const line = (w, color, opacity, dy = 0) =>
        `<line x1="${f1(x1)}" y1="${f1(y1 + dy)}" x2="${f1(x2)}" y2="${f1(y2 + dy)}" stroke="${color}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${f1(opacity)}"/>`;
      out += line(4 + 15 * fade, stroke.color, 0.10 * fade, 7);   // wet reflection
      out += line(3 + 11 * fade, stroke.color, 0.16 * fade);      // glow
      out += line(1.5 + 5.5 * fade, stroke.color, 0.55 * fade);   // coloured core
      out += line(0.8 + 1.8 * fade, '#ffffff', 0.65 * fade);      // wet highlight
    }
  }
  return out;
}

function drawKart(k) {
  const deg = k.a * 180 / Math.PI;
  return `<ellipse cx="${f1(k.x + 4)}" cy="${f1(k.y + 9)}" rx="34" ry="20" fill="#000" opacity="0.55"/>
  <g transform="translate(${f1(k.x)},${f1(k.y)}) rotate(${f1(deg)})">
    ${k.boost > 0 ? '<path d="M-34,-8 L-72,0 L-34,8 Z" fill="#ffb03f" opacity="0.95"/><path d="M-34,-4 L-56,0 L-34,4 Z" fill="#fff3c4"/>' : ''}
    ${k.drifting ? '<circle cx="-30" cy="-20" r="8" fill="#fff" opacity="0.35"/><circle cx="-30" cy="20" r="8" fill="#fff" opacity="0.35"/>' : ''}
    <image href="${KART_SPRITES[k.id]}" x="-46" y="-46" width="92" height="92"/>
  </g>
  ${k.player ? `<path d="M${f1(k.x - 11)},${f1(k.y - 56)} L${f1(k.x + 11)},${f1(k.y - 56)} L${f1(k.x)},${f1(k.y - 40)} Z" fill="#ffd23f"/>` : ''}`;
}

function drawItems(race) {
  let out = '';
  for (const item of race.items) {
    if (item.until > race.time) continue;
    const def = ITEMS[item.kind];
    const bob = Math.sin(race.time * 4 + item.x) * 3;
    out += `<g transform="translate(${f1(item.x)},${f1(item.y + bob)})">
      <circle r="24" fill="${def.color}" opacity="0.18"/>
      <rect x="-15" y="-15" width="30" height="30" rx="8" fill="${def.color}"/>
      <text y="5" text-anchor="middle" font-family="Arial" font-size="12" font-weight="900" fill="#111">${def.glyph}</text>
    </g>`;
  }
  return out;
}

export function drawScene(race) {
  const p = race.karts[0], zoom = 1.52;
  const cx = Math.max(W / zoom / 2, Math.min(W - W / zoom / 2, p.x + p.vx * 0.3));
  const cy = Math.max(H / zoom / 2, Math.min(H - H / zoom / 2, p.y + p.vy * 0.3));
  let out = `<defs><radialGradient id="vig" cx="0.5" cy="0.46" r="0.9">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.62"/>
    </radialGradient>
    <filter id="asphalt"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.62  0 0 0 0 0.8  0 0 0 0.5 0"/></filter>
    <filter id="wet" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <radialGradient id="sheen" cx="0.35" cy="0.3" r="0.9">
      <stop offset="0" stop-color="#fff" stop-opacity="0.5"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>`;
  out += `<rect width="${W}" height="${H}" fill="#05070c"/>`;
  out += `<g transform="translate(${f1(W / 2 - cx * zoom)},${f1(H / 2 - cy * zoom)}) scale(${zoom})">`;
  out += `<defs><pattern id="asphaltTile" width="512" height="512" patternUnits="userSpaceOnUse"><image href="${ASPHALT}" width="512" height="512"/></pattern></defs>`;
  out += `<rect x="-500" y="-500" width="${W + 1000}" height="${H + 1000}" fill="url(#asphaltTile)"/>`;
  out += `<rect x="-500" y="-500" width="${W + 1000}" height="${H + 1000}" fill="#04060a" opacity="0.45"/>`;
  // Faint blueprint grid on the ground.
  out += drawTrack(race);
  out += `<rect x="-500" y="-500" width="${W + 1000}" height="${H + 1000}" filter="url(#asphalt)" opacity="0.16"/>`;
  for (let i = 0; i < race.track.samples; i += 46) {
    const seg = race.track.seg[i];
    out += `<ellipse cx="${f1(seg.x)}" cy="${f1(seg.y)}" rx="52" ry="13" fill="#9db8e8" opacity="0.07" transform="rotate(${f1(Math.atan2(seg.ty, seg.tx) * 180 / Math.PI)} ${f1(seg.x)} ${f1(seg.y)})"/>`;
  }
  out += drawInk(race);
  out += drawItems(race);
  for (const k of [...race.karts].sort((a, b) => a.y - b.y)) out += drawKart(k);
  out += '</g>';
  out += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  return out;
}

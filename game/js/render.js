// SVG rendering for every screen. The browser injects this markup each
// frame; the screenshot tool renders the identical markup to PNG, so
// the submitted screenshots are real renders of the game's own code.
import { RULES, CUPS, ITEMS } from './data.js';
import { standings } from './race.js';
import { drawScene } from './scene.js';

const W = 1280, H = 720;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f1 = n => Math.round(n * 10) / 10;

function hud(race, cover = false) {
  const player = race.karts[0];
  const order = standings(race);
  const pos = order.indexOf(player) + 1;
  const speed = Math.round(Math.hypot(player.vx, player.vy) * 0.42);
  let out = `<g font-family="Arial" font-weight="900">
    <rect x="18" y="16" width="196" height="86" rx="14" fill="#0d1017" opacity="0.82"/>
    <text x="36" y="72" font-size="52" fill="#ffd23f">${pos}<tspan font-size="24" fill="#fff">/${RULES.karts}</tspan></text>
    <text x="128" y="46" font-size="19" fill="#fff">LAP ${Math.min(player.lap, RULES.laps)}/${RULES.laps}</text>
    <text x="128" y="74" font-size="19" fill="#9fd8ff">${speed} km/h</text>
    <rect x="18" y="112" width="196" height="54" rx="12" fill="#0d1017" opacity="0.82"/>
    <text x="32" y="134" font-size="15" fill="#ffd23f">INK</text>
    <rect x="72" y="120" width="126" height="14" rx="7" fill="#2a2f3a"/>
    <rect x="72" y="120" width="${f1(126 * player.ink / RULES.inkMax)}" height="14" rx="7" fill="${player.ink > 25 ? '#ffd23f' : '#ff5a5a'}"/>
    <text x="32" y="158" font-size="14" fill="#fff">${player.item ? 'ITEM: ' + ITEMS[player.item].label + ' [E]' : player.onInk >= 0 ? (player.onInk === 0 ? 'ON YOUR LINE +GRIP' : 'STOLEN LINE +GRIP') : 'DRIFT [SHIFT] PAINTS GRIP'}</text>
  </g>`;
  if (!cover) {
    out += `<g font-family="Arial" font-weight="700"><rect x="1072" y="16" width="190" height="${26 + order.length * 24}" rx="12" fill="#0d1017" opacity="0.78"/>`;
    order.forEach((k, i) => {
      out += `<circle cx="1094" cy="${44 + i * 24}" r="7" fill="${k.color}"/><text x="1110" y="${50 + i * 24}" font-size="16" fill="${k.player ? '#ffd23f' : '#fff'}">${i + 1}. ${k.name}${k.finished ? ' ✓' : ''}</text>`;
    });
    out += '</g>';
  }
  for (const e of race.events) {
    out += `<text x="640" y="86" text-anchor="middle" font-family="Arial" font-size="30" font-weight="900" fill="#fff" stroke="#111" stroke-width="2.5">${esc(e.text)}</text>`;
  }
  if (race.countdown > 0) {
    const n = Math.ceil(race.countdown);
    out += `<text x="640" y="400" text-anchor="middle" font-family="Arial" font-size="150" font-weight="900" fill="#ffd23f" stroke="#111" stroke-width="3">${n > 3 ? 'READY' : n}</text>`;
  }
  return out;
}

export function renderRace(race, opts = {}) {
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  out += drawScene(race);
  if (opts.cover) {
    out += `<text x="44" y="78" font-family="Arial" font-size="64" font-weight="900" fill="#fff" letter-spacing="1">DRIFT PAINTS</text>`;
    out += `<text x="44" y="142" font-family="Arial" font-size="64" font-weight="900" fill="#ffd23f" letter-spacing="1">THE GRIP</text>`;
    out += `<rect x="48" y="162" width="300" height="6" fill="#ff4655"/>`;
    out += `<text x="48" y="198" font-family="Arial" font-size="24" font-weight="700" fill="#c9d4ea">rivals steal your line — erase theirs</text>`;
  }
  out += opts.cover ? `<g transform="translate(0,528)">${hud(race, true)}</g>` : hud(race, false);
  out += '</svg>';
  return out;
}

export function renderTitle(race, unlocked = 1) {
  const { track } = race;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  out += drawScene(race);
  out += `<rect width="${W}" height="238" fill="#0d1017" opacity="0.55"/>`;
  out += `<text x="640" y="104" text-anchor="middle" font-family="Arial" font-size="92" font-weight="900" fill="#ffd23f" stroke="#111" stroke-width="3">INKLINE GP</text>`;
  out += `<text x="640" y="152" text-anchor="middle" font-family="Arial" font-size="30" font-weight="700" fill="#fff">drift paints the grip — rivals steal your line</text>`;
  out += `<text x="640" y="196" text-anchor="middle" font-family="Arial" font-size="24" font-weight="700" fill="#9fd8ff">${RULES.karts} karts · ${RULES.laps} laps · 3 tracks · ink stays wet ${RULES.inkLifeSec}s · 5 cups</text>`;
  CUPS.forEach((cup, i) => {
    const x = 150 + i * 205, open = i < unlocked;
    out += `<g font-family="Arial" font-weight="800">
      <rect x="${x}" y="560" width="185" height="104" rx="16" fill="${open ? '#ffd23f' : '#232833'}" stroke="#111" stroke-width="3"/>
      <text x="${x + 92}" y="598" text-anchor="middle" font-size="19" fill="${open ? '#111' : '#8b93a5'}">${i + 1}. ${cup.name}</text>
      <text x="${x + 92}" y="626" text-anchor="middle" font-size="15" fill="${open ? '#333' : '#6b7285'}">${open ? cup.note : 'win the cup before'}</text>
      <text x="${x + 92}" y="650" text-anchor="middle" font-size="15" fill="${open ? '#333' : '#6b7285'}">${open ? 'press ' + (i + 1) : 'LOCKED'}</text></g>`;
  });
  out += `<rect x="322" y="512" width="636" height="40" rx="12" fill="#0d1017" opacity="0.78"/>`;
  out += `<text x="640" y="540" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#fff">WASD / arrows drive · SHIFT drift-paint · E use item · R restart</text>`;
  out += '</svg>';
  return out;
}

const fmtTime = s => s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor((s % 1) * 10)}` : '—';

export function renderResult(race) {
  const player = race.karts[0], order = standings(race);
  const pos = order.indexOf(player) + 1, won = pos === 1;
  const st = player.stats;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  out += drawScene(race);
  out += `<rect width="${W}" height="${H}" fill="#0d1017" opacity="0.58"/>`;
  out += `<text x="640" y="118" text-anchor="middle" font-family="Arial" font-size="76" font-weight="900" fill="${won ? '#ffd23f' : '#ff8a8a'}" stroke="#111" stroke-width="3">${won ? 'YOU WIN THE ' + race.cup.name : `P${pos} — ${order[0].name} TAKES IT`}</text>`;
  const cards = [
    ['BEST LAP', fmtTime(st.bestLap)],
    ['DRIFTS PAINTED', String(st.drifts)],
    ['LINE STOLEN', st.stolenSec.toFixed(1) + 's'],
    ['TOP SPEED', Math.round(st.topSpeed * 0.42) + ' km/h'],
    ['ITEMS USED', String(st.items)],
    ['OFF TRACK', st.offSec.toFixed(1) + 's'],
  ];
  cards.forEach(([label, value], i) => {
    const x = 110 + (i % 3) * 370, y = 170 + Math.floor(i / 3) * 150;
    out += `<g font-family="Arial" font-weight="800"><rect x="${x}" y="${y}" width="330" height="124" rx="18" fill="#141926" stroke="${won ? '#ffd23f' : '#4a5266'}" stroke-width="3"/>
      <text x="${x + 165}" y="${y + 46}" text-anchor="middle" font-size="20" fill="#9fd8ff">${label}</text>
      <text x="${x + 165}" y="${y + 98}" text-anchor="middle" font-size="46" fill="#fff">${value}</text></g>`;
  });
  const turning = st.offSec > 4 ? `Turning point: ${st.offSec.toFixed(1)}s off track. Paint earlier, lift less.`
    : st.stolenSec < 2 ? 'Turning point: you barely rode a wet line. Steal rivals\' ink through corners.'
    : st.drifts < 6 ? 'Turning point: too little ink laid. Drift every long corner, refill on tanks.'
    : 'Turning point: the last lap. Erase rival lines before the final hairpin.';
  const next = won
    ? (race.cupIndex < CUPS.length - 1 ? `Next: ${CUPS[race.cupIndex + 1].name} unlocked — press ENTER` : 'Every cup won. The page is yours — press ENTER to race again')
    : turning + '  ·  Press ENTER to retry';
  out += `<text x="640" y="560" text-anchor="middle" font-family="Arial" font-size="27" font-weight="800" fill="#fff">${esc(next)}</text>`;
  out += `<g font-family="Arial" font-weight="700">`;
  order.forEach((k, i) => {
    out += `<circle cx="${300 + i * 96}" cy="632" r="10" fill="${k.color}"/><text x="${300 + i * 96}" y="664" text-anchor="middle" font-size="16" fill="${k.player ? '#ffd23f' : '#fff'}">${i + 1} ${k.name}</text>`;
  });
  out += '</g></svg>';
  return out;
}

// Builds the four submission screenshots from real simulated states and
// verifies a full race end-to-end (win path, lose path, stats moving).
// Run: node tools/shots.mjs   (writes screenshots/*.svg; convert to PNG)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeRace, stepRace, aiInput, standings } from '../game/js/race.js';
import { renderRace, renderTitle, renderResult } from '../game/js/render.js';

mkdirSync(new URL('../screenshots/', import.meta.url), { recursive: true });
const save = (name, svg) => writeFileSync(new URL(`../screenshots/${name}`, import.meta.url), svg);
const DT = 1 / 60;

function autopilot(race, seconds, playerSkillBoost = 0) {
  race.karts[0].skill += playerSkillBoost;
  const steps = Math.floor(seconds / DT);
  for (let i = 0; i < steps && !race.over; i++) {
    stepRace(race, DT, aiInput(race, race.karts[0]));
  }
  race.karts[0].skill -= playerSkillBoost;
}

// 01 cover: densest mid-race moment we can find in the first minute —
// scan simulated frames and keep the one with the tightest kart cluster
// plus the most wet ink on the page.
{
  const race = makeRace(3, 4242);
  let best = null;
  for (let i = 0; i < 60 * 55; i++) {
    stepRace(race, DT, aiInput(race, race.karts[0]));
    if (race.time < 14 || i % 12) continue;
    const player = race.karts[0];
    const pSpeed = Math.hypot(player.vx, player.vy);
    if (pSpeed < 140) continue; // hero moment, not a pile-up
    const fx = Math.cos(player.a), fy = Math.sin(player.a);
    const near = race.karts.filter(k => {
      const d = (k.x - player.x) * fx + (k.y - player.y) * fy;
      const lat = Math.abs((k.x - player.x) * -fy + (k.y - player.y) * fx);
      return d > 10 && d < 560 && lat < 300;
    });
    const ahead = race.karts.filter(k => !k.player && k.progress > player.progress && k.progress - player.progress < 0.10);
    if (near.length < 3 || ahead.length < 2) continue;
    const inkPts = race.ink.strokes.reduce((n, s) => n + s.pts.length, 0);
    const score = inkPts * 900 + near.length * 4000 + ahead.length * 9000 + pSpeed * 10 + (player.drifting ? 6000 : 0);
    if (!best || score > best.score) best = { score, svg: renderRace(race, { cover: true }), t: race.time, inkPts };
  }
  save('01-cover.svg', best.svg);
  console.log('cover at t=' + best.t.toFixed(1) + 's inkPts=' + best.inkPts);
}

// 02 title: grid + ladder, after a few seconds of ink on the page.
{
  const race = makeRace(0, 7);
  autopilot(race, 16);
  save('02-title.svg', renderTitle(race, 2));
}

// 03 win: boosted autopilot runs the full 3 laps and must actually win.
{
  let race, won = false;
  for (let seed = 11; seed < 40 && !won; seed++) {
    race = makeRace(0, seed);
    autopilot(race, 240, 0.10);
    won = standings(race)[0].player && race.karts[0].finished;
    if (won) console.log('win seed=' + seed + ' time=' + race.time.toFixed(1) + 's bestLap=' + race.karts[0].stats.bestLap.toFixed(1));
  }
  if (!won) throw new Error('win path never produced a player win');
  save('03-win.svg', renderResult(race));
}

// 04 lose: unboosted autopilot in the hardest cup, full race, must lose.
{
  let race, lost = false;
  for (let seed = 21; seed < 50 && !lost; seed++) {
    race = makeRace(4, seed);
    autopilot(race, 240, -0.06);
    lost = race.over && !standings(race)[0].player;
    if (lost) console.log('lose seed=' + seed + ' pos=' + (standings(race).indexOf(race.karts[0]) + 1));
  }
  if (!lost) throw new Error('lose path never produced a loss');
  save('04-lose.svg', renderResult(race));
}

// Sanity: every HUD stat must actually move during a race (no dead systems).
{
  const race = makeRace(2, 99);
  autopilot(race, 75);
  const st = race.karts[0].stats;
  console.log('stats', JSON.stringify(st), 'ink', Math.round(race.karts[0].ink),
    'lap', race.karts[0].lap, 'pos', standings(race).indexOf(race.karts[0]) + 1);
  for (const key of ['drifts', 'inkLaid', 'topSpeed']) {
    if (!(st[key] > 0)) throw new Error('dead stat: ' + key);
  }
}
console.log('shots done');

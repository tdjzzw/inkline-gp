// Browser shell: keyboard input, fixed-step loop, screen flow.
// All simulation and rendering live in race.js / render.js.
import { makeRace, stepRace } from './race.js';
import { renderRace, renderTitle, renderResult } from './render.js';
import { CUPS } from './data.js';

const stage = document.getElementById('stage');
const keys = {};
let screen = 'title';
let unlocked = Math.min(CUPS.length, 1 + Number(localStorage.getItem('inkline-cups') || 0));
let race = makeRace(0, 7);
race.countdown = 0;

function startCup(i) {
  race = makeRace(i, 1000 + i * 77 + Math.floor(Math.random() * 999));
  screen = 'race';
}

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (screen === 'title') {
    const n = Number(e.key);
    if (n >= 1 && n <= unlocked) startCup(n - 1);
    if (e.code === 'Enter') startCup(Math.min(unlocked - 1, CUPS.length - 1));
  } else if (screen === 'result' && e.code === 'Enter') {
    screen = 'title'; race = makeRace(0, 7); race.countdown = 0;
  } else if (screen === 'race' && e.code === 'KeyR') startCup(race.cupIndex);
  else if (screen === 'race' && e.code === 'Escape') { screen = 'title'; race = makeRace(0, 7); race.countdown = 0; }
});
addEventListener('keyup', e => { keys[e.code] = false; });

function playerInput() {
  return {
    steer: (keys.ArrowLeft || keys.KeyA ? -1 : 0) + (keys.ArrowRight || keys.KeyD ? 1 : 0),
    throttle: keys.ArrowUp || keys.KeyW || keys.Space ? 1 : 0,
    brake: !!(keys.ArrowDown || keys.KeyS),
    drift: !!(keys.ShiftLeft || keys.ShiftRight),
    useItem: !!keys.KeyE,
  };
}

let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  const dt = 1 / 60;
  while (acc >= dt) {
    acc -= dt;
    if (screen === 'race') {
      stepRace(race, dt, playerInput());
      if (race.over) {
        screen = 'result';
        const won = race.karts[0].finished &&
          race.karts.every(k => k === race.karts[0] || !k.finished || k.finishTime >= race.karts[0].finishTime);
        if (won && race.cupIndex + 2 > unlocked) {
          unlocked = Math.min(CUPS.length, race.cupIndex + 2);
          localStorage.setItem('inkline-cups', String(unlocked - 1));
        }
      }
    }
  }
  stage.innerHTML =
    screen === 'title' ? renderTitle(race, unlocked) :
    screen === 'result' ? renderResult(race) :
    renderRace(race);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

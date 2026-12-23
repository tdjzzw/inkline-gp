# INKLINE GP — drift paints the grip

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/tdjzzw/inkline-gp/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/tdjzzw/inkline-gp/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)


A kart racer where drifting paints a wet ink line on the track. Any kart
riding a wet line gains grip and top speed, so the line you paint is a
public road: rivals steal it, and an eraser wipes every rival line off
the page. Ink dries after 12 seconds.

- 8 karts on a starting grid, 3 laps, 3 tracks, 5-cup ladder
- Items: INK TANK (refill), ERASER (wipe rival lines), TURBO
- Controls: WASD/arrows drive, SHIFT drift-paint, E use item, R restart
- Runs offline from static files: open `game/index.html` in a desktop browser
- No network requests, no external assets; rendering is generated SVG

## Layout

- `game/js/data.js` — rules, cups, tracks, roster (every title-screen number lives here)
- `game/js/track.js` — centreline spline, nearest-point/progress lookup
- `game/js/ink.js` — the painted-grip system: paint, ride, steal, erase, dry
- `game/js/race.js` — physics, AI drivers, items, laps, rankings
- `game/js/scene.js` — poster top-down scene: dark asphalt, neon wet ink, enlarged karts
- `game/js/render.js` — HUD and title/result screens over the scene
- `game/js/main.js` — browser shell: keyboard, fixed-step loop, cup flow
- `tools/shots.mjs` — simulates real races and renders the four screenshots;
  also verifies a full win path, a full lose path and that every HUD stat moves
- `main.ts` — Node 22 entry program, copies game + screenshots to `out/`

## Verify

```
node tools/shots.mjs   # win/lose/stats checks + screenshot SVGs
node main.ts           # assemble out/
```

MIT licensed. Original idea, art and names.

Cover key art (`game/assets/keyart.webp`, also the basis of `screenshots/01-cover.jpg`) is AI-generated for this entry; the other screenshots are renders of the game's own code from simulated races.

# INKLINE GP

A complete original top-down night kart racer built from scratch with static HTML, CSS, and JavaScript canvas modules.

## Run

Serve the `game` directory with any local static server, then open `game/index.html`.

Controls are WASD or arrow keys to drive, Space or Shift to drift, E to use an item, and R to restart. The title screen has three selectable circuits. URL scenes include `?shot=title`, `?shot=grid`, `?shot=race`, and `?shot=finish`, with optional `?track=0|1|2`, `?seed=N`, and `?demo=1`.

## Mechanics

Drifting lays wet neon ink for 12 seconds. Any kart on wet ink gets grip and a top-speed boost. Item boxes grant Turbo, Eraser, or Ink Bomb. Rival AI follows the circuit, paints its own lines, uses items, and receives mild rubber-banding.

## License

MIT. See [LICENSE](LICENSE).

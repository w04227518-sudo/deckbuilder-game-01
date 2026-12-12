# Emberfall Descent

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/w04227518-sudo/deckbuilder-game-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/w04227518-sudo/deckbuilder-game-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that runs offline in the browser.
Descend 11 branching floors of battles, elites, shrines, shops and mystery
rooms, build your deck from 26 cards, stack Poison / Vulnerable / Strength
combos, collect relics, and face **the Ember Tyrant** at the top of the map.

## How to play

- **Map:** click a glowing room to descend. Every road ends at the boss crown.
- **Combat:** click a card (or press `1`–`9`) to play it; targeted cards then
  ask you to click an enemy. `Space` / `Enter` ends your turn, `Esc` cancels.
- **Intents:** the badge above each enemy shows exactly what it will do next —
  attack damage (× hits), block, buff or hex. Plan your block around it.
- **Grow:** after each victory pick 1 of 3 cards (or skip); elites drop relics;
  rest shrines heal or upgrade a card; the Ash Merchant sells cards and relics.
- Block expires each turn. Poison ticks through block. Vulnerable makes an
  enemy take 50% more card damage; Weak cuts attack damage by a quarter.

## Run it

No build step and no network: serve `game/` with any static server and open it.

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Deterministic screenshot states: `?shot=battle&seed=7`, `?shot=map&seed=7`,
`?shot=reward&seed=7`, `?shot=boss&seed=7` (see `shots.json`).

## Layout

- `game/index.html` + `game/src/*.js` — the game (cards, enemies, map, combat,
  events, relics, rendering, audio, screenshot states), zero dependencies.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (cover first).

MIT licensed. All names, art (hand-drawn SVG) and sounds (synthesized
WebAudio) are original.

# Emberfall Descent

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/w04227518-sudo/deckbuilder-game-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/w04227518-sudo/deckbuilder-game-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that runs offline in the browser.
Pick your hero — **the Ember Knight** or **the Ash Witch** — descend 12
branching floors of battles, elites, shrines, shops and mystery rooms, forge
a deck from **58 cards**, chain **combos**, land **perfect blocks**, dodge
**curses**, and topple **the Ember Tyrant**, whose second phase cracks the
furnace open.

## What's inside

- **2 heroes**: the Ember Knight (72 HP, opens every combat behind 4 Block)
  and the Ash Witch (64 HP, her Poison ticks for +1), each with her own
  starter deck and hand-drawn portrait.
- **58 cards** (attack / skill / power / curse, every card upgradeable),
  including combo scalers like Ember Chain, parry tech like Perfect Parry
  and Riposte, rare finishers like Starfall — and 3 curses that sting at
  end of turn until you purge them.
- **Combo meter**: cards played this turn light the pips; combo cards hit
  harder the longer the chain. **Perfect Block**: swallow a whole attack
  with Block to gain +1 Energy next turn and arm Riposte.
- **16 foes**: 12 regular enemies with honest intent badges, 3 elites that
  drop relics, and a two-phase boss who enrages at half health (+3 Strength,
  slag armor, burning thorns).
- **16 relics, 8 potions, 12 mystery events**, a shop, rest shrines
  (heal / upgrade / purge), and a branching map you route yourself.
- **Daily Challenge**: a date-seeded descent, same mountain for everyone,
  foes carrying +1 Strength. Plus a full **Card Codex** and a **Hall of
  Embers** leaderboard of your best runs, stored locally.
- **3 difficulties** (Ember / Blaze / Inferno), 12 achievements, a graded
  victory screen (S–D), and auto-save so a run survives a closed tab.
- **Juice**: rising ember rain on the title screen, floating damage numbers,
  particle bursts, screen shake, perfect-block flash, enemy hit-flash, card
  hover zoom, confetti, and synthesized WebAudio sound. Zero dependencies,
  zero network, mobile-friendly layout.

## How to play

- **Hero & mode:** click a hero card, then a difficulty — or take the Daily.
- **Map:** click a glowing room to descend. Every road ends at the boss crown.
- **Combat:** click a card (or press `1`–`9`) to play it; targeted cards then
  ask you to click an enemy. `Space` / `Enter` ends your turn, `Esc` cancels.
  Click a potion in the top bar to use it.
- **Intents:** the badge above each enemy shows exactly what it will do next —
  attack damage (× hits), block, buff, hex or venom. Plan your block around it.
- **Grow:** after each victory pick 1 of 3 cards (or skip); elites drop
  relics; shrines heal, upgrade or purge; the Ash Merchant sells cards,
  relics, potions and card removal. Cursed treasure pays well — at a price.
- Block expires each turn. Poison ticks through block and decays by 1.
  Vulnerable makes an enemy take 50% more card damage; Weak cuts attack
  damage by a quarter; Thorns punish every attacker.

## Run it

No build step and no network: serve `game/` with any static server and open it.

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Deterministic screenshot states: `?shot=play&seed=7`, `?shot=start&seed=7`,
`?shot=deep&seed=7`, `?shot=end&seed=7` (see `shots.json`).

## Layout

- `game/index.html` + `game/src/*.js` — the game (cards, enemies, map,
  combat, events, relics, rendering, audio, screenshot states), zero
  dependencies, hand-drawn SVG art.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (cover first).

MIT licensed. All names, art (hand-drawn SVG) and sounds (synthesized
WebAudio) are original.

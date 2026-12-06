# The Lighthouse Keeper's Last Shift

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bupznguyen/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bupznguyen/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point-and-click game, entered in the [Best Point-and-Click Game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty on [make.fun](https://make.fun).

Bram the lighthouse keeper is on his last shift of the season. The great lamp is dark, the fog is rolling in, and the ships need their light. Explore the painted dusk scene, read the logbook, find the brass key, and light the lamp.

## How to play

- **Click** the three hotspots in the scene: the great lamp, the logbook, and the brass key hanging by the door. Bram himself is clickable too, and he remembers what you have already done.
- **Inventory:** your satchel holds an oil lamp and a brass key. Click one item, then the other, to combine them into a primed lamp.
- **Goal:** with the primed lamp, click the great lamp room to light it and end Bram's last shift.
- **Keyboard:** Tab cycles the hotspots, Enter uses the focused one.

## The game

- `game/index.html` — the page: canvas scene, dialogue box, inventory strip.
- `game/style.css` — the dusk palette and panel layout.
- `game/src/scene.js` — paints the whole scene in code (sky, sea, cliff, lighthouse, keeper).
- `game/src/hotspots.js` — the three hotspots, hit testing, hover labels.
- `game/src/dialogue.js` — Bram's lines, chosen by what you have done.
- `game/src/inventory.js` — the satchel, selecting and combining items.
- `game/src/game.js` — state, clicks, the win, keyboard play.
- `game/src/audio.js` — tiny synthesized sounds (Web Audio, no files).

No libraries, no network requests, no build step: serve `game/` with any static server and open `index.html` in desktop Chrome. To play it locally:

```sh
node serve.js   # serves game/ at http://localhost:8080
```

## Handing it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Original game, art, and story by bupznguyen. MIT licensed.

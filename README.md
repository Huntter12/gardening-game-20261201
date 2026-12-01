# Sagehollow Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Huntter12/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Huntter12/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original four-season gardening game for the make.fun competition
“Make the best gardening game” (`best-gardening-game-20261201-2200`).

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No build step, no network requests.

- **WASD / arrow keys** or **click** to walk the gardener around the garden.
  The watering can is always in hand.
- **Click a plot** to plant the selected seed, water a crop, or harvest it
  when it is ripe (gold ring). **1–6** pick a seed, **Q** the watering can,
  **X** the shovel, **E** the seed shop, **Space** ends the day, **M** mutes.
- Crops grow on different schedules — radish in 1 day, pumpkin in 5 — and
  only while their soil is moist. Compost enriches a plot for +1 yield.
  Every crop has a favourite season (grows 2x) and a weak one; winter
  wilts everything except the hardy berry bush.
- Harvests land in the basket and are sold automatically at dusk. Spend the
  coins in the seed shop on seeds, compost and a scarecrow. Crows peck your
  crops — click them to shoo them away. Sunflowers attract bees that boost
  neighbouring beds.

## Layout

- `game/index.html` — the page; `game/src/` — one job per file:
  `config.js` (constants), `random.js` (seeded RNG), `soil.js` (plot
  moisture/quality), `crops.js` (crop growth + drawing), `player.js` (the
  gardener), `input.js` (keyboard/mouse), `render.js` (the world),
  `hud.js` (calendar, inventory, hotbar, shop), `audio.js` (WebAudio
  bleeps), `shots.js` (staged screenshot states), `main.js` (game loop).
- `screenshots/` — four real renders of the game (`?shot=spring|summer|
  autumn|shop`).
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the
  vendored `vendor/makefun-game.ts`.

## Build / verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

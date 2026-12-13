# ashen-sigil

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/encoderrrr/ashen-sigil/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/encoderrrr/ashen-sigil/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for the [make.fun "Make the best roguelike deckbuilder game" bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## The game

**Ashen Sigil.** You are the Sigil-Bearer, climbing a branching reliquary
of fifteen floors to face the Hollow Cartographer, who has already mapped
your grave. Every run grows a fresh **map of rooms** — fights, elites,
merchants, rest sites, mysteries and treasure, all roads ending at the
boss — and a fresh deck to climb it with.

Combat is turn-based card play with the full toolkit on screen: a fanned
**hand**, a glowing **energy** orb, **draw / discard / exhaust piles** with
counts, Block, Strength, Dexterity, Vulnerable, Weak and Poison, powers
that tick each turn, potions on your belt and relics along the top bar.
Every enemy wears its **intent** above its head — the exact damage, hits
and riders of its next move, or its guard, buff or hex — so you plan the
turn before the hit lands. Damage numbers float, cards snap up under the
cursor, and the enemy phase plays out foe by foe.

Between fights you build: choose 1 of 3 card rewards (or skip to stay
lean), claim relics from elites and treasure, buy cards, relics and
potions from the Ash Merchant, pay to burn a card out of your deck, rest
to heal or smith a card into its upgraded form, and gamble on mystery
rooms. HP, gold, deck and relics persist across the whole run; death ends
it, and the boss ends it the other way.

35 original cards (attacks, skills, powers; common to rare, all
upgradeable), 8 original foes with intent patterns, 12 relics, 5 potions,
3 mystery events. All art is inline SVG/CSS and all sound is synthesized
WebAudio — no network requests, no build step, no external assets.

## Playing

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server).

- **Mouse:** click a card, then click an enemy to target it; click glowing
  map rooms, rewards, wares and potions
- **1–9** play a card · **E / Space** end turn · **D** view deck ·
  **M** mute · **Esc** cancel / close

## Layout

- `game/index.html`, `game/style.css` — page shell and ember-lit styling
- `game/src/cards.js` — the 35-card library, upgrades, starter deck
- `game/src/enemies.js` — foes and intent patterns, relics, potions, events
- `game/src/mapgen.js` — branching reliquary map generation and room types
- `game/src/combat.js` — energy, piles, statuses, intents, enemy phase
- `game/src/render.js` — every screen: menu, map, arena, rewards, merchant
- `game/src/main.js` — run flow, rooms, input, damage numbers
- `game/src/audio.js` — synthesized WebAudio effects and drone
- `game/src/shots.js` — frozen `?shot=` scenes for the screenshots
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` via `vendor/makefun-game.ts`
- `shot.mjs` — headless-Chromium screenshot and playtest driver
  (`node shot.mjs shots` / `node shot.mjs play`)

MIT licensed; see `LICENSE`.

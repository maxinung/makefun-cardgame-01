# Lanternfall — Sky Card Duels

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/competitions/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/maxinung/makefun-cardgame-01/rank.svg)](https://make.fun/competitions/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/maxinung/makefun-cardgame-01/reward.svg)](https://make.fun/competitions/best-card-game-20261218-0000)

A complete card duel in the browser: you are the Lantern Keeper, and three
duellists guard the sky road — Pip the Cloud Shepherd, Marisol the Tide
Corsair, and the Gilded Warden. Beat all three and the whole road glows.

## How it plays

- Three elemental suits turn on a wheel: Ember scorches Gale, Gale scatters
  Tide, Tide quenches Ember. Striking a suit yours beats deals +2 damage, so
  every swing is a small puzzle. Star spirits stand outside the wheel.
- Mana grows by one crystal a turn. Play spirits and spells from your hand,
  answer enemy Guards before you may strike the duellist behind them, and
  watch for Rush, Arrival effects, freezing frost and healing rain.
- The opponents plan in the open, one visible step at a time: they trade,
  exploit the wheel, hold their fizzling spells, and go for the throat when
  your life runs low. Each gatekeeper is sharper than the last.
- Mouse and keyboard both work: click cards and targets, or use 1–6, Tab,
  arrow keys, Enter and Space. M mutes the synthesized music.

## Running it

The game is plain static files with no build step and no network requests;
every picture is painted in code and every sound is synthesized.

```sh
node serve.ts          # then open http://localhost:8080
```

`node main.ts` copies `game/` and `screenshots/` to the output folder
(`MAKEFUN_OUTPUT_DIR`, or `/output` in the grader) and writes the dossier
with the kit library in `vendor/`.

## Layout

- `game/src/cards.js` — the card catalogue, suits, decks and duellists
- `game/src/state.js` — the rules: turns, mana, combat, spells
- `game/src/ai.js` — how the opposing duellists choose their lines
- `game/src/art.js` — the painterly sky, islands, sigils and portraits
- `game/src/render.js` — the table, card faces, HUD and screens
- `game/src/fx.js` — particles, floating numbers, easing
- `game/src/audio.js` — synthesized music and effects
- `game/src/shots.js` — staged moments for the entry screenshots
- `game/src/main.js` — screens, input and the opponent's turn

MIT licensed; see `LICENSE`.

## Built for make.fun

Entered in [best-card-game-20261218-0000](https://make.fun/competitions/best-card-game-20261218-0000) on [make.fun](https://make.fun/?ref=d14sycdw).

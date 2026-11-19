# Cipher

A fast math puzzle for the browser. Each level shows a target number and 20 tiles, each one a short expression like `16 + 24` or `80 ÷ 2`. Exactly 5 tiles equal the target. Find them all before the clock runs out.

## How to play

- Tap the tiles that equal the target. A correct tile turns green, and a wrong tile flashes red and costs a heart.
- Find all 5 to clear the level.
- If time runs out, no heart is lost. The tiles you missed turn gold, and you retry the same target with a fresh board.
- You have 10 hearts for the whole run. Clearing levels 5, 10 and 15 wins one back (up to the 10-heart cap).
- Each level gives you 2 hints. A hint flashes one unfound tile and costs 5 points.
- After 2 failed attempts on a level, the next attempt gets 15% more time.
- There are 20 levels. × unlocks at level 6 and ÷ at level 11, and targets grow into the hundreds.

## Tech stack

- Next.js (App Router) with TypeScript
- React
- Tailwind CSS (light and dark mode follow the device setting)

No backend and no accounts. It runs entirely in the browser.

## Getting started

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

Other commands:

```powershell
npm run build   # production build
npm run start   # run the production build
npm run lint    # check the code
```

## Project structure

```
app/
  page.tsx        The game screen (React + Tailwind)
  globals.css     Global styles and the tile animations
lib/
  game.ts         Game logic: config, level generator, tile maths (no React)
  useCipher.ts    Game state: hearts, score, timer, taps and hints
```

## Tuning the game

Everything you are likely to change is at the top of `lib/game.ts`:

- `CFG`: hearts, hints, hint penalty, bonus-time rule, number of tiles and combos, minimum timer
- `BANDS`: for each range of levels, the allowed operations, target range and timer
- `BUILD`: how each operation builds a tile for a given value (add or change operations here)

Tile colours live in the `HUES` array at the top of `app/page.tsx`.

## How the generator works

1. Pick a target in the level's range. On levels that use ×, prime targets are skipped, because they cannot make × tiles.
2. Build 5 tiles that equal the target, using the operations allowed at that level.
3. Build 15 decoys that do not equal it. From level 6, half of them land 1 or 2 away from the target.
4. Check that exactly 5 tiles equal the target and that no two tiles show the same expression, then shuffle.

## Roadmap

- 3-number tiles (for example `10 + 5 × 4`)
- Levels beyond 20, with targets up to 999
- Accounts and saved progress
- Daily puzzle with a shareable score
- Leaderboards
- Installable as a PWA

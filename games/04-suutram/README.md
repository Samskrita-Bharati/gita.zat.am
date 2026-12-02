# सूत्रम् Suutram (Gita Strands)

**Maintainer** Mehakdeep Kaur (@Macdeep2005)
**Status** Active
**Location** `games/04-suutram/`
**Live page** [Play Suutram](https://gg.zat.am/games/04-suutram/)

## Overview

Suutram is a Sanskrit word-connection game for the Bhagavad Gita portal. Players trace hidden words from a selected shloka through adjacent cells, practising how to recognize Sanskrit words in Devanagari.

## Main features

- 4×4 and 6×6 puzzles with shloka-based word selection and randomized layouts.
- A short tutorial, word-path hints, and a full-shloka hint.
- A results popup with run score, personal best, leaderboard status, and Share Score.

## How it works

1. Open Suutram from a shloka card, or open the game directly to use the portal’s default shloka. Pick a grid size and dismiss the tutorial if it opens.
2. Press and hold the first cell of a word, trace through adjacent cells, and release to submit it. Horizontal, vertical, and diagonal steps work with mouse or touch.
3. Find every target word to open the results popup. From there, replay, open the leaderboard, return to Games, or share your score.

### Game rules and scoring

- **Verse and board** The portal’s shared loader resolves the verse from `?id=` using the release schedule. Each board has up to three target words that fit the chosen grid. Each cell holds one grapheme.
- **Timer and hints** The timer starts with the first board interaction and pauses while the tutorial is open. A word hint reveals one more cell along an unfound word’s path for 10 points. Unlocking the full shloka costs 20 points once per run.
- **Run score** Earn 15 points per target, 100 for completion, and a speed bonus starting at 100 that drops by 15 each full minute, to a minimum of zero. Word-hint deductions have a 100-point floor before the full-shloka deduction.
- **Words found** This score row counts points from regular target words. Finding every target word completes the puzzle.
- **Leaderboard and sharing** Completion triggers an attempted leaderboard submission of the run score scaled to 0–100. A signed-out player can play and save a local best. Leaderboard submission requires sign-in. Share Score is opened from the results popup through the portal’s shared score-sharing module.

## Run locally

Use Node.js 22.18+ within the 22.x series (or Node.js 24), npm, and a modern browser with `Intl.Segmenter`.

```bash
cd games/04-suutram
npm ci
npm run dev
```

Open [the local game](http://localhost:8443/games/04-suutram/?id=1), using the port printed by Vite if it differs. Expect a tutorial on the first visit, followed by a shloka reference and a playable grid. Use a test account if verifying leaderboard writes.

## Important files

| File | Purpose |
| --- | --- |
| [`index.dev.html`](index.dev.html) | Vite entry with the shared portal navigation. |
| [`src/App.tsx`](src/App.tsx) | Game flow, hints, timing, scoring, and local progress. |
| [`src/services/gitaContentService.ts`](src/services/gitaContentService.ts) | Resolves verse content and selects target words for each board size. |
| [`src/components/StrandBoard.tsx`](src/components/StrandBoard.tsx) | Grid rendering and pointer tracing. |
| [`src/styles/`](src/styles/) | Game and responsive styles. |
| [`index.html`](index.html) and [`built/`](built/) | Generated entry and assets served by the static portal. |

## Dependencies and shared integrations

- React, TypeScript, and Vite power the app. The browser’s `Intl.Segmenter` handles grapheme segmentation.
- [Shared shloka utilities](../shared/shloka-utils.js) resolve verse IDs against the portal schedule and [verse data](../../assets/bhagavad-gita-verses.json).
- [The leaderboard adapter](src/services/strandsLeaderboard.ts) uses [shared game scoring](../shared/game-score.js) for Firebase-backed submissions. Best scores and completion progress are also stored locally in the browser.
- [The Share Score bridge](share-bridge.js) connects to [the shared score-sharing module](../shared/score-share.js). The normal portal configuration is supplied by the repository.

## Testing

### Automated tests

```bash
npm run test:ci
```

Run from `games/04-suutram`. This validates generated Gita puzzles and runs the TypeScript and production build.

### Manual checks

- [ ] Launch the game from both daily shloka cards and verify the correct verse and hint text.
- [ ] Trace words by mouse and touch on both grid sizes.
- [ ] Verify the timer starts on interaction and pauses during the tutorial.
- [ ] Complete a puzzle and check the run score, local best, leaderboard status, Replay, and Share Score.
- [ ] Check desktop and phone layouts and the browser console.

## Known issues and troubleshooting

- Keyboard users can focus grid cells, but tracing a word currently requires mouse or touch.
- If a browser cannot segment Sanskrit graphemes, retry with a current browser that supports `Intl.Segmenter`.

## Handoff notes

After changing game source, run `npm run publish:static` from this directory and include the regenerated `index.html` and `built/` assets in the same change. The static portal serves those files directly. Make entry changes in `index.dev.html` before regenerating.

**Related docs** [Portal README](../../README.md)

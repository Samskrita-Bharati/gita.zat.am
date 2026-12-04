# सूत्रक्रीडा - Letter link

- **Maintainer** Mehakdeep Kaur (@Macdeep2005)
- **Status** Active
- **Location** `games/04-letterLink/`
- **Live page** [Play Letter link](https://gg.zat.am/games/04-letterLink/)

## Overview

Letter link is a Sanskrit word-connection game for the Bhagavad Gita portal. Players trace hidden words from a selected shloka through adjacent cells to practise recognizing Sanskrit words in Devanagari.

## Main features

- 4×4 and 6×6 puzzles with shloka-based word selection and randomized layouts.
- A short tutorial, word-path hints, and a full-shloka hint.
- A results popup with the run score, personal best, leaderboard status, and Share Score.

## How it works

1. Sign in and open Letter link from a shloka card. Opening the game directly uses the portal’s default shloka.
2. Pick a grid size and dismiss the tutorial if it opens. The timer starts automatically when the board is ready and pauses while **How to Play** is open.
3. Press and hold the first cell of a word, trace through adjacent cells, and release to submit it. Horizontal, vertical, and diagonal steps work with mouse or touch.
4. Find every target word to complete the puzzle. From the results popup, you can replay, open the leaderboard, return to Games, or share your score.

### Game rules and scoring

- **Verse and board** The shared loader resolves the verse from `?id=` using the portal’s release schedule. Each board contains up to three target words. Each cell holds one Sanskrit grapheme.
- **Hints** A word hint reveals one more cell along an unfound word’s path for 10 points. Unlocking the full shloka costs 20 points once per run.
- **Run score** Earn 15 points per word and 100 points for completion. The speed bonus starts at 100 and drops by 15 each full minute, to a minimum of zero. Word-hint deductions have a 100-point floor before the full-shloka deduction.
- **Leaderboard and sharing** Finishing the puzzle triggers a leaderboard submission with the run score scaled to 0–100. The game keeps a personal best in the browser. Players can open Share Score from the results popup.

## Run locally

Use Node.js 22.18+ within the 22.x series or Node.js 24, npm, and a modern browser with `Intl.Segmenter`.

```bash
cd games/04-letterLink
npm ci
npm run dev
```

Open [the local game](http://localhost:8443/games/04-letterLink/?id=1). Use the port printed by Vite if it differs. Sign in with a test account when verifying leaderboard submissions.

## Important files

| File | Purpose |
| --- | --- |
| [`index.dev.html`](index.dev.html) | Vite entry and shared portal navigation. |
| [`src/App.tsx`](src/App.tsx) | Game flow, hints, timer, scoring, and local progress. |
| [`src/services/gitaContentService.ts`](src/services/gitaContentService.ts) | Resolves the shloka and selects target words for each board size. |
| [`src/components/StrandBoard.tsx`](src/components/StrandBoard.tsx) | Renders the grid and handles mouse and touch tracing. |
| [`src/styles/`](src/styles/) | Game styles and responsive layouts. |
| [`index.html`](index.html) and [`built/`](built/) | Generated entry and assets served by the static portal. |

## Dependencies and shared integrations

- React, TypeScript, and Vite power the app. The browser’s `Intl.Segmenter` handles grapheme segmentation.
- The shared shloka loader resolves verse IDs against the release schedule and verse data. [Shloka utilities](../shared/shloka-utils.js) · [Verse data](../../assets/bhagavad-gita-verses.json)
- Leaderboard submissions use the game ID `strands` through the shared scoring module. [Leaderboard adapter](src/services/strandsLeaderboard.ts) · [Shared game scoring](../shared/game-score.js)
- The results popup connects to the portal’s Share Score feature. [Share Score bridge](share-bridge.js) · [Shared score module](../shared/score-share.js)

## Testing

### Automated tests

From `games/04-letterLink`, run:

```bash
npm run test:ci
```

This validates puzzle generation and the leaderboard adapter, then runs TypeScript checks and the production build.

### Manual checks

- [ ] Open the game from both daily shloka cards and verify the verse reference and full-shloka hint.
- [ ] Trace words with mouse and touch on both grid sizes.
- [ ] Verify the timer starts without touching the grid and pauses during **How to Play**.
- [ ] Complete a puzzle and check **Words found**, the run score, personal best, leaderboard status, Replay, and Share Score.
- [ ] Check desktop and phone layouts and the browser console.

## Known issues and troubleshooting

- Keyboard users can focus grid cells. Tracing a word currently requires mouse or touch.
- If the browser cannot segment Sanskrit graphemes, use a current browser that supports `Intl.Segmenter`.

## Handoff notes

After changing the game source, run `npm run publish:static` from this directory and commit the regenerated `index.html` and `built/` assets with the source changes. Make entry-page changes in `index.dev.html` before regenerating.

[Portal README](../../README.md)
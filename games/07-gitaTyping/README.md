# Bhagavad Gita Typing — भगवद्गीता टङ्कनक्रीडा

**Maintainer:** Aryan Singh (`Aryansingh100`)  
**Status:** Active  
**Location:** `games/07-gitaTyping/`  
**Entry point:** [`index.html`](./index.html)

## Overview

Bhagavad Gita Typing is a daily typing game for players learning to read Sanskrit transliteration. Players type one shloka word by word, track their progress and typing speed, and unlock the English meaning when they finish.

## Main features

- Loads today’s scheduled shloka or the exact verse specified by a valid `?id=` link.
- Highlights the current word and starts the clock on the first non-whitespace input.
- Shows words completed, mistakes, elapsed time, typing speed, and the best score for the current session.
- Reveals the English meaning at completion and opens a results popup with the mistake deduction, final score, and replay and sharing controls.

## How it works

1. Open the game from the daily challenge, calendar, or a direct link. The shloka and input appear when the data loads.
2. Type the highlighted word exactly as shown, including uppercase and lowercase letters. The game advances automatically when the word matches.
3. Finish the last word to reveal the English meaning and see the score breakdown.
4. Use **Replay** to try the shloka again, **Share my score** to share the result, or **View Leaderboard** to see the rankings.

### Game rules and scoring

- **Shloka selection:** A URL without `id` loads the first shloka on today’s shared schedule, using the player’s local date. A URL with `?id=31` loads the verse record whose ID is `31`. The game displays the reference as `Shloka <chapter>.<verse>`.
- **Controls:** Click or tap the input and type with a physical or on-screen keyboard. There is no Start button.
- **Mistakes:** Each time the input enters an incorrect state, the game counts one mistake. Continuing to type while the same error is active does not add another penalty. Correcting the input clears that state.
- **Timer and speed:** Timing starts with the first non-whitespace input and stops when the last word is accepted. WPM measures correctly completed shloka words per minute. Time and WPM do not award bonus points.
- **Score:** `max(0, 100 − 5 × mistakes)`. For example, two mistakes deduct 10 points and give a final score of 90/100.
- **Completion:** The results popup shows completion points, the number of typing mistakes and their point deduction, the run score, and the best score for the session.
- **Leaderboard and sharing:** A completed round submits through the [shared scorer](../shared/game-score.js). The attempt is grouped by the local run date, and its metadata includes the exact shloka ID. The popup reports whether the leaderboard save succeeded. [Share Score](../shared/score-share.js) and the [share bridge](../04-letterLink/share-bridge.js) provide the share action.

## Run locally

**Prerequisites:** A modern browser and VS Code with the Live Server extension. Use a project test account to check authenticated play and leaderboard submission.

1. Open the **repository root** in VS Code so shared modules and verse data are served.
2. Start Live Server and open `/games/07-gitaTyping/index.html` on the host and port Live Server shows.
3. To test a specific verse, append `?id=31` or another valid verse ID.
4. Sign in if prompted, then type the highlighted word.

**Expected result:** The shloka and input appear automatically. The clock stays at `0:00` until typing begins, and completing the verse reveals its English meaning and results popup.

## Important files

| File | Purpose |
| --- | --- |
| [`index.html`](./index.html) | Game page, typing input, progress sidebar, and shared UI imports |
| [`script.js`](./script.js) | Verse selection, typing validation, timer, scoring, and popup integration |
| [`style.css`](./style.css) | Responsive layout and typing feedback |
| [`bhagavadgita.txt`](./bhagavadgita.txt) | Typing transliterations and English meanings |
| [`bhagavad-gita-verses.json`](../../assets/bhagavad-gita-verses.json) | Shared verse IDs and chapter/verse references |
| [`daily-schedule.mjs`](../../shlokasToday/daily-schedule.mjs) | Shared calendar-based verse selection |

## Dependencies and shared integrations

- **Authentication:** The page uses the [shared auth guard](../shared/auth-guard.js). Leaderboard submission requires a signed-in player.
- **Firebase:** The [shared scorer](../shared/game-score.js) handles writes to the game and Global leaderboard histories. The typing game uses `057-gita-typing` as its leaderboard ID.
- **Shared UI:** The game uses the [navbar loader](../../navbar/navbar-loader.js), [game theme](../shared/game-theme.css), [built score popup](../shared/popup-built/score-popup.js), and shared Share Score integration.
- **Configuration:** Firebase setup is handled by the [project Firebase configuration](../../auth/api/firebase-config.js). The typing game does not need its own environment file or build step.

## Testing

### Automated tests

A dedicated automated test for the current typing flow is not documented here. Run this syntax check from the repository root in PowerShell with Node.js installed:

```powershell
Get-Content -Raw .\games\07-gitaTyping\script.js | node --input-type=module --check
```

### Manual checks

- [ ] Open the plain URL and verify the game loads today’s scheduled shloka.
- [ ] Open two different valid `?id=` links and verify the reference, typing text, and English meaning match each selected verse.
- [ ] Wait before typing and verify the clock stays at `0:00`. Type a letter and verify it starts.
- [ ] Finish a clean run for 100/100. Replay with two mistakes and verify a 10-point deduction and a final score of 90/100.
- [ ] Check that the result popup shows typing mistakes and omits the Words + spangram, Speed bonus, and Hint cost rows.
- [ ] Confirm the save status, Share Score, View Leaderboard, and Replay actions.
- [ ] Verify the progress sidebar sits to the right on desktop and stacks below the board on narrow screens.
- [ ] Check for new browser console errors.

## Known issues and troubleshooting

- **Session best resets on reload.** It is kept in page memory and is separate from saved leaderboard history.
- **Different verse IDs played on the same day share a leaderboard level.** The level key uses the run date, while attempt metadata identifies the selected verse.
- **Verse or shared files fail to load.** Check that Live Server is serving the repository root and that the requested ID exists in the verse JSON.
- **The leaderboard save cannot be confirmed.** Check the browser console and confirm the player is signed in before retrying.

## Handoff notes

Keep the sidebar element IDs in `index.html` synchronized with the selectors in `script.js`. The typing game customizes its score breakdown in its own script and CSS using the shared popup’s rendered markup. If that markup changes, check the typing-specific mistake row and verify the unrelated rows stay hidden.

The folder path is `07-gitaTyping` and the leaderboard ID is `057-gita-typing`. Preserve that distinction when editing routes or scoring configuration. Chapter 13’s opening verse is handled separately because the typing text omits it while the English meanings include it.

**Related docs:** [Project README](../../README.md)
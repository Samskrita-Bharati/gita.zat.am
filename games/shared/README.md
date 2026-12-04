# Shared Game Scoring and Share Score

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `games/shared/`  
**Live page or entry point:** Shared modules consumed by individual games; no standalone page

## Overview

These modules connect GG games to consistent authentication, shloka selection, score submission, and result sharing without replacing each game's rules. Individual games decide *how* a score is calculated; the shared scorer validates and stores the final result, and the Share Score module can create a branded scorecard from completed-game data.

## Main features

- `initGameScore()`, `submitGameScore()`, and `resetGameScore()` for a complete run.
- Reusable penalty, accuracy, and attempts-based scoring helpers; final saved score must be an integer from **0 to 100**.
- Firestore game-specific and Global monthly histories with per-attempt metadata.
- Optional shloka completion progress synchronization after a successful submission.
- PNG scorecards, sharing/download actions, and inline result-popup Share Score buttons for supported games.

## How it works

1. On game initialization, call `initGameScore({ gameId, gameName, levelId, levelName })`.
2. When the game is genuinely complete, calculate its existing approved score and call `submitGameScore(score, { levelId, levelName, metrics })`.
3. The module checks authentication, normalizes the score, avoids duplicate submissions in the current run, and writes game and Global history records in a Firestore batch.
4. A completed score becomes available to the shared Share Score UI. Some games use an inline button; others (for example, a React game) call the sharing API through their own result popup.
5. If a game starts another run without a full page reload, call `resetGameScore()`.

### Game rules and scoring (games only)

- **Goal, controls, hints, and timer:** Defined by each game's own README, not by this module.
- **Score:** The common contract is **0–100**; the shared module does **not** impose one formula on all games.
- **Shloka/levels:** A game may pass a level or shloka identifier and display name; shared shloka helpers resolve eligible verse assignments.
- **Completion:** Only submit after a real completion event. Do not submit on each move or hint.
- **Leaderboard/Share Score:** History is saved under `leaderboards/{gameId}/gameHistory/{YYYY-MM}` and `leaderboards/Global/gameHistory/{YYYY-MM}`. Check each game's result-popup integration before adjusting a Share Score selector.

Example integration (adapt to the actual game and its score calculation):

```javascript
import { initGameScore, submitGameScore } from "../shared/game-score.js";
initGameScore({ gameId: "example-game", gameName: "Example Game" });
// Only at actual completion:
await submitGameScore(finalScore, { levelId: "level-1", levelName: "Level 1" });
```

## Run locally

**Prerequisites:** An HTTP server, browser, and verified Firebase test account for score submission.

```bash
python3 -m http.server 8000
```

Open a game that already imports these modules from `http://localhost:8000/games/.../`. Do not try to run these browser modules directly with Node, because they import Firebase CDN modules and expect the DOM.

**Expected result:** A completed run stores the approved score, prevents a duplicate submission, and exposes the game's existing result/share flow.

## Important files

| File | Purpose |
| --- | --- |
| [game-score.js](game-score.js) | Score validation, Firestore writes, run state and progress |
| [score-share.js](score-share.js), [score-share.css](score-share.css) | Share Score popup, scorecard generation and result-button placement |
| [auth-guard.js](auth-guard.js) | Protected-page authentication check |
| [shloka-utils.js](shloka-utils.js) | Verse lookup, allowed shloka IDs and grapheme helpers |
| [transliteration.js](transliteration.js) | Shared script/transliteration helpers |
| [game-theme.css](game-theme.css) | Shared styling (change only with cross-game coordination) |

## Dependencies and shared integrations

- **Authentication:** Firebase user ID from [Firebase config](../../auth/api/firebase-config.js).
- **Firebase / data:** Game/Global `leaderboards` collections and `shlokaProgress` entries; rules live in [firestore.rules](../../firestore.rules).
- **Shared modules:** [Leaderboard](../../leaderboard/README.md), [Shloka schedule](../../shlokasToday/daily-schedule.mjs), and the existing game completion UI.
- **Other libraries / APIs:** Browser Canvas and Web Share API for scorecards/sharing, with download and social fallbacks.

**Configuration:** Game IDs and result selectors are part of the integration contract. Never copy private Firebase keys into a game; browser code imports the existing shared config.

## Testing

### Automated tests

```bash
node --test tests/score-share.test.mjs tests/leaderboard-score-ranking.test.mjs tests/leaderboard-firestore-contract.test.mjs
```

### Manual checks

- [ ] The game still calculates its **own** intended score and submits once.
- [ ] Scores outside 0–100 are rejected instead of silently accepted.
- [ ] Game and Global leaderboard histories reflect the same submission.
- [ ] The correct Share Score button appears **inside** the finished-game popup.
- [ ] Sharing with/without player name, download, and available platform fallbacks work.
- [ ] Replay resets run state; no gameplay, UI or scoring formula changes occur.

## Known issues and troubleshooting

- **No Share Score button in result:** Check the `findResultContainer(gameId)` selector in `score-share.js` and the game's popup markup; don't add a floating duplicate button.
- **No score saved:** Check Firebase authentication, Firestore permissions, allowed numeric score, and whether the game has already submitted.
- **History growth:** Monthly Firestore document sizes can become a scaling concern; coordinate schema changes with leaderboard maintainers and security rules.

## Handoff notes

Do not refactor every game's scoring logic to use the same formula. Coordinate changes to `gameId`, history formats, selector mappings, and the share API with each game's owner. Existing games use different completion popups and sometimes custom share bridges.

**Related docs:** [Project](../../README.md) · [Leaderboard](../../leaderboard/README.md) · [Authentication](../../auth/README.md).

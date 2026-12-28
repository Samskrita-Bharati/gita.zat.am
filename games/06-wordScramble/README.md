# Word Scramble

**Maintainer:** Not specified  
**Status:** Not specified  
**Location:** `games/06-wordScramble`  
**Entry point:** [index.html](index.html)

## Overview

Word Scramble is a Bhagavad Gita word puzzle for GG players. Players rearrange Sanskrit grapheme tiles to reconstruct words selected from a shloka (श्लोकः). The game records a score when all selected words are solved or revealed.

## Main features

- Selects up to five eligible words from the chosen shloka and presents them in random order.
- Supports dragging tiles into place or selecting a tile and its destination, with progress and move counts.
- Offers a reveal option, a score breakdown, leaderboard submission, and score sharing.

## How it works

1. Sign in with a verified account and open the game. The page loads a shloka and chooses eligible words.
2. Rearrange tiles to form the current word. A correctly arranged word advances to another randomly selected word.
3. Use **Complete for me** to reveal the current word if needed.
4. After every selected word is solved or revealed, view the result and leaderboard submission status. The result offers replay, leaderboard, and home navigation; the shared score feature also makes the completed result available to share.

### Game rules and scoring (games only)

- **Goal:** Rearrange the Sanskrit grapheme tiles to form each selected word from the shloka.
- **Shloka/levels:** The shared shloka utility uses the `id` query parameter when permitted by the daily schedule; without a valid ID it uses the first shloka scheduled for today. See [shloka-utils.js](../shared/shloka-utils.js) for fallback and schedule rules. Up to five words with 2–99 graphemes are selected; these limits are set in [config.js](config.js).
- **Controls:** Drag a tile onto another, or select a tile and then its destination, to move it into that position and shift the intervening tiles. Tiles are buttons and can also be selected with the keyboard.
- **Hints, penalties and timer:** **Complete for me** reveals the current word at a cost of 20 points. Elapsed time is recorded for the result and leaderboard but does not reduce the score.
- **Scoring:** Start at 100; each extra move costs 2 points and each revealed word costs 20 points, with a minimum of 0. `extraMoves = max(0, totalMoves - totalLetters)`, where `totalLetters` is the sum of graphemes in the selected words. `totalMoves` includes tile moves plus the grapheme count of each revealed word; the displayed move counter shows tile moves only. The score is calculated with [game-score.js](../shared/game-score.js).
- **Completion:** Solving or revealing all selected words opens the shared score popup.
- **Leaderboard/Share Score:** On completion, the game attempts to submit the score under game ID `z18` through [game-score.js](../shared/game-score.js), which prepares the completed result for [score sharing](../shared/score-share.js). [share-bridge.js](share-bridge.js) adds a share action to matching result dialogs.

## Run locally

**Prerequisites:** A modern browser with `Intl.Segmenter`, network access to Firebase, and a verified GG account.

Serve the repository over HTTP using either of these options:

- Start your own local server from the repository root, for example:

  ```bash
  python3 -m http.server 8000
  ```

  Then open [http://localhost:8000/games/06-wordScramble/](http://localhost:8000/games/06-wordScramble/).

- Use the VS Code **Live Server** extension to serve the repository and open `games/06-wordScramble/index.html`.

Sign in if prompted. A shloka title, scrambled tiles, and progress panel should appear. The game has no separate install or build step.

## Important files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page structure, authentication guard, and shared UI imports. |
| [game.js](game.js) | Word selection, tile interaction, scoring, and completion flow. |
| [config.js](config.js) | Word count, grapheme limits, and reveal penalty. |
| [style.css](style.css) | Game-specific styling. |
| [share-bridge.js](share-bridge.js) | Adds a shared score action to matching result dialogs. |
| [cover.svg](cover.svg) | Game cover used by the portal. |

## Dependencies and shared integrations

- **Authentication:** [auth-guard.js](../shared/auth-guard.js) requires a signed-in user with a verified email and redirects other visitors to login.
- **Verse data:** [bhagavad-gita-verses.json](../../assets/bhagavad-gita-verses.json) is loaded through [shloka-utils.js](../shared/shloka-utils.js), which also handles the daily schedule and grapheme splitting.
- **Scores and progress:** [game-score.js](../shared/game-score.js) uses Firebase Authentication and Firestore for leaderboard records and, for an assigned shloka, `shlokaProgress`. The game passes move, reveal, and shloka metrics to it.
- **Shared UI:** The game uses the shared [score popup](../shared/popup-built/score-popup.js), [score sharing](../shared/score-share.js), game theme, and site navigation.
- **Configuration:** Game settings are in [config.js](config.js); Firebase client configuration is in [firebase-config.js](../../auth/api/firebase-config.js). Firestore rules are in [firestore.rules](../../firestore.rules).

## Testing

### Automated tests
Not Available

### Manual checks

- [ ] A verified user can open the game; a signed-out user is redirected to login.
- [ ] The shloka and words load; dragging a tile or selecting it and a destination shifts intervening tiles in either direction.
- [ ] A solved word advances; revealing a word updates progress and the reveal count.
- [ ] Completing all words displays the expected score and leaderboard submission status.
- [ ] Replay, leaderboard, home, and score sharing work.
- [ ] Desktop and mobile layouts work without new browser console errors.

## Known issues and troubleshooting

- **Known limitation:** None known
- **Common problem:** None

## Handoff notes

The visible move count excludes the additional internal moves assigned to revealed words; preserve that distinction when changing scoring. Word and shloka selection depend on shared utilities and the daily schedule. The score-sharing bridge watches for a specific result-dialog structure, so check sharing after popup changes.

**Related docs:** [Project README](../../README.md)

# GG Leaderboards

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `leaderboard/`  
**Live page or entry point:** [Leaderboard](https://gg.zat.am/leaderboard/)

## Overview

The GG leaderboard displays player rankings, game-specific results, personal history, and a separate referral leaderboard. Game scores come from the shared Firestore scoring system; referral counts come from a dedicated Worker API and are **not** added to game points.

## Main features

- Overall leaderboard and podium, per-game rankings, Shloka/level details, and personal rank.
- Expandable game accordions (one game expanded at a time), player detail views and per-game pagination.
- Time filters, total-score/time-played ordering, history pagination, and short-lived cached reads.
- Authenticated Share My Achievement / Share My Game Score actions.
- An independent Referral Leaderboard tab and administrator-only reset controls.

## How it works

1. The page loads available games and historical records via `leaderboard-utils.js`.
2. `score-ranking.mjs` calculates game standings from each player's best attempt per distinct level; the page calculates overall standings separately.
3. In **Game Leaderboard**, `game-accordion.mjs` groups ranked entries by game. Expanding a game fetches visible players' public profiles; the game's current page shows 10 players by default.
4. **My Game History** shows the signed-in player's attempts. Admin-only reset actions require an account role and can delete game/Global history.
5. **Referral Leaderboard** uses `referral-tab.js` and the separate referral API without changing the game ranking calculations.

### Game rules and scoring (games only)

- **Per-game cumulative points:** Add the player's best score for each distinct level/Shloka in that game.
- **Selected level:** Compare each player's best score for that level (out of 100).
- **Overall score:** For each game, average best-by-level scores, round that game's contribution, then sum contributions over ranked games.
- **Time ordering:** An optional scoring-system control sorts by total time played; scores are still stored as 0–100 values.
- **Repeated attempts:** Kept in history and Shloka details; they do not all add to cumulative points.
- **Referral counts:** Separate from score totals, displayed in their own tab.

## Run locally

**Prerequisites:** Browser, HTTP server, Firebase network access, and a verified test account for protected pages.

```bash
python3 -m http.server 8000
```

Visit `http://localhost:8000/leaderboard/`. To test the referral tab, the Cloudflare Worker must be accessible from the local origin as configured by the administrator; do not weaken production CORS settings just to enable local testing.

**Expected result:** The Overall, Game, History, and Referral views display their appropriate data, subject to sign-in and Firestore access.

## Important files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page markup and filters |
| [leaderboard.js](leaderboard.js), [leaderboardStyles.css](leaderboardStyles.css) | Ranking UI, history, My Rank, podium and reset controls |
| [leaderboard-utils.js](leaderboard-utils.js) | Reads monthly history, builds game list, caches queries |
| [score-ranking.mjs](score-ranking.mjs) | Pure per-game score aggregation |
| [game-accordion.mjs](game-accordion.mjs) | Pure game grouping and per-game pagination |
| [referral-tab.js](referral-tab.js), [referral-tab.css](referral-tab.css) | Independent referral rankings UI |

## Dependencies and shared integrations

- **Authentication:** [Shared guard](../games/shared/auth-guard.js) and Firebase Auth.
- **Firebase / data:** `leaderboards/{gameId}/gameHistory/{YYYY-MM}` (including `Global`) and public user profiles under `users/{uid}/public/profile`.
- **Shared modules:** [Game scoring and score sharing](../games/shared/README.md); [referral client](../referrals/README.md).
- **Other libraries / APIs:** Firebase Firestore browser SDK and the separate Cloudflare referral API.

**Configuration:** Firebase settings are in `auth/api/firebase-config.js`; referral endpoint is in `referrals/config.js`. Avoid changing historical entry keys or Firestore rules without testing both game submissions and rankings.

## Testing

### Automated tests

```bash
node --test tests/leaderboard-score-ranking.test.mjs tests/leaderboard-game-accordion.test.mjs tests/leaderboard-firestore-contract.test.mjs
```

### Manual checks

- [ ] Overall podium, score ranking and selected time period work.
- [ ] All game headings are visible, only one accordion opens, and per-game paging works.
- [ ] View Shlokas displays best level scores and repeated attempts.
- [ ] My Rank and Share Score reflect the selected view without displaying another user's score.
- [ ] History displays only the authenticated user's records.
- [ ] Referrals remain separate from game totals.
- [ ] Admin controls are hidden for normal users; mobile layout is usable.

## Known issues and troubleshooting

- **Data appears stale:** Query results are cached briefly. Refresh after cache expiry; check Firestore errors if a change remains missing.
- **All-time reports load slowly:** Historical data is assembled client-side from monthly documents; large histories may need a future backend aggregation.
- **Missing game heading:** Check whether the corresponding leaderboard parent document exists and has an appropriate label.
- **Referral tab unavailable locally:** Check Worker URL, valid login, and Worker allowed origins.

## Handoff notes

The game's cumulative score and overall contribution deliberately use different aggregation methods. Preserve these rules. Do not conflate the referral tab with score ranking. Test reset operations only with approved test data: they are destructive and affect Global history as well as a selected game.

**Related docs:** [Project](../README.md) · [Shared scoring](../games/shared/README.md) · [Referrals](../referrals/README.md).

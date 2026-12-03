# GG — Zat.am

**Maintainer:** Samskrita Bharati  
**Status:** In progress  
**Location:** [GitHub repository](https://github.com/Samskrita-Bharati/gita.zat.am)  
**Live page or entry point:** [gg.zat.am](https://gg.zat.am)

## Overview

GG — Zat.am is a Bhagavad Gita learning portal that helps visitors practise Sanskrit shlokas through interactive games. It brings daily verses, learning activities, and progress features together in one place.

## Main features

- Daily shlokas and a selection of learning games.
- Accounts, profiles, and progress tracking.
- Leaderboards, a calendar, referrals, and score sharing.

## How it works

- **Daily shlokas:** Verse data comes from [`assets/bhagavad-gita-verses.json`](assets/bhagavad-gita-verses.json). [`getDailySchedule()`](shlokasToday/daily-schedule.mjs) selects two verses for each local date; the portal passes the selected verse ID to a game through its URL, where shared utilities look it up.
- **Game scores:** Games calculate their own scores and use the [shared scoring module](games/shared/game-score.js) to submit a normalized result. For signed-in users, results are saved to Firestore leaderboard history and associated shloka progress is recorded; signed-out users can still see and share their local result.
- **Leaderboard:** Overall and per-game views can be filtered by game, level, date, and time period, with score or time-played rankings. Game rankings use each level’s best result; personal history and a separate verified-referral ranking are also available.
- **Calendar:** The calendar uses the daily schedule to show verses for each date and marks completed verses using the signed-in user’s monthly Firestore progress.
- **Authentication:** Firebase supports email/password and Google sign-in, account creation, sign-out, and password reset. Authentication guards restrict supported pages and preserve access to account-based features.
- **Profiles:** Users can manage their profile details, picture, language, and location preferences; account and public profile data are stored in Firestore.
- **Streak:** When a signed-in user loads the shared navigation, the site checks once per local day whether both of the previous day’s scheduled shlokas were completed. It increments the streak if they were, or resets it to zero otherwise; days without scheduled verses count as complete.

## Run locally

**Prerequisites:** A modern browser and VS Code Live Server or a local HTTP server such as Python’s built-in server. Start the server from the repository root and open `http://localhost:8000/test.html` (or the corresponding Live Server URL).

```bash
# Replace with the *actual* command for this game or feature.
# A static page may use Live Server; a Vite app may need npm install / npm run dev.
python3 -m http.server 8000
```

**Expected result:** The games portal should load with daily shlokas and navigation.

## Important files

| File | Purpose |
| --- | --- |
| [`index.html`](index.html), [`app.js`](app.js) | Games portal entry point and main page logic. |
| [`auth/api/firebase-config.js`](auth/api/firebase-config.js), [`auth/api/auth-api.js`](auth/api/auth-api.js) | Configure Firebase and provide shared authentication and profile operations. |
| [`games/shared/auth-guard.js`](games/shared/auth-guard.js), [`navbar/navbar-auth.js`](navbar/navbar-auth.js) | Protect supported game pages and update navigation for the signed-in user. |
| [`assets/bhagavad-gita-verses.json`](assets/bhagavad-gita-verses.json), [`shlokasToday/daily-schedule.mjs`](shlokasToday/daily-schedule.mjs) | Store verse data and select two verses per day based on the visitor’s local date. |
| [`shlokasToday/shlokasToday.js`](shlokasToday/shlokasToday.js), [`games/shared/shloka-utils.js`](games/shared/shloka-utils.js) | Display scheduled verses, pass the selected verse ID to games in the URL, and provide shared verse lookup utilities. |
| [`games/shared/game-score.js`](games/shared/game-score.js) | Provides shared score submission and records supported game results and shloka progress in Firestore. |
| [`leaderboard/leaderboard.js`](leaderboard/leaderboard.js), [`leaderboard/leaderboard-utils.js`](leaderboard/leaderboard-utils.js), [`leaderboard/score-ranking.mjs`](leaderboard/score-ranking.mjs) | Load leaderboard data from Firestore, rank players, and display results. |
| [`games/shared/score-share.js`](games/shared/score-share.js) | Provides the shared score-sharing interface. |
| [`admin/index.html`](admin/index.html), [`admin/js/dashboard.js`](admin/js/dashboard.js) | Provide the administrator dashboard, check permissions, and display site and game activity. |
| [`firestore.rules`](firestore.rules), [`firestore.indexes.json`](firestore.indexes.json) | Define Firestore access rules and indexes. |

Use repository-relative links for other documentation and files where useful.

## Dependencies and shared integrations

- **Authentication:** 
- **Firebase / data:** 
- **Shared modules:** [Authentication API](auth/api/auth-api.js), [game auth guard](games/shared/auth-guard.js), [navbar authentication](navbar/navbar-auth.js), [Shloka utilities](games/shared/shloka-utils.js), [game scoring](games/shared/game-score.js), [score sharing](games/shared/score-share.js), [navigation](navbar/)
- **Other libraries / APIs:** 

**Configuration:** See `auth/api/firebase-config.js`, `analytics/config.js` (`GA_MEASUREMENT_ID`, `GA_ENABLED`), `referrals/config.js`, and `auth/js/avatar-config.js`. Worker configuration is under `cloudflare/`; configure service credentials in the relevant environment, not in documentation.

## Testing

### Automated tests
Not available

### Manual checks

- [ ] The page/feature loads successfully.
- [ ] Authentication and redirects work as expected, if relevant.
- [ ] The main flow works from start to finish.
- [ ] Score, progress, or saved data works correctly, if relevant.
- [ ] Shared UI/features (such as Share Score and navigation) still work.
- [ ] Mobile and desktop interactions work, if relevant.
- [ ] No new browser console errors occur.

## Known issues and troubleshooting

- **Known limitation:** 
- **Common problem:** 

## Handoff notes

The site combines static pages and shared modules with a Vite-built game. Coordinate changes to shared authentication, shloka data, scoring, navigation, and Firestore rules with the affected features; consult the game-specific README for its build workflow.

**Related docs:** 
- [Suutram README](games/04-suutram/README.md) 
- [Arrange Shloka README](games/02-arrange/README.md)
- [Word Scramble README](games/06-wordScramble/README.md)

---

**Basis:**
- GitHub: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes

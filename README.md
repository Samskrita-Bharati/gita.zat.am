# GG — Zat.am

**Maintainer:** GG project team (Samskrita Bharati)  
**Location:** Repository root (`/`)  
**Live site:** [gg.zat.am](https://gg.zat.am/)

## Overview

GG — Zat.am is a browser-based learning portal with Bhagavad Gita shlokas and educational games. Players can explore scheduled shlokas, sign in, play games, save scores, view leaderboards, and share achievements. The repository combines multiple teammates' games with shared authentication, scoring, analytics, referral, and administration features.

This is the **project-level README**. Each game or major feature has (or should have) its own README maintained by the people working on it.

## Main features

- Daily shloka content and a catalog of games.
- Firebase email/password and Google authentication, user profiles, and protected game pages.
- Common game score submission, player rankings, score sharing, and game-history views.
- Referral invitations and a separate referral leaderboard.
- An administrator-only Firestore reporting dashboard and separate Google Analytics 4 website tracking.

## How it works

1. Visitors browse the website and choose a game or shloka.
2. Protected pages check Firebase authentication; unverified or signed-out visitors are sent to login.
3. A game uses its own rules, but integrated games submit a completed score through the common scoring module.
4. Players can inspect their leaderboard position, game history, and available Share Score actions.
5. Eligible users can share referral invitations; administrators can inspect reports from GG Firestore.

Game mechanics and precise formulas belong in each game's README. Shared scoring and leaderboard aggregation are documented separately below.

## Run locally

**Prerequisites:** A modern browser and an HTTP development server. Python 3 or VS Code Live Server can serve the static portal. Some game development folders (for example, Suutram's React/Vite sources) have their own setup instructions.

From the repository root:

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000/test.html](http://localhost:8000/test.html) to access the current GG game directory.

The repository currently uses `test.html` for the main game interface and `index.htm` for the coming-soon and countdown page. The final homepage structure and deployment routing are managed by the project team.

Use an authorized Firebase test account for protected areas. Browser modules require an HTTP server rather than opening HTML files directly using `file://`.

**Expected result:** The game-directory page loads and navigation works. Firebase-dependent screens additionally require network access, valid configuration, and appropriate permissions. Starting the local server does **not** start the separate Cloudflare Workers.

## Important files

| File or directory                                                                    | Purpose                                               |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| [index.htm](index.htm)                                                               | Current coming-soon and countdown page                |
| [test.html](test.html)                                                               | Current GG game directory and Shloka interface        |
| [app.js](app.js)                                                                     | Game catalog, cards, and game-directory interactions  |
| [shlokasToday/](shlokasToday/)                                                       | Daily shloka display and schedule                     |
| [games/](games/)                                                                     | Individual games and shared game modules              |
| [auth/](auth/)                                                                       | Login, signup, profiles, and Firebase setup           |
| [leaderboard/](leaderboard/)                                                         | Overall/game/history rankings and referral tab        |
| [referrals/](referrals/)                                                             | Invite Friends page and referral API client           |
| [admin/](admin/)                                                                     | Administrator reporting dashboard                     |
| [analytics/](analytics/)                                                             | Website GA4 integration and authenticated game visits |
| [navbar/](navbar/)                                                                   | Shared navigation and authentication display          |
| [firestore.rules](firestore.rules), [firestore.indexes.json](firestore.indexes.json) | Firestore access rules and indexes                    |
| [cloudflare/](cloudflare/)                                                           | Independently deployed referral and avatar APIs       |

## Dependencies and shared integrations

- **Frontend:** Static HTML/CSS/JavaScript with browser ES modules; individual game technology may differ.
- **Authentication/data:** Firebase Authentication and Cloud Firestore (`gg-zatam` project), with client configuration in [auth/api/firebase-config.js](auth/api/firebase-config.js).
- **Games:** [games/shared/game-score.js](games/shared/game-score.js), [games/shared/score-share.js](games/shared/score-share.js), and shared shloka helpers are used by integrated games.
- **Backend services:** Cloudflare Workers handle privileged referral logic and profile-photo uploads. They are deployed separately from the static site.
- **Analytics:** GA4 is distinct from the Firestore data shown in the GG admin dashboard.

**Configuration:** Use existing configuration files and approved team access. Do not place service-account JSON, private keys, Cloudinary credentials, or other secrets in Git. The public Firebase browser configuration is not a substitute for Firestore security rules.

## Testing

### Automated tests

The repository includes Node's built-in test runner (no root `npm install` is required for these pure-module checks):

```bash
node --test tests/*.test.mjs
```

Individual tests may have existing failures (for example, one referral test still assumes the Worker URL is unconfigured); review the results rather than assuming the entire suite passes. Worker-specific tests and deployments are explained in their own READMEs.

### Manual checks

- [ ] Game directory, navigation, and shloka pages load.
- [ ] Protected game pages redirect signed-out users and open for verified users.
- [ ] A completed game saves the expected score and shows the appropriate result/share control.
- [ ] Overall, per-game, personal-history, and referral views behave as expected.
- [ ] Administrator reports are accessible only to authorized administrators.
- [ ] The website works on desktop and mobile, without new console errors.

## Known issues and troubleshooting

- **No game content or auth state:** Use HTTP, verify network access and Firebase configuration, and inspect the browser console.
- **A backend-dependent feature is unavailable:** Check the relevant Cloudflare Worker deployment and its configuration; the static server alone is not enough.
- **Large all-time leaderboards:** The current implementation reads historical Firestore records in the browser; consult the leaderboard README before changing query behavior.
- **Homepage configuration:** The repository currently contains `index.htm` and `test.html`. The final production entry point has not yet been confirmed. Coordinate any routing or entry-file changes with the project maintainers.

## Handoff notes

- Keep one README per major game or feature and update it in the same pull request as functional changes.
- Avoid changing a teammate's game logic, rules, scoring formula, UI, or build process while updating documentation.
- Verify Firestore rules, indexes, and Worker permissions before changing shared data contracts.
- **Shared-feature documentation:** [Authentication](auth/README.md) · [Scoring / Share Score](games/shared/README.md) · [Leaderboard](leaderboard/README.md) · [Referrals](referrals/README.md) · [Admin dashboard](admin/README.md) · [Analytics](analytics/README.md).
- **Backend documentation:** [Referral Worker](cloudflare/gg-referral-worker/README.md) · [Avatar Worker](cloudflare/gg-avatar-worker/README.md).
- **Existing game documentation (maintained by game contributors):** [Arrange Shloka](games/02-arrange/README.md) · [Suutram](games/04-letterLink/README.md) · [Word Scramble](games/06-wordScramble/README.md).

**Documentation template:** [docs/README-TEMPLATE.md](docs/README-TEMPLATE.md). Game owners can use it for their own READMEs.

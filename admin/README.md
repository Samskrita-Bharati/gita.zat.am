# GG Admin Dashboard

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `admin/`  
**Live page or entry point:** [Admin Dashboard](https://gg.zat.am/admin/)

## Overview

The admin dashboard gives authorized GG administrators a view of community participation, recent game visits, scores, game activity and streaks. Its reports are calculated from **GG Firestore**, not Google Analytics, and access is checked using the user's Firebase account record.

## Main features

- Reporting periods for the last 7, 30 and 90 days.
- Player counts, recent signups, activity and streak-based lists.
- Game visits, attempted scores, per-game summaries and recent results.
- Access validation against `users/{uid}/private/account.isAdmin === true`.
- Partial error reporting so one failed Firestore query doesn't hide all reports.

## How it works

1. The page initially hides all dashboard data and verifies the signed-in Firebase account.
2. It reads the account record directly from Firestore and only displays reports if `isAdmin` is true.
3. It fetches relevant `public` profile documents, game visits and monthly Global leaderboard records.
4. Pure utilities summarize attempts and visits; the page renders overview charts/lists.
5. It monitors the admin role and hides the dashboard if authorization is revoked or cannot be confirmed.

## Run locally

**Prerequisites:** HTTP server, Firebase network access, and an explicitly authorized administrator test account.

```bash
python3 -m http.server 8000
```

Visit `http://localhost:8000/admin/`. Test the read-only reporting views with approved data. Do not test destructive score resets on live project records.

**Expected result:** Authorized admins see Firestore reports; regular users see an access message and no report data.

## Important files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Admin dashboard markup |
| [css/dashboard.css](css/dashboard.css) | Dashboard layout and responsiveness |
| [js/dashboard.js](js/dashboard.js) | Access check, Firestore queries, report rendering |
| [js/analytics-utils.mjs](js/analytics-utils.mjs) | Pure month/date/game aggregation helpers |
| [../analytics/game-visits.js](../analytics/game-visits.js) | Game visit recording used by reports |
| [../firestore.indexes.json](../firestore.indexes.json) | Required query indexes |

## Dependencies and shared integrations

- **Authentication:** Firebase Auth plus server-fetched Firestore account role; not merely a hidden button.
- **Firebase / data:** `users/*/public/profile`, `users/{uid}/private/account`, `gameVisits`, and Global leaderboard monthly history.
- **Shared modules:** [analytics game visits](../analytics/README.md), [game scores](../games/shared/README.md), and the game catalog from [app.js](../app.js).
- **Other libraries / APIs:** Firestore browser SDK. GA4 data is viewed in Google Analytics separately.

**Configuration:** Firestore indexes and security rules must match the queries. The dashboard does not grant `isAdmin`; administrator assignment requires approved privileged access.

## Testing

### Automated tests

```bash
node --test tests/dashboard-data.test.mjs
```

### Manual checks

- [ ] Signed-out users are redirected to login.
- [ ] Regular users never see protected report content.
- [ ] Administrators see counts, game metrics and scores for each period.
- [ ] Streak and recently active lists show appropriate data.
- [ ] Query errors show partial-report warnings without revealing stale data.
- [ ] Mobile layout and role revocation behavior work as intended.

## Known issues and troubleshooting

- **Missing report section:** Check the browser console for Firestore permission/index errors.
- **High visit volume:** Visit total may be exact while charts/game breakdowns use only the newest 1,200 visit records, as explicitly noted in the dashboard.
- **No recent scores:** Check Global monthly history and the selected date range, not GA4.

## Handoff notes

Treat the administrator interface as security-sensitive. Keep security rules and role checks aligned, and don't make private user account fields generally readable to simplify charts. The current dashboard intentionally reports GG Firestore information rather than GA4 traffic metrics.

**Related docs:** [Project](../README.md) · [Analytics](../analytics/README.md) · [Authentication](../auth/README.md) · [Leaderboard](../leaderboard/README.md).

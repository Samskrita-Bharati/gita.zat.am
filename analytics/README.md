# GG Website Analytics and Game Visits

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `analytics/`  
**Live page or entry point:** Passive tracking on GG pages; no standalone public UI

## Overview

GG has **two different analytics paths**: Google Analytics 4 (GA4) for website traffic, and authenticated game-visit records in Firestore for the GG admin dashboard. Keeping these independent makes it possible to change the GA4 web property without changing Firebase authentication, Firestore, scores or the dashboard's internal reporting.

## Main features

- One centrally configured Google tag with duplicate-initialization protection.
- GA4 page views and supported enhanced-measurement events.
- Optional custom site events through `trackSiteEvent()`.
- Authenticated game visits saved to Firestore, limited to one visit per user/game/browser tab within 30 minutes when session storage is available.
- A `game_page_visit` GA4 event after a successful Firestore visit write.

## How it works

1. `site-analytics.js` imports the measurement ID and enabled flag from `config.js`.
2. The shared navbar/Firebase initialization import the site module. A global marker prevents loading a second Google tag on the same page.
3. On supported game pages, `game-visits.js` checks Firebase authentication and identifies the game ID from the URL path.
4. It writes a visit to `gameVisits` in Firestore (subject to the 30-minute tab throttle) and then sends a GA4 event.
5. The GG admin dashboard summarizes Firestore visits independently from Google Analytics reporting.

## Run locally

**Prerequisites:** Browser, HTTP server, network access, and an authenticated Firebase test user for game-visit writes.

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/test.html` and navigate to a game. GA4 events, if enabled, may be collected from local visits; use a test property or approved debugging method to avoid polluting production reporting.

**Expected result:** The Google tag initializes once per page and a verified user's eligible game visit can be recorded for Firestore reporting.

## Important files

| File | Purpose |
| --- | --- |
| [config.js](config.js) | `GA_MEASUREMENT_ID` and `GA_ENABLED` |
| [site-analytics.js](site-analytics.js) | One Google tag and custom event helper |
| [game-visits.js](game-visits.js) | Throttled Firestore visit tracking and GA4 event |
| [../admin/js/dashboard.js](../admin/js/dashboard.js) | Firestore-only dashboard reporting |
| [../auth/api/firebase-config.js](../auth/api/firebase-config.js) | Existing Firebase setup; imports site Analytics |

## Dependencies and shared integrations

- **Authentication:** Firebase Auth is used to filter game visit writes to verified signed-in players.
- **Firebase / data:** `gameVisits` records are separate from GA4 events.
- **Shared modules:** Shared navbar loads analytics; admin dashboard reads Firestore visits.
- **Other libraries / APIs:** Google tag (`gtag.js`) and GA4; Firestore browser SDK.

**Configuration:** Update the new GA4 Web stream's measurement ID only in `analytics/config.js`, not the Firebase project settings. `GA_ENABLED` can disable site tracking. Follow the project's privacy/consent policy; do not add multiple copies of the Google tag or disclose private user data in events.

## Testing

### Automated tests

No dedicated analytics-only automated test is present in this repository snapshot.

### Manual checks

- [ ] Only one GG Analytics tag is loaded per page.
- [ ] GA4 Realtime/DebugView shows an expected visit when tracking is enabled.
- [ ] Auth and Firestore work even if Google Analytics is blocked or disabled.
- [ ] Verified game visits are throttled appropriately; signed-out visits are not written.
- [ ] Admin dashboard reads Firestore `gameVisits`, not GA4.
- [ ] The production consent/privacy requirements are reviewed before release.

## Known issues and troubleshooting

- **GA4 shows no data:** Check `GA_ENABLED`, measurement ID, tag-network requests and browser tracking blockers; reports may not update instantly.
- **Admin visit count differs from GA4:** The sources and eligibility rules intentionally differ; they are not interchangeable metrics.
- **Game visits absent:** Check authentication, Firestore rules, eligible game path and the per-tab throttle.

## Handoff notes

Changing the GA4 measurement ID should not require migrating Firebase or updating game scores. Keep the duplicate-tag protection and test event names intact. Review consent/privacy settings with the project owner before adding new analytics events.

**Related docs:** [Project](../README.md) · [Admin](../admin/README.md) · [Authentication](../auth/README.md).

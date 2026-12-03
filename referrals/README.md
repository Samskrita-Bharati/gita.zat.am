# GG Referral System

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `referrals/`  
**Live page or entry point:** [Invite Friends](https://gg.zat.am/referrals/) · [Referral Leaderboard](https://gg.zat.am/leaderboard/?view=referrals)

## Overview

The referral system lets verified GG users invite friends through unique links and see how many eligible new accounts they referred. Referral counts are independent of game scores and do not modify game-scoring calculations. All privileged referral writes happen through a Cloudflare Worker, not from browser Firebase code.

## Main features

- Invite Friends screen with a referral link, copy/share options, and account status.
- Referral code attribution stored locally for up to 30 days, using the first valid code.
- New-account claims and verified-account confirmation handled by the Worker.
- One eligible confirmed referral credit per invited account; self-referrals are rejected.
- A separate top-referrers leaderboard and personal referral count.

## How it works

1. A verified user opens Invite Friends and requests a referral code from the Worker.
2. The link points to GG signup with a `?ref=` code. The client remembers the first valid code temporarily.
3. A newly created account can submit a pending claim; the backend checks account eligibility independently.
4. After email verification (or verified Google sign-in), the Worker confirms an eligible claim and updates referral statistics transactionally.
5. The referral tab reads results from the Worker; game scores remain unchanged.

## Run locally

**Prerequisites:** Static HTTP server, Firebase test account, and access to the separately deployed referral Worker. Start the site from the repository root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/referrals/`. The production Worker only permits configured origins. A site served at `localhost` needs explicit, temporary testing permission on the Worker; do not assume it is enabled.

**Expected result:** An authenticated user can view their referral status and invite link when the Worker is configured and reachable. Do not create fake accounts or perform a real referral-count test without authorization.

## Important files

| File | Purpose |
| --- | --- |
| [index.html](index.html), [referrals.css](referrals.css) | Invite Friends UI and styles |
| [invite.js](invite.js) | Page actions, share/link buttons, status display |
| [referral-client.js](referral-client.js) | URL attribution, Firebase ID-token API calls and short-term cache |
| [config.js](config.js) | Worker endpoint and referral link origin |
| [../leaderboard/referral-tab.js](../leaderboard/referral-tab.js) | Referral leaderboard inside the rankings page |
| [../cloudflare/gg-referral-worker/](../cloudflare/gg-referral-worker/) | Trusted Worker backend |

## Dependencies and shared integrations

- **Authentication:** Verified Firebase accounts; login and signup integrate claim/confirmation hooks.
- **Firebase / data:** `referralCodes`, `referralClaims`, and `referralStats` are **not** browser-writable; the Worker uses privileged Firestore access.
- **Shared modules:** [Authentication](../auth/README.md) and [Leaderboard](../leaderboard/README.md).
- **Other libraries / APIs:** Cloudflare Worker (HTTPS), Firebase Auth identity verification, and Firestore REST API.

**Configuration:** Public Worker URL in `config.js`. Secrets, service-account JSON, and Google API credentials for server permissions must remain in Worker secrets, not this directory. See [Worker setup](../cloudflare/gg-referral-worker/README.md).

## Testing

### Automated tests

```bash
node --test tests/referrals.test.mjs
```

For backend contract tests, see the Worker README.

### Manual checks

- [ ] A verified user can obtain and copy a valid invitation link.
- [ ] An invalid code does not alter attribution.
- [ ] Signup/login still work if the referral Worker is unavailable.
- [ ] A pending referral does not count until the Worker confirms eligibility.
- [ ] Counts update only once and referral rankings stay separate from scores.
- [ ] The invite page and leaderboard display correctly on mobile.

## Known issues and troubleshooting

- **No invitation link:** Check login status, Worker deployment, configured API origin and network errors.
- **Referral not counted:** Check account eligibility, verification and Worker confirmation; never increment `referralStats` directly from browser code.
- **Local CORS issue:** Coordinate temporary testing settings with Worker administrators, and disable `ALLOW_LOCALHOST` after testing if it was enabled.
- **Known automated-test mismatch:** `tests/referrals.test.mjs` currently expects `workerConfigured()` to be false, but the production Worker URL is configured in `referrals/config.js`; that assertion fails against this snapshot. Update the test expectation in a separate, approved test change.

## Handoff notes

Do not change claim eligibility or Firestore permissions to simplify testing. Referrals must remain a trusted backend operation. The referral leaderboard is a distinct feature; no referral reward is added to existing game scores.

**Related docs:** [Project](../README.md) · [Referral Worker](../cloudflare/gg-referral-worker/README.md) · [Leaderboard](../leaderboard/README.md).

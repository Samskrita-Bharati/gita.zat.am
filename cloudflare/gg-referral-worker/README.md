# GG Referral Worker

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `cloudflare/gg-referral-worker/`  
**Live page or entry point:** API used by [GG Invite Friends](../../referrals/README.md)

## Overview

This Cloudflare Worker is the trusted backend for GG's referral program. It checks Firebase ID tokens and account eligibility, creates codes, stores claims, confirms verified new users, and serves referral rankings. Browser clients have no direct Firestore write access to referral collections.

## Main features

- Authenticated `/api/me`, `/api/code`, `/api/claim`, `/api/confirm`, and `/api/leaderboard` routes.
- Backend validation of newly created accounts, account verification and self-referral rules.
- Firestore REST access using a server-side Google service account and transactions.
- Origin allow-list and cached leaderboard responses.
- No Firebase Cloud Functions required for the GG Spark project.

## How it works

1. The browser sends a Firebase ID token in an `Authorization: Bearer` header.
2. The Worker verifies it through Firebase Identity Toolkit.
3. For write operations, the Worker obtains a Google OAuth access token from its private service-account credential and uses Firestore REST transactions/commits.
4. It returns only status, invitation information, or ranked referral counts to authorized callers.

**API routes:** `GET /api/me` (status), `POST /api/code` (create/reuse code), `POST /api/claim` (pending claim), `POST /api/confirm` (verify/credit), and `GET /api/leaderboard` (ranking).

## Run locally

**Prerequisites:** Node.js/npm, Wrangler/Cloudflare access, and properly configured test secrets. From this Worker directory:

```bash
cd cloudflare/gg-referral-worker
npm ci
npm test
npm run dev
```

To deploy with approved credentials:

```bash
npm run deploy
```

**Expected result:** Wrangler starts the API for testing; deployment requires valid Cloudflare access and Worker secrets. A standalone Worker does not host the GG HTML pages.

## Important files

| File | Purpose |
| --- | --- |
| [src/index.js](src/index.js) | Request routing, Firebase/Firestore APIs and claim logic |
| [src/referral-model.mjs](src/referral-model.mjs) | Pure validation, eligibility and ranking helpers |
| [src/referral-model.test.mjs](src/referral-model.test.mjs) | Model regression tests |
| [src/worker-contract.test.mjs](src/worker-contract.test.mjs) | Worker contract checks |
| [wrangler.toml](wrangler.toml) | Public Worker name, compatibility date and configuration keys |
| [../../referrals/config.js](../../referrals/config.js) | Browser Worker endpoint setting |

## Dependencies and shared integrations

- **Authentication:** Firebase Auth ID tokens and Identity Toolkit account lookup.
- **Firebase / data:** `referralCodes`, `referralClaims`, and `referralStats` in GG Firestore, restricted from browser access by [rules](../../firestore.rules).
- **Shared modules:** [Referral browser client](../../referrals/referral-client.js) and [Referral Leaderboard](../../leaderboard/referral-tab.js).
- **Other libraries / APIs:** Cloudflare Workers, Wrangler, Google OAuth service-account authorization and Firestore REST.

**Configuration:** Wrangler variables: `FIREBASE_PROJECT_ID`, `FIREBASE_WEB_API_KEY`, `ALLOWED_ORIGIN`. The private JSON credential must be configured as a **Worker secret named `SERVICE_ACCOUNT_JSON`** using `npx wrangler secret put SERVICE_ACCOUNT_JSON`. Do **not** commit the JSON. `ALLOW_LOCALHOST=1`, if used for local tests, must be removed/disabled afterward. The service account needs appropriately scoped Firestore IAM permissions; do not grant broad permissions unnecessarily.

## Testing

### Automated tests

```bash
cd cloudflare/gg-referral-worker
npm test
```

### Manual checks

- [ ] Unauthenticated requests do not return private referral data.
- [ ] A verified user can retrieve or create a referral code.
- [ ] Invalid, self, existing-account and duplicate referral claims do not earn extra credit.
- [ ] Pending claims become confirmed only after account verification.
- [ ] Referral ranking shows counts without touching score records.
- [ ] Production CORS disallows unapproved origins.

## Known issues and troubleshooting

- **401/403 response:** Check the Firebase ID token, account verification and claim eligibility.
- **Backend setup error:** Verify Worker variables, service-account secret and matching Firebase project.
- **CORS in local browser:** An origin is not automatically trusted; use temporary local settings only when authorized.
- **Credential safety:** Rotate a credential immediately if exposed; do not paste secret JSON into tickets, documentation or chat.

## Handoff notes

Review API authorization, Firestore transactions and tests before changing referral counts. Keep this Worker isolated from shared game scoring and from the avatar upload Worker. Do not include production credentials in Git or example commands.

**Related docs:** [Project](../../README.md) · [Referrals](../../referrals/README.md).

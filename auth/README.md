# GG Authentication and User Profiles

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `auth/`  
**Live page or entry point:** [Login](https://gg.zat.am/auth/login.html) · [Signup](https://gg.zat.am/auth/signup.html)

## Overview

Authentication connects GG to its separate Firebase project (`gg-zatam`). It supports account creation, sign-in, verification, password recovery, profile preferences, avatar selection/upload, and access checks for protected game pages. Auth-related integration is also used by the shared navbar, leaderboard, and referral flow.

## Main features

- Email/password signup with verification emails and Google Sign-In.
- Login, logout, password reset, password change, and account/profile creation or recovery.
- Personal profile fields, preferences, profile-picture upload/editing, and a streak displayed in the navbar.
- Safe same-origin return links after login; protected pages hide content until verification.
- Nested Firestore user records; the browser cannot grant itself administrator access.

## How it works

1. A user creates an account or logs in using [auth-api.js](api/auth-api.js) and Firebase Authentication.
2. Account data is saved under `users/{uid}/private/account`; the public profile is under `users/{uid}/public/profile`.
3. An email/password user must verify their address before protected pages are shown. Google sign-in is handled through Firebase.
4. [auth-guard.js](../games/shared/auth-guard.js) runs on protected pages; it waits for initial auth state, adds `gg-authenticated` for permitted visitors, or redirects to login with a safe return path.
5. The profile page edits account fields and avatar choice. Custom photo uploads use a separately deployed Cloudflare Worker and Cloudinary.
6. [streak.js](api/streak.js) updates the navbar streak based on the previous day's scheduled shloka completion.

## Run locally

**Prerequisites:** Browser, an HTTP server, network access to Firebase, and an authorized test account. From the repository root:

```bash
python3 -m http.server 8000
```

Visit `http://localhost:8000/auth/login.html` or `http://localhost:8000/auth/signup.html`. If a local Firebase operation fails, check Firebase Authentication's authorized domains, browser errors, and Firestore rules rather than disabling the guard.

**Expected result:** Sign-in, verification messaging, and profile routing behave normally. A signed-out visit to a protected game returns to login; after a valid login, the permitted redirect goes back to that game.

## Important files

| File | Purpose |
| --- | --- |
| [api/firebase-config.js](api/firebase-config.js) | Initializes Firebase Auth/Firestore and loads site analytics |
| [api/auth-api.js](api/auth-api.js) | Sign-in and profile/prefs API helpers |
| [api/streak.js](api/streak.js) | Reads shloka completion progress and updates the profile streak |
| [js/signup.js](js/signup.js), [js/login.js](js/login.js) | Signup, verification, Google login and referral integration |
| [js/safe-redirect.js](js/safe-redirect.js) | Restricts return destinations to permitted same-origin paths |
| [js/profile.js](js/profile.js), [js/preferences.js](js/preferences.js) | Profile and preference UI |
| [js/reset.js](js/reset.js) | Password-reset form |
| [js/avatar-upload.js](js/avatar-upload.js), [js/avatar-state.js](js/avatar-state.js), [js/avatar-config.js](js/avatar-config.js) | Avatar editor, state and upload endpoint |
| [../games/shared/auth-guard.js](../games/shared/auth-guard.js) | Shared protected-page check |
| [../navbar/navbar-auth.js](../navbar/navbar-auth.js) | Sign-in state displayed in the shared navigation |

## Dependencies and shared integrations

- **Authentication:** Firebase Auth (CDN SDK 12.8.0 as currently referenced in code).
- **Firebase / data:** Firestore `users/{uid}/private/account` and `users/{uid}/public/profile`; profile includes display name, preferences, location and avatar state.
- **Shared modules:** Protected game pages, leaderboard, profile UI, navbar, and referral signup/login hooks.
- **Other libraries / APIs:** Cloudflare avatar Worker and Cloudinary for custom pictures; see [avatar Worker documentation](../cloudflare/gg-avatar-worker/README.md).

**Configuration:** Firebase browser configuration lives in `api/firebase-config.js`; avatar URL in `js/avatar-config.js`. Never put Cloudinary API secrets or Firebase service-account credentials in browser files. Admin privileges are enforced by Firestore rules and server-validated role data, not a hidden button.

## Testing

### Automated tests

From the repository root:

```bash
node --test tests/auth-flow-regression.test.mjs tests/auth-page-flow.test.mjs tests/safe-redirect.test.mjs tests/avatar-state.test.mjs
```

These are repository regression checks; they do not replace a real Firebase login test.

### Manual checks

- [ ] Email signup, verification and resending verification work.
- [ ] Google login and regular login create or reuse the correct Firestore profile.
- [ ] Signed-out/unverified users cannot view a protected game normally.
- [ ] After login, the safe redirect opens the intended game.
- [ ] Profile name, preferences, password controls, and avatar state behave correctly.
- [ ] Logout updates the navbar and protected-page state.
- [ ] Mobile layout and browser console are checked.

## Known issues and troubleshooting

- **Protected game appears blank:** Check the browser console, network, Firebase domain permissions, and the shared guard import path. The HTML intentionally stays hidden until the guard succeeds.
- **Avatar upload fails:** Check the Worker URL and allowed origin; this is a separate service and not Firebase Storage.
- **Firestore permission denied:** Review [firestore.rules](../firestore.rules) and nested user-document paths; do not loosen production rules to bypass failures.
- **Security boundary:** The HTML guard prevents normal unauthorized navigation but does not make public GitHub Pages source files private.

## Handoff notes

Keep the signup, verification, referral, profile-document, and redirect contracts coordinated; a change to one can affect the others. Test the complete flow before changing the shared auth guard. Role changes must be performed through authorized administration, never by allowing browser clients to set `isAdmin`.

**Related docs:** [Project](../README.md) · [Referrals](../referrals/README.md) · [Avatar backend](../cloudflare/gg-avatar-worker/README.md).

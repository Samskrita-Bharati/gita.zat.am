# GG Profile Avatar Upload Worker

**Maintainer:** Muhammad Arham (shared-system documentation)  
**Status:** Active  
**Location:** `cloudflare/gg-avatar-worker/`  
**Live page or entry point:** Profile-photo API used by [GG Profile](../../auth/profile.html)

## Overview

The avatar Worker supports profile-picture uploads without exposing Cloudinary credentials in the browser. Users crop an image in the profile editor, send a JPEG with a Firebase ID token, and receive an HTTPS image URL after server-side validation and upload.

## Main features

- Authenticates uploaded images against verified GG Firebase accounts.
- Restricts accepted request origins and validates JPEG size and file markers.
- Uploads photos to a GG-specific Cloudinary namespace with signed server requests.
- Uses best-effort per-user throttling; the code also supports an optional Cloudflare limiter, but its binding name must match deployment configuration.
- Works with profile-avatar state (default, Google, or custom picture).

## How it works

1. [avatar-upload.js](../../auth/js/avatar-upload.js) prepares a cropped JPEG and sends it to the Worker with the current user's Firebase ID token.
2. The Worker validates CORS origin, Firebase account, image size/type and rate limits.
3. It signs a Cloudinary upload on the server and returns the public HTTPS image URL.
4. The browser saves the resulting avatar selection to the user's profile data; the app also attempts to sync the Firebase Auth profile photo.

## Run locally

**Prerequisites:** A Cloudflare/Wrangler deployment environment and authorized test secrets. This Worker has no `package.json` in the uploaded source and declares no npm runtime dependencies. From the repository root, with Wrangler available:

```bash
npx wrangler dev --config cloudflare/gg-avatar-worker/wrangler.jsonc
```

Deployment, if authorized:

```bash
npx wrangler deploy --config cloudflare/gg-avatar-worker/wrangler.jsonc
```

**Expected result:** An API is available for authorized profile uploads when the correct secret configuration is supplied. Do not test against production credentials casually.

## Important files

| File | Purpose |
| --- | --- |
| [worker.js](worker.js) | Firebase token checks, JPEG validation, Cloudinary upload and HTTP API |
| [wrangler.jsonc](wrangler.jsonc) | Worker settings, CORS allow-list and rate-limit binding |
| [../../auth/js/avatar-upload.js](../../auth/js/avatar-upload.js) | Browser crop/edit/upload UI |
| [../../auth/js/avatar-config.js](../../auth/js/avatar-config.js) | Public upload endpoint URL |
| [../../auth/js/avatar-state.js](../../auth/js/avatar-state.js) | Client-side avatar state decisions |

## Dependencies and shared integrations

- **Authentication:** Verified Firebase Auth user via ID-token lookup.
- **Firebase / data:** A user's public profile and Auth photo URL are managed by the client after successful upload.
- **Shared modules:** [Authentication and profiles](../../auth/README.md).
- **Other libraries / APIs:** Cloudflare Workers, Cloudinary signed image-upload API and browser image editor.

**Configuration:** Worker variables include `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `FIREBASE_WEB_API_KEY`, and `ALLOWED_ORIGINS`; **`CLOUDINARY_API_SECRET` must be stored as a secret**. The API key/cloud name can be configured as appropriate for the deployment but never include the API secret in a browser file. Keep local origin allowances narrow.

## Testing

### Automated tests

Repository avatar regression checks:

```bash
node --test tests/avatar-worker.test.mjs tests/avatar-state.test.mjs
```

### Manual checks

- [ ] Signed-out or unverified users cannot upload.
- [ ] JPEGs larger than the configured limit are rejected.
- [ ] Valid cropped photos receive a Cloudinary HTTPS URL.
- [ ] Profile photo choices persist and navbar display updates.
- [ ] Unapproved origins are rejected and rate limits apply.

## Known issues and troubleshooting

- **Upload unavailable:** Check the API endpoint, Cloudflare deployment, allowed origin and Worker secrets.
- **Unexpected photo or broken URL:** Check profile avatar-state fields and that the response URL uses `res.cloudinary.com`.
- **Rate limits:** `worker.js` checks the optional binding `AVATAR_RATE_LIMIT`, while the uploaded `wrangler.jsonc` declares `AVATAR_RATE_LIMITER`. Until these names are aligned by the Worker owner, do not assume the Cloudflare binding is active. The in-memory per-isolate limiter still runs.

## Handoff notes

This Worker is separate from the referral Worker and must not be replaced with that backend. Keep credentials private, follow the image-size contract, and coordinate profile-field changes with auth/profile maintainers.

**Related docs:** [Project](../../README.md) · [Authentication](../../auth/README.md).

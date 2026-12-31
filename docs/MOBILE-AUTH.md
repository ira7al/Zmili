# Zmili native mobile authentication

## Protocol

- Native client: Expo SDK 58 / React Native 0.88.
- Provider: existing GitHub OAuth App and existing web callback `/callback/github`; no new OAuth client or provider scope is required.
- Provider scope remains `read:user`.
- Native redirect is an exact allow-listed `zmili://auth/callback`; no caller-supplied arbitrary redirect is accepted.
- Authorization state: 256-bit random OAuth state stored hashed in D1, plus Secure/HttpOnly/SameSite=Lax browser cookie, ten-minute flow expiry.
- PKCE: app-generated verifier and S256 challenge. The Worker stores the challenge and checks the verifier during code exchange.
- Native callback code: 256-bit random, hashed at rest, 60-second expiry, and consumed by one conditional `DELETE ... RETURNING` operation. Invalid verifier/state does not consume it.
- App session: 256-bit opaque Bearer token, SHA-256 hash stored in D1, 30-day expiry, immediate revocation. Only the app session is stored in SecureStore/Android Keystore/iOS Keychain; GitHub provider access token and client secret never enter the app.
- All existing user-owned routes use the same server-authenticated GitHub identity and tenant scoping. Native Bearer mutations may omit browser Origin, but if Origin is present it must match the request origin. Cookie-based browser writes retain their same-origin requirement.
- D1 schema is created idempotently by the Worker; no existing tables or user data are modified or deleted.

## API

| Endpoint | Method | Purpose |
|---|---|---|
| `/mobile/auth/start` | GET | Validate app state, S256 challenge and fixed deep link; begin GitHub OAuth |
| `/callback/github` | GET | Existing provider callback; detects a pending native flow and returns a one-time deep link code |
| `/mobile/auth/exchange` | POST | Consume code + PKCE verifier + app state; issue opaque Bearer session |
| `/mobile/auth/me` | GET | Verify current mobile session |
| `/mobile/auth/revoke` | POST | Revoke current mobile session |

## Safety boundaries

- No GitHub OAuth or GitHub App permission was expanded in this slice.
- GitHub App repository operations retain their current installation scopes and fail closed when a requested scope is unavailable.
- No provider tokens, passwords, or secrets are included in mobile bundle, AsyncStorage, logs or repository source.
- No production database migration is manually applied; schema setup is additive and idempotent.
- Existing Web OAuth cookies and logout behavior are preserved.
- The Expo app uses the existing Android package/bundle identifier. A release build must use the original production signing certificate. Do not generate a new key or publish an APK before verifying upgrade compatibility.

## Verification

`tests/mobile-auth-pkce.test.mjs` exercises OAuth state, callback cookie binding, PKCE, one-time code consumption/replay rejection, token hashing, session restore/revocation, same-origin checks, and cross-tenant memory isolation. The Mobile Validation workflow runs Expo dependency alignment, TypeScript, Expo Doctor, and Android/iOS bundle exports.

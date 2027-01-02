# Zmili Mobile — Expo / React Native

This is the native Android/iOS client for the existing Zmili Cloudflare Worker. It uses the same application identity as the existing Android package: `online.irahal.zmili`.

The native client follows the official ZMILI identity: purple `#171043`, coral `#ff7a8a`, mint `#6ff2c8`, lilac `#a99bff`, and Alexandria typography. Arabic RTL and English LTR are switchable, as are light and dark themes. Theme/language preferences are stored locally in SecureStore; they are not account secrets.

## Authentication design

1. The app creates an unpredictable state and a PKCE verifier/challenge.
2. The system browser opens `/mobile/auth/start`; the Worker validates the fixed `zmili://auth/callback` redirect and stores a ten-minute OAuth flow.
3. GitHub returns to the already-registered web callback `/callback/github`. The Worker validates the HttpOnly state cookie, exchanges the GitHub code server-side, and redirects to the app with a 60-second, one-time code.
4. The app exchanges that code plus its PKCE verifier. The Worker atomically consumes the code and issues a random 30-day opaque Bearer session.
5. The app stores only the Zmili session in Android Keystore/iOS Keychain through `expo-secure-store`. GitHub access tokens and client secrets never enter the app.
6. Every API request sends the Bearer session. The server hashes it before lookup; `/mobile/auth/revoke` revokes it immediately. Expired/revoked sessions fail closed.

The GitHub OAuth scope remains `read:user`; this mobile sign-in does not widen GitHub OAuth or GitHub App permissions. GitHub App repository operations continue to use the existing installation and its configured scopes.

## Run locally

```bash
cd mobile
npm install
npx expo install --check
npx expo start
```

Build a development/preview binary with EAS only after configuring the project in the intended Expo account. Do not put signing credentials in this repository.

## Release identity

The Android package and iOS bundle identifier are both `online.irahal.zmili`. Before replacing/upgrading an installed production APK, verify the original release certificate fingerprint and package identity. Never generate a replacement signing key. The current legacy APK workflow remains a WebView wrapper and is not replaced by this Expo project until a production-signed candidate is built and verified with the original key.

## Current scope

The first native slice provides GitHub sign-in, secure session restore/revocation and a live dashboard summary sourced from the existing agent, approval, memory and integration APIs. The official visual system, Alexandria font, RTL/LTR switch, light/dark theme and reduced-motion support are now part of this slice. Further feature screens and real-device acceptance remain staged work.

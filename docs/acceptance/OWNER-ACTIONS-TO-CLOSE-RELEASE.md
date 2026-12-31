# Owner actions to close Zmili release acceptance

GitLab is intentionally excluded from this release checkpoint. The remaining owner actions are limited to protected credentials, real-user acceptance, and device-only verification.

All GitHub Actions workflow YAML files are linted by Worker Validation before merge, including the release candidate workflow.

## 1. Configure the protected GitHub production environment

Open: https://github.com/ira7al/Zmili/settings/environments

Create or open an environment named `production`. Enable required reviewers if available.

Add these environment values for the source-attested Worker deployment:

- Variable: `CLOUDFLARE_ACCOUNT_ID` — the account ID shown in Cloudflare.
- Secret: `CLOUDFLARE_API_TOKEN` — a narrowly scoped token with Workers Scripts Write permission for the intended Cloudflare account only.

Do not paste either value into an issue, pull request, source file, or chat.

## 2. Run the source-attested production deployment

Open: https://github.com/ira7al/Zmili/actions/workflows/deploy-production.yml

- Select branch `main`.
- Choose `deploy` for the `confirm_production` input.
- Start the workflow and approve the protected environment if GitHub requests it.
- Wait for all steps to finish. The workflow verifies the deployed commit marker, run ID, 100% traffic, and public/protected route smoke tests.
- If any step fails, do not retry by manually deploying with Wrangler; share the failed run link for diagnosis.

## 3. Prepare an APK signed by the existing production key

Only do this if the original production Android signing keystore is available. Do not create or substitute a debug key.

In the same protected `production` environment, add:

- Secret `ANDROID_KEYSTORE_BASE64` — base64 encoding of the original release keystore file.
- Secret `ANDROID_KEYSTORE_PASSWORD`.
- Secret `ANDROID_KEY_ALIAS`.
- Secret `ANDROID_KEY_PASSWORD`.
- Variable `EXPECTED_SIGNING_CERT_SHA256` — SHA-256 fingerprint of the certificate used by the already-published Zmili APK.

The candidate workflow refuses to build if the certificate fingerprint does not match. It creates a short-lived GitHub Actions artifact only; it does not publish to Google Play.

After PR #156 is merged, open: https://github.com/ira7al/Zmili/actions/workflows/apk-production-candidate.yml

Run it from `main` with a version code higher than the currently installed APK and the intended version name. Download the artifact only after signature verification passes. Install it over the existing app on a test device to verify upgrade compatibility before any store release.

## 4. Optional: enable live multi-agent analysis

The Command Center team runner is text-only and does not execute tools or change files. It stays disabled while the AI privacy policy is in safe/mock mode. Only if you explicitly consent to sending task text to the configured AI provider, set the Worker variables `AI_ROUTER_MODE=live` and `AI_DATA_POLICY=allow_external` in the Cloudflare Worker settings. Do not change this if you want prompts to remain local/mock. The feature also requires at least one configured provider and is limited to five team runs per account per day.

## 5. Real-device acceptance

Open: https://zmili.irahal.online

Using the primary account:

- Open [Command Center](https://zmili.irahal.online/command-center) and create a workflow draft with two steps.
- Save it, reload the page, open it again, and delete it.
- Open the Multi-Agent Team tab, submit a harmless planning goal, and verify the coordinator summary and specialist artifacts appear in the history. This requires the optional live AI/privacy opt-in above; if it remains off, the team API should return its explicit safe-mode message without sending task data.
- Open the same account on another browser/device and confirm the saved draft appears.
- Sign out, sign back in, and verify the session behavior.
- Install/open the PWA, then test offline fallback and return online.
- If Telegram is enabled, send `/start`, then a normal text question, and confirm a real reply arrives. Do not send secrets or personal data.

Using a second account:

- Confirm it cannot see the first account's workflow drafts, memories, runs, or approvals.
- Confirm it cannot approve or delete another account's items.

Record the observed result and, if a test fails, share the exact failing screen or GitHub Actions run link. Never share tokens, passwords, keystore files, or backup codes.

## 6. Current boundaries

- Workflow drafts are stored; workflow execution is not enabled.
- The legacy APK workflow in `apk.yml` is debug-only and must not be installed as an upgrade. Use only `apk-production-candidate.yml` with the original release key and matching certificate fingerprint.
- Multi-agent coordinator/specialist analysis is implemented on main but requires the source-attested production deployment and real-account acceptance; it is text-only and does not execute tools or make changes.
- Telegram has no verified post-fix live reply yet.
- The Pinterest reference was not accessible, so exact visual parity is not certified.

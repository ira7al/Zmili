# Zmili production acceptance record — 2026-12-31

This file is an evidence ledger, not a declaration that the listed checks passed. Synthetic CI tests and direct GitHub connector actions must not be counted as owner-run production acceptance.

## Verified in this session
- [x] Confirmed repository access and current main commit.
- [x] Created an isolated test branch from the current main commit.
- [x] Created this harmless acceptance-record file on that branch.
- [ ] Open and review the PR in GitHub as repository owner.
- [ ] Exercise Zmili's own authenticated repository UI against a disposable test file and verify its branch/commit/PR results.

## Still requires real production/device evidence
- [ ] On Android Chrome: sign in, reload, confirm the same session, sign out, and confirm protected APIs reject the old session.
- [ ] With two independently authenticated GitHub accounts: create distinct memory markers and pending approvals; prove neither account can read or decide the other's records.
- [ ] Configure Telegram webhook from the owner session, send a private message to the bot, and verify an actual reply and deduplication of a repeated update.
- [ ] Install the PWA on Android Chrome; launch standalone; go offline and verify the safe offline fallback; reconnect and verify a new service-worker version activates without caching private API responses.
- [ ] Build and inspect a production APK using the original signing keystore and matching certificate; verify update compatibility. Do not generate a replacement key.
- [ ] Demonstrate coordinator-to-specialist task delegation with distinct persisted agent identities, bounded tool grants, handoff artifacts, shared scoped task context, and a final coordinator synthesis. UI role labels alone do not qualify.

## Evidence rules
- Attach timestamps, commit/build identifiers, sanitized screenshots or logs, and test account labels (never tokens, cookies, private keys, or raw personal data).
- A simulated test is labeled synthetic; it is not real-account acceptance.
- Current verified score: 65.0% (26/40). One unit was added for exact main-commit-to-Cloudflare-build/deployment provenance; all real-user/device acceptance items above remain open.

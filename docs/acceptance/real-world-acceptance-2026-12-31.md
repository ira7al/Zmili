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


## Latest verified production and implementation checkpoint — 2026-12-31 20:24 UTC

- PR #181 merged as `2bc2e9f6f063c47d62093a137b67c7f73b73afc2`. All four CI workflows passed; Cloudflare Build `3559c7e0-2d48-47aa-a270-156df178da82` succeeded from that exact commit and Worker 189 received 100% traffic. This adds Expo PKCE sign-in and revocable mobile sessions; Android device acceptance remains unchecked.
- PR #182 merged as `5834492d19453fd7b9a9137baa3a04af5720cdeb`. All four CI workflows passed; Cloudflare Build `48962909-a55a-43a5-90df-30ab8d03f0cd` succeeded from that exact commit and Worker 190 received 100% traffic. The private ActivityBridge RPC is present in Worker version metadata as a named handler.
- PR #183 merged as `3f1388a18e4e92a7eb909bb34dcff9d450f55b9b`. Agent Core and Worker Validation passed. Cloudflare Build `4a878a39-6592-4125-a68c-a141cf31de2f` succeeded from the exact commit and Worker 191 receives 100% traffic. This deployment is the existing smart-agent Worker only; the separate zmili-activity Worker is not yet deployed and /activity is not yet routed.
- Live OAuth checks: /login/github redirects to GitHub; the request carries callback https://zmili.irahal.online/callback/github; an intentionally invalid mobile PKCE start request returns HTTP 400 rather than 503; an incomplete callback returns a controlled redirect rather than 503. These do not prove a successful real user login or the saved callback value inside GitHub Developer Settings.
- Read-only D1 inspection found the latest eight ops_discovery_cycles records degraded with github_app_private_key_invalid and zero documents scanned/candidates/tasks. The secret binding exists, but the value cannot be imported as a valid RSA PEM/DER key. Owner must securely update GITHUB_APP_PRIVATE_KEY in Cloudflare. Never paste the PEM in chat, GitHub, Notion or logs. No secret value was read or changed by this audit.
- GitHub App Issues: read is still a separate permission. The activity code fails soft and reports permission_required; no App permission was expanded.
- The production workflow now contains a protected deploy-and-verify step for zmili-activity, but it has not been run. It requires owner dispatch/approval after the GitHub App key is fixed.
- Objective progress remains 65.0% (26/40). These merges and deployments do not close owner-run Android, two-account isolation, repository UI mutations, Telegram reply, PWA offline, production APK signing/update, or actual activity Worker acceptance.


## Verified production continuation — 2027-01-01 20:48 UTC

- [x] Protected source-attested production deployment completed successfully for main commit `5ce051bbf5e84c05df5535015f6590ba79442f68` (workflow run #53197168612, run 14).
- [x] Production deployment verified backup presence, additive migrations/schema preflight, both Worker deployments, source/version markers, 100% traffic and public/protected route smoke tests.
- [x] Cloudflare reports `smart-agent` version `c1b51059-f9dd-4c51-a8bb-44787b5181f0` and `zmili-activity` version `e535d0d7-7827-4fad-9a61-d00e01aca94c`, each at 100%. The private service binding and hourly activity cron are configured.
- [x] Read-only D1 verification shows recent five-minute repository-discovery cycles healthy (four documents scanned, five candidates found). Three latest hourly activity digests contain 16, 11 and 12 items, respectively.
- [ ] GitHub App Issues collection remains permission-gated: all three latest activity digests report `issues_status=permission_required`. No permission was widened by this continuation.
- [ ] Owner-run OAuth session persistence/reload/logout and old-session rejection.
- [ ] Zmili UI repository list, harmless branch/file edit and PR creation.
- [ ] Memory CRUD and two-account tenant isolation; approval lifecycle and cross-account denial.
- [ ] Real Telegram private-message reply and replay/deduplication.
- [ ] Android Chrome PWA install, standalone launch, offline fallback and update.
- [ ] Production APK signed with the original key and update compatibility; Android Expo sign-in/restore/revoke on device.

The production home and PWA manifest returned HTTP 200; unauthenticated dashboard routes redirected to GitHub sign-in. These checks do not constitute a completed owner OAuth session. Aggregate D1 counts are not acceptance evidence for CRUD, session persistence or tenant isolation. Objective progress remains **65.0% (26/40)** until real-user/device evidence is recorded.

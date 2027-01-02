# Phase 2 — Tenant isolation and security hardening

**Base:** Phase 1 acceptance baseline merged to `main`.  
**Scope:** additive response isolation headers and a regression test proving conversation ownership comes only from the authenticated session.

## Changes

- Add `Cross-Origin-Opener-Policy: same-origin-allow-popups` to separate unrelated browsing contexts while retaining the popup behavior commonly needed by OAuth flows.
- Add `Origin-Agent-Cluster: ?1` to request origin-keyed agent-cluster isolation from supporting browsers.
- Extend security-header tests to require both headers on public responses and OAuth redirects.
- Add a tenant-isolation regression test that supplies forged `uid`, `userId`, and `user_id` fields in a conversation write and proves the write remains scoped to the authenticated session UID.
- Run the conversation ownership regression suite in Worker Validation.

## Existing controls verified by the current test suite

- Session cookies are HttpOnly, Secure and SameSite=Lax; stored session identifiers are hashed.
- OAuth callback state is checked before provider token exchange.
- Memory, conversation, agent run, approval, tool-grant and audit data are owner-scoped in their query paths.
- Agent mutation routes reject cross-origin and missing-Origin requests before D1 access.
- Approval execution is single-use and bound to the owning user/run.

## Deliberate exclusions

- No CSP enforcement is introduced because the current UI contains inline scripts/styles and external assets; a policy must be inventoried and trialed in report-only mode before enforcement.
- No cookie-domain, SameSite, OAuth, Cloudflare Access, firewall, account-role, token, secret, or privacy-setting changes.
- No schema migration or production data change.
- This PR does not claim independent two-account live acceptance; that remains an owner-run check.

## Rollout and rollback

The new headers are additive and can be reverted by reverting the `security.js` change. Validate OAuth sign-in and popup behavior in production after the protected deployment completes. If a supported browser integration regresses, revert the header change through the same protected GitHub path.

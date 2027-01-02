# Guest Sessions — staging rollout gate

**Status: code reviewed by automated tests; staging deployment and database migration are not approved.**

## Current safety state

- Guest routes require `GUEST_SESSIONS_ENABLED=true`; the default is disabled.
- Guest AI requires a separate explicit feature gate, `GUEST_AI_ENABLED=true`, an external-data policy opt-in, and the global live-provider permission. Keep all guest AI gates disabled in staging.
- Guest sessions store only SHA-256 token hashes; bearer tokens are delivered in Secure, HttpOnly, SameSite=Strict cookies.
- Guest conversation rows are keyed to a guest session hash and do not use owner memory, authenticated conversations, owner tools or owner permissions.
- Same-origin checks and fail-closed IP/session quotas are required.

## Required staging rollout sequence

1. Add a staging-only D1 backup/export step and verify that the backup can be restored to an isolated temporary database. The current staging deploy workflow does not create a D1 backup or apply migrations.
2. Add a protected, staging-only migration workflow with a literal staging database ID allowlist. It must reject production IDs, require an explicit manual confirmation, record the source commit/run ID, and apply only additive migration 0009.
3. Verify the migration journal and the four guest tables plus indexes exist in staging D1. Do not write to production D1.
4. Deploy the guest code to staging with `GUEST_SESSIONS_ENABLED=false` and `GUEST_AI_ENABLED=false`. Keep `AI_ROUTER_MODE=mock` and `AI_DATA_POLICY=deny`.
5. Verify anonymous guest routes remain unavailable while the feature flag is false.
6. Enable guest sessions only in staging after review, then run create/chat/history/isolation/revocation/expiry/cleanup and IP/session quota end-to-end tests using synthetic guest sessions.
7. Confirm authenticated owner login, conversations, memory and tools remain isolated and unchanged. Verify guest requests never invoke tools.
8. Keep guest AI disabled. Live external AI requires a separate data-processing consent decision and separate acceptance.
9. Capture rollback evidence. Prefer disabling the guest feature flag first; do not drop guest tables as an emergency rollback. Retain the verified backup until acceptance is complete.

## Explicitly not authorized by this plan

- No production migration, deployment, flag activation, secret change, DNS change or traffic change.
- No live external AI calls.
- No merging or enabling the guest feature until the staging backup/restore, migration workflow and end-to-end acceptance gates above are complete.

# Guest Sessions — staging rollout gate

**Status: Staging backup and isolated restore verified; additive migration 0009 applied to Staging; guest code is still pending review/deployment. Guest sessions and guest AI remain disabled.**

## Verified staging evidence — 2027-01-02

- Source D1: `smart-agent-staging`, UUID `80a27d02-c786-45fb-a78f-20c2ba312d71`.
- Private R2 backup: `irahal-backups/zmili/staging/smart-agent-staging/2027-01-02/80a27d02-c786-45fb-a78f-20c2ba312d71-0000001a-00000000-00005154-3175b7daf3666fda51d8fffd4f48e80f.sql`.
- Restore attestation: same key with suffix `.verified.json`.
- Backup workflow: [GitHub Actions run 53306823976](https://github.com/ira7al/Zmili/actions/runs/53306823976) — success. SQL export was 10,366 bytes; restore into a temporary isolated D1 succeeded; 35 existing tables were verified; temporary D1 was deleted.
- Migration `0009_guest_sessions.sql` was applied additively to the staging D1 only after the verified backup/restore.
- Post-migration verification confirmed all four guest tables and both indexes exist and contain zero rows.
- Staging E2E acceptance passed in [run 53307833818](https://github.com/ira7al/Zmili/actions/runs/53307833818): secure cookie/session lifecycle, same-origin enforcement, preview chat/history, two-session isolation, fail-closed session token quota, revocation, and no live AI. The workflow removed all synthetic guest rows and verified all four guest tables were empty.
- Guest sessions were temporarily enabled for that one Staging-only E2E run, then disabled again in the follow-up staging deploy. The deployed staging Worker remains bound only to the staging D1 UUID; `AI_ROUTER_MODE=mock`, `AI_DATA_POLICY=deny`, and `GUEST_SESSIONS_ENABLED=false` is explicit (disabled by default; required because `keep_vars=true` retains previous Worker vars).
- No Production database, Worker, secret, flag, DNS or traffic was changed.

## Current safety state

- Guest routes require `GUEST_SESSIONS_ENABLED=true`; the default is disabled.
- Guest AI requires a separate explicit feature gate, `GUEST_AI_ENABLED=true`, an external-data policy opt-in, and the global live-provider permission. Keep all guest AI gates disabled in staging.
- Guest sessions store only SHA-256 token hashes; bearer tokens are delivered in Secure, HttpOnly, SameSite=Strict cookies.
- Guest conversation rows are keyed to a guest session hash and do not use owner memory, authenticated conversations, owner tools or owner permissions.
- Same-origin checks and fail-closed IP/session quotas are required.

## Remaining staging acceptance

1. Complete code review and run CI against the exact guest-feature PR head.
2. Merge/deploy guest code to Staging with `GUEST_SESSIONS_ENABLED` unset/false and `GUEST_AI_ENABLED` unset/false. Keep AI in mock/deny mode.
3. Verify guest routes return the disabled response before enabling the guest-session flag.
4. After review, enable guest sessions in Staging only and run create/chat/history/isolation/revocation/expiry/cleanup and IP/session quota end-to-end tests using synthetic guest sessions.
5. Confirm authenticated owner login, conversations, memory and tools remain isolated and unchanged. Verify guest requests never invoke tools.
6. Keep guest AI disabled. Live external AI requires a separate data-processing consent decision and separate acceptance.
7. Capture rollback evidence. Disable the guest-session flag first if necessary; do not drop the additive guest tables as an emergency rollback. Retain the verified backup until acceptance is complete.

## Explicitly not authorized by this plan

- No Production migration, deployment, flag activation, secret change, DNS change or traffic change.
- No live external AI calls.
- No guest-session activation before the staging code review and end-to-end acceptance gates above are complete.

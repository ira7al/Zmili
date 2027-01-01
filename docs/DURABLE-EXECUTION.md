# Durable execution queue

## Scope
Migration `0007_durable_execution.sql` provisions explicit tables for operations approvals and the persistent task queue. `durable-execution.js` provides owner-scoped enqueue, idempotency, worker leases, checkpoints, bounded retry/backoff, cancellation, execution history and a dead-letter store.

## Task lifecycle
`queued -> running -> succeeded`; transient failures move to `retry_wait`, and exhausted retries move to `dead_letter`. A worker must claim a task using a unique worker ID, renew its lease while processing, persist a checkpoint after each externally visible step, and complete/fail only while its lease is valid. Expired leases are recovered by `recoverExpiredDurableTasks`.

## Task fields
Every task stores a stable task ID, owner, type, payload, idempotency key, current stage, status, checkpoint JSON, retry count/limit, next eligible time, lease owner/expiry, last sanitized error and completion timestamps. Event rows record enqueue, claim, checkpoint, retry, recovery and terminal state changes. Dead-letter rows retain the payload and last checkpoint for controlled inspection/replay.

## Safety and delivery semantics
- Queue APIs require a user ID; reads and cancellation are owner-scoped.
- A unique (user, idempotency key) prevents duplicate submissions by the same user.
- Lease ownership prevents stale workers from checkpointing or completing tasks after a lease has expired or changed.
- Retries use capped exponential backoff; errors are bounded and common credential formats are redacted.
- Queue delivery is **at least once**, not exactly once. Task handlers must be idempotent and use external idempotency keys before repeating side effects.
- Checkpoints should contain resumable state only, never credentials, session cookies or private keys.
- A dead-letter task is not silently replayed; an operator must inspect it and enqueue/replay deliberately.

## Activation gate
This PR adds source and tests only. It does not apply migration 0007 to either D1 database. The existing five-minute cron invokes expired-lease recovery, but no user-facing enqueue route or task-type execution handlers are wired yet; therefore this is queue infrastructure, not a fully active autonomous task runner. Staging activation requires applying the migration to the isolated staging D1, deploying the staging Worker, and exercising enqueue/claim/checkpoint/retry/recovery/dead-letter end to end. Production activation requires a separate backup/restore drill and approved production migration/deployment.

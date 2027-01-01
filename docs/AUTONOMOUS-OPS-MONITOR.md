# Zmili Autonomous Operations Monitor

The first scheduled release is deliberately **monitor-only**. Cloudflare Cron invokes the Worker's `scheduled` handler every five minutes. Each cycle checks the production homepage, public about page, PWA manifest, and a read-only D1 probe, then records a result row in the `ops_cycles` table.

## Safety boundary

- Does not call an AI provider or transmit user prompts.
- Does not read private repository contents or secrets.
- Does not modify application files, create commits, push branches, open/merge PRs, change Cloudflare settings, or deploy.
- Does not delete application or monitoring data.
- A degraded check is recorded without stopping the remaining probes.

## Verification

Run `node --test tests/ops-manager.test.mjs`. The Worker Validation workflow must pass before merge. The Cron Trigger becomes active only after an approved production deployment of this branch.

## Next gated capabilities

Repository analysis, task creation, proposed patches, PR creation, and release orchestration must be introduced as separate least-privilege capabilities. Any code write, merge, secret change, privacy-policy change, or production deployment requires an explicit approval gate and an auditable action record.


## Command Center operations history

The owner-only Command Center tab `التشغيل الآلي` reads `GET /ops/cycles` (latest 30 rows by default, maximum 100). The route requires a GitHub-authenticated session and `canAccessRepository(..., "ira7al/Zmili")`; it is read-only and sends `Cache-Control: no-store`. Before the first scheduled cycle creates `ops_cycles`, the endpoint returns HTTP 503 with a clear not-yet-initialized message. No task creation, repository writes, approvals, merges, or deployments are performed by this endpoint.


## README and GitHub Issue task discovery

`GET /ops/tasks` is owner-only and read-only. It requests a short-lived installation token scoped to `Contents: Read` and `Issues: Read`, scans up to 25 bounded README, CHANGELOG, TODO, and FIXME documents (including named variants) plus up to 50 open issues, and returns normalized task proposals with P0–P3 priority, assignee, affected-file placeholders, implementation plan, test plan, source reference, and empty execution evidence fields. It never creates GitHub issues, writes D1, commits, opens PRs, merges, or deploys. If the GitHub App installation does not grant `Issues: Read`, the endpoint fails closed with a clear setup message; the existing repository editing token permissions remain unchanged.


## Durable task backlog (proposal-only)

The owner can save normalized README and open GitHub Issue proposals using `POST /ops/tasks/import` (dispatched through the owner-only `/ops/tasks` handler). The Worker revalidates the authenticated owner, requires an exact same-origin `Origin`, caps the request at 100 items, validates source/priority/lengths, accepts source URLs only on `github.com/ira7al/Zmili`, and inserts with a unique `(user_id, source, source_id)` key so repeated imports are idempotent. `ops_tasks` stores the task summary, priority, assignee, plan, tests, status, and `approval_status`; `ops_task_events` records each successful import. Reads are always filtered by `user_id`. This is a proposal-only backlog: it does not grant permission to edit source, create a branch, commit, open a PR, merge, or deploy. Those execution permissions must be bound to a separate, exact plan and approval payload in a later stage.


Repository document discovery uses the Git Trees API and only downloads matching Markdown/text checklist documents up to 100 KB each, capped at 25 files per scan. A truncated Git tree is surfaced as `treeTruncated`; it is never treated as a complete repository scan.


## Scheduled repository analysis (proposal-only)

The five-minute Cron now runs two independent cycles: the existing production/D1 health monitor and `runScheduledOpsDiscovery`. The discovery cycle requests a short-lived GitHub App installation token with only `Contents: Read` and `Issues: Read`, scans at most 25 bounded README/CHANGELOG/TODO/FIXME text files (100 KB each), reads up to 50 open issues, and turns unchecked checklist items and open issues into prioritized proposals. It saves those proposals under the repository owner's GitHub user ID using the existing unique source key, so repeat scans do not create duplicates. A separate `ops_discovery_cycles` table records only cycle status and bounded counts, including truncated-tree and failure indicators.

The scheduled scan does not call AI providers, access repository secrets, change source files, create branches/commits/PRs, merge, change Cloudflare settings, or deploy. If the GitHub App lacks the read scopes or its token cannot be issued, the cycle records `degraded` and does not attempt an alternate credential or broader permission. This scheduled capability becomes active in production only after the source-attested production workflow deploys this branch's reviewed commit.


## Permission-resilient discovery proposal — 2027-01-01 16:06 UTC
Draft PR #204 separates the read-only GitHub App token requests: Contents-only for bounded repository documents, then Issues-only for issue collection. If the installation lacks Issues: Read, the scheduled job should still import README/TODO-derived proposals and record a partial/degraded status; the owner-only `/ops/tasks` API should still return document-derived proposals with an explicit issue-permission warning. This change is not live until PR #204 passes review and is merged.


## CI completion update — 2027-01-01 16:09 UTC
- PR #204 head `3f45ef91ac6e95529d1464084ce0f30844a42376`: all five checks passed (Workers Builds, Worker Validation, Agent Core, AI Router/test and Mobile). It remains draft and unmerged.
- PR #203 head `29356ce98ae28cc939ae240408da7af3bd997b1d`: all five checks passed, including authenticated activity route tests. It remains draft and unmerged.
- PR #202 contains the documentation refresh and is open; no PR has been merged or production deployment initiated during this continuation.


## Post-merge handoff — 2027-01-01 16:16 UTC
- PR #204 is merged at current main source `3fe3b8f47c0ce367e02c528867b49d8d6d6fa659`; document-based task discovery uses Contents-only access, then independently attempts Issues-only collection.
- Missing Issues permission is now a partial/degraded source status rather than a reason to stop README/TODO scanning.
- PR #203 is merged; the owner-only activity route and service binding are in source but not yet deployed to production.
- The five PR checks passed; post-merge main CI and Pages publication are running.
- Production activation still requires the manual source-attested workflow on main with `confirm_production=deploy` and the protected production environment approval.

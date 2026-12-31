# Approved Plan → Branch → Pull Request

## Purpose
This module adds a distinct execution approval. The existing backlog approval remains backlog-only and cannot authorize code writes. A new plan approval snapshots the exact file contents, test commands, risk, cost, rollback, task owner and PR metadata into D1, computes SHA-256 over the immutable payload, and expires after 15 minutes.

## Owner workflow
1. Open Command Center → التشغيل الآلي.
2. Save a repository/README task proposal to the owner backlog.
3. Expand **إعداد تغييرات الكود وطلب Branch + PR** on that task.
4. Paste the proposed file changes as JSON, for example:
   `[{"path":"docs/example.md","content":"# Updated documentation\n"}]`
5. Enter the implementation summary and tests.
6. Select **مراجعة الخطة والموافقة على إنشاء Branch وPR**. The API stores the exact snapshot and returns its SHA-256. The browser shows the task, summary, file paths, tests, hash, risk, cost and rollback before asking for confirmation.
7. On confirmation, the backend atomically claims the single-use, owner-bound, unexpired approval and requests a short-lived GitHub App token with only `Contents: Write` and `Pull requests: Write`.
8. It creates a Git tree, commit and branch, then opens a PR against `main`. It records the branch, commit, PR and audit event in D1.

## Hard boundaries
- The existing `/ops/tasks/approval` endpoint is still backlog-only.
- New `/ops/tasks/execute` requires authenticated repository owner, same-origin POST, task ownership, exact SHA-256, single-use state and 15-minute expiry.
- One plan may change 1–5 text files; each file is capped at 80 KB and the total at 200 KB.
- Rejects path traversal, absolute paths, duplicate paths, workflow files, Wrangler config, environment files, and security/permissions/auth modules.
- Uses the already installed GitHub App only. If the App does not already have the required write permissions, token creation fails closed. No OAuth fallback, PAT, broader permission, or secret rotation is attempted.
- The action stops after creating a branch, commit and PR. It cannot merge, deploy, change DNS, edit Cloudflare settings, or delete data.
- If PR creation fails after the branch is created, the partial branch/commit is recorded; it is not silently deleted.
- Approval payload and audit event are stored in D1. Approval status is single-use and owner-scoped.

## Tests
`tests/ops-plan-execution.test.mjs` covers immutable payload binding, owner isolation, protected paths, traversal, branch/PR creation, no merge/deploy, replay rejection, expiry, tampering and missing GitHub write permissions.

## Acceptance still required
CI must pass on the branch head. PR #166 is merged to main (code commit `2cc97259144d1e8b36ccebecbe8b3da88b13f108`) and all three CI workflows passed on its head. The feature is not active in production until the protected source-attested workflow deploys that source. A real owner session and an actual GitHub App write-scope test are still required after deployment. A real owner session and an actual GitHub App write-scope test are still required after deployment.

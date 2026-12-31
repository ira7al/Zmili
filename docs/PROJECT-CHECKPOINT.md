# Zmili Project Checkpoint — 2026-12-31

## Current verified source state
- Canonical repository: https://github.com/ira7al/Zmili
- Latest merged main change: PR #163 (scheduled repository discovery), squash commit `61f889c11c33d30c338a21f7d824de5ede2c8971`.
- PR #162 remains merged earlier: owner-bound, hash-bound, expiring backlog approvals; it does not grant code execution or deployment.
- Design-system work was first authored in PR #164, but after PR #163 merged GitHub reported the PR #164 branch as non-mergeable because both branches modified `worker.js`. No force push or conflict-overwrite was used.
- Conflict-safe replacement branch: `feat/unified-design-system-after-cron`, created from the post-PR-163 main commit. This branch reapplies the design changes onto the latest source while preserving the scheduled discovery Cron.

## This branch implements
- Shared light/dark design tokens, responsive styling, logical RTL/LTR rules, focus-visible states, reduced motion and theme runtime in `design-system.js`.
- HTML-only decoration in `worker.js`; API and binary responses pass through unchanged.
- PWA palette alignment and offline caching of public shared design assets in `pwa.js`.
- Automated design-system and PWA assertions.
- README source/design checkpoint and route/asset inventory in `docs/DESIGN-SYSTEM.md`.

## Safety invariants
- No secrets, DNS, Cloudflare bindings, OAuth scopes, GitHub App permissions, AI external-data policy, D1 user data, Telegram configuration, or APK signing keys were changed.
- Cron repository discovery is read-only and proposal-only; it cannot edit files, create branches/PRs, merge, or deploy.
- No production deployment has been initiated by this checkpoint. Use only the official protected GitHub Actions deployment workflow after review/merge and verify the exact source SHA and Worker traffic.
- Do not report the full project as 100% until every real-device and external-integration acceptance gate has evidence.

## Next developer actions
1. Run the Worker Validation, Agent Core, and AI Router workflows on this branch head.
2. Review the diff, resolve any test failures, then open and merge a replacement PR only after all required checks pass.
3. Run the official source-attested production deployment workflow from `main`; verify the deployed build commit and traffic split.
4. Execute real-user acceptance: two separate accounts, Telegram real-message/replay, actual Android PWA install/offline/notifications, agent-provider collaboration, production APK upgrade signed with the original key, and safe rollback rehearsal.
5. Capture before/after screenshots and compare with the owner-provided design reference. The Pinterest short URL `https://pin.it/2ePK4Ou8H` remains unverified; obtain an accessible screenshot or video before claiming exact visual matching.

## Last known checkpoint
The repository discovery PR is merged and CI passed on its PR head. The unified design system is being reapplied on a conflict-safe branch based on the new main. The design branch is not yet merged or deployed. Continue from this branch and preserve the safety invariants above.


## Follow-up checkpoint — 2026-12-31 (after PR #166)

- PR #163 merged as `61f889c11c33d30c338a21f7d824de5ede2c8971`.
- PR #165 merged as `e1d9ad3563d98bf5d9ccc79fa1dee94e2dd10548`.
- PR #166 merged as `2cc97259144d1e8b36ccebecbe8b3da88b13f108`. It adds a separate owner-bound, 15-minute, SHA-256-bound approval for exact file contents, tests, risk, cost and rollback. After confirmation it creates a branch, commit and PR only; never merge/deploy. GitHub App write scopes are requested only from the existing installation; missing scope fails closed.
- All three PR #166 CI workflows passed on head `f1c875baf7dc01b7d5bb17fdfb266627e2db5072`: Worker Validation, Agent Core and AI Router.
- README contains the latest project checkpoint and developer handoff. The latest main also has subsequent documentation-only checkpoint commits.
- Cloudflare production remains Worker version 170 with 100% traffic, but source markers remain `7c120728e5419672aa2ddee57990e528131a7754` and `direct-cloudflare-api-20261231-1528`. The new main code is not source-attested in production.
- Official deployment dispatch is not available through the connected GitHub actions in this session. Owner must run the protected workflow manually using `main` and `confirm_production=deploy`; verify the workflow summary and deployed markers before calling it live.
- Outstanding real acceptance: two real accounts, real Telegram delivery/replay, live provider-backed multi-agent collaboration after explicit external-data opt-in, Android PWA/offline/notifications, production-signed APK upgrade with original key, visual screenshot comparison to an accessible approved reference, and rollback rehearsal.


## Follow-up checkpoint — after PR #167

- PR #167 merged as `d21914247511ef5a0815e0f58013a008a3b29f25`. The owner-only operations history API now returns both health-monitor cycles and scheduled repository-discovery cycles; Command Center shows repository documents scanned, candidates found, tasks imported, truncated-tree state and safe errors. Missing discovery-table reads fail soft.
- Worker Validation, Agent Core and AI Router all passed for PR #167 head `6bb3c4456b48821f909d3f22984d39416a45513c`.
- PR #164 was closed as superseded by merged PR #165; no force push was used.
- Latest merged feature commit on main: `d21914247511ef5a0815e0f58013a008a3b29f25`. README now has a fresh developer checkpoint after that merge.
- Production still requires the protected source-attested GitHub Actions workflow; no workflow-dispatch action is available in this session. Do not deploy directly through Cloudflare API.

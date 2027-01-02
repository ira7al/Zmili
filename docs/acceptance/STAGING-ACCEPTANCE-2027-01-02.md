# ZMILI staging acceptance — 2027-01-02

**Status: VERIFIED**

## Source and deployment

- Staging commit: `4e62be687b7cdddad43054504033524e58011a0f`.
- GitHub Actions staging workflow run: `53301762524` — success.
- Main application Worker: `smart-agent-staging`, version 21, ID `656a07fe-120e-46ee-bd2d-1bf92232a3c4`.
- Release-audit Workflow: `zmili-release-audit-staging`, version 20, ID `56e949ea-d9e1-4277-96cd-0ed1f89fe769`.
- Both deployed versions carry the exact staging commit and workflow-run markers.
- Both versions receive 100% staging traffic.
- AI router is `mock`; data policy is `deny`.
- D1 binding is staging database `80a27d02-c786-45fb-a78f-20c2ba312d71`; production D1 is not targeted.

## Verified smoke checks

- `/`: HTTP 200; Arabic RTL, dark purple theme, root landing canvas marked `three.js r180`, workspace CTA to `/app` with clear GitHub sign-in copy; no anonymous guest promise.
- `/about`: HTTP 200; Arabic RTL, Alexandria font link, shared design-system stylesheet, product navigation and OAuth links.
- `/command-center`: HTTP 302 for unauthenticated request.
- `/agent/runs`: HTTP 401 for unauthenticated request.
- The deployed shared CSS contains the official purple/coral/mint/lilac tokens, Alexandria font stack, responsive rules and reduced-motion handling.
- Worker Validation includes a regression test for the pinned Three.js root landing, all four morph forms, low-memory particle limits, hidden-tab pause, reduced-motion path and 2D fallback.

## Safety

This record covers staging only. It does not claim production deployment, live provider-backed AI calls, real-user authentication acceptance, Telegram end-to-end delivery, real-device APK signing, or production rollback rehearsal.


## Landing authentication-copy follow-up

- PR #264 merged the corrected workspace-entry wording and regression test to the staging branch.
- The public landing page no longer advertises anonymous guest access; the workspace's existing GitHub OAuth requirement is made explicit.
- This is a copy correction, not implementation of a guest-session product feature.

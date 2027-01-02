# ZMILI staging acceptance — 2027-01-02

**Status: VERIFIED**

## Source and deployment

- Staging commit: `f95efac17fca24ba2f71c7a7885fd8d1b64722dc`.
- GitHub Actions staging workflow run: `53299971405` — success.
- Main application Worker: `smart-agent-staging`, version 20, ID `04dad86f-5dd6-46b4-b410-087cca97f34b`.
- Release-audit Workflow: `zmili-release-audit-staging`, version 19, ID `7ce42fb6-a254-4bf8-be49-6673d4bcc96b`.
- Both deployed versions carry the exact staging commit and workflow-run markers.
- Both versions receive 100% staging traffic.
- AI router is `mock`; data policy is `deny`.
- D1 binding is staging database `80a27d02-c786-45fb-a78f-20c2ba312d71`; production D1 is not targeted.

## Verified smoke checks

- `/`: HTTP 200; Arabic RTL, dark purple theme, root landing canvas marked `three.js r180`, guest CTA to `/app`.
- `/about`: HTTP 200; Arabic RTL, Alexandria font link, shared design-system stylesheet, product navigation and OAuth links.
- `/command-center`: HTTP 302 for unauthenticated request.
- `/agent/runs`: HTTP 401 for unauthenticated request.
- The deployed shared CSS contains the official purple/coral/mint/lilac tokens, Alexandria font stack, responsive rules and reduced-motion handling.
- Worker Validation includes a regression test for the pinned Three.js root landing, all four morph forms, low-memory particle limits, hidden-tab pause, reduced-motion path and 2D fallback.

## Safety

This record covers staging only. It does not claim production deployment, live provider-backed AI calls, real-user authentication acceptance, Telegram end-to-end delivery, real-device APK signing, or production rollback rehearsal.

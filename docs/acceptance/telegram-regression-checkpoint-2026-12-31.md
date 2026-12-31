# Telegram regression checkpoint — 2026-12-31

## Evidence

- Production main commit: `dc8411f571a306e61b217d164598bf53eb46cd7b`.
- Production Worker deployment: `541b399b-8b7a-4dcd-940d-ee8c3f303e94`, at 100% traffic; deployed version ID `174c32a6-e603-48c9-b0ee-ce1b071f7537`.
- D1 contains two historical Telegram agent runs with `messages is not iterable`, at 2026-12-30 23:29:19 UTC and 2026-12-31 10:25:10 UTC. Both occurred before deployment v146.
- Current main routes Telegram through `bindAgentAsk(env, ask)` before `runSharedAgent`; the unit test `tests/agent-provider-adapter.test.mjs` checks the callback argument order.
- A D1 query for Telegram runs created after the v146 deployment returned zero rows. No real Telegram reply has been demonstrated after deployment.

## Change in this branch

- Add the existing provider-adapter contract test to `.github/workflows/worker-validation.yml` so CI executes it on pull requests and main pushes.
- Record this evidence and the remaining acceptance gates in the roadmap.
- No runtime code, production data, secrets, webhook configuration, or Cloudflare resources are changed by this branch.

## Acceptance still required

- Send a real private Telegram message and verify an AI reply, then replay the same update and verify deduplication.
- Verify Android PWA standalone launch, offline fallback, and service-worker update on the owner's phone.
- Verify memory and approval isolation with two independently authenticated real accounts.
- Verify branch/file/PR actions from inside the Zmili UI.
- Produce a release APK signed with the original production keystore and verify update compatibility.
- Demonstrate real coordinator-to-specialist delegation with persisted identities, scoped context, permission grants, approval gates, and handoff artifacts.

## Progress accounting

Keep the objective score at 65.0% (26/40). Adding a CI invocation and a documentation checkpoint does not itself close any production acceptance gate.

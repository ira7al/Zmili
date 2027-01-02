# ZMILI staging acceptance — 2027-01-02

## Source and isolation

- Latest main source synchronized through merge commit: `2c96aa4bbeeffd4e496484a6abe7ca4bd19cc088` (source main commit `8c5b3ad87293e6268398163983a9f7c2a27a68a7`).
- Staging Worker: `smart-agent-staging`.
- Staging D1: `smart-agent-staging` (`80a27d02-c786-45fb-a78f-20c2ba312d71`).
- Staging configuration requires `AI_ROUTER_MODE=mock` and `AI_DATA_POLICY=deny`.
- Production Worker and production D1 are not targeted by this acceptance.

## Pre-deployment checks

- Staging D1 contains 36 user/application tables.
- All 21 required migration tables and all 18 required migration indexes are present.
- The existing staging Worker was source-attested to the prior staging commit and received 100% traffic before this sync.
- The new source must be deployed only through `.github/workflows/deploy-staging.yml`.

## Required post-deployment evidence

The first staging release (run `53299400444`) passed all listed checks. The latest root landing optimization has now been synchronized; this follow-up staging release is **pending** until its workflow verifies all of the following:

1. Both the staging application Worker and staging release-audit Workflow carry the exact GitHub commit and workflow-run markers.
2. Both retain `AI_ROUTER_MODE=mock`, `AI_DATA_POLICY=deny`, and the staging-only D1 binding.
3. The verified staging versions receive 100% of staging traffic.
4. `/about` returns HTTP 200, `/command-center` returns HTTP 302 for an unauthenticated request, and `/agent/runs` returns HTTP 401.

No production deployment or production acceptance is claimed by this checkpoint.

# Zmili Cinematic Public Site — 3D Release Slice

**Routes:** `/about`, `/platform`  
**Implementation:** `public-site.js`, integrated by `worker.js`  
**Renderer:** pinned Three.js `0.180.0` with Canvas 2D fallback  
**Runtime:** existing Cloudflare Worker; no replacement of the production app or OAuth flow.

## Visual system

- Near-black space, subtle stars, gold / electric-blue / cool-white particles, orbital lines, timestamp and cinematic typography.
- Hero headline: “YOUR AI. YOUR TEAM. YOUR FUTURE.”
- Requested product narrative: autonomous team, one-command workflow, THINK / REMEMBER / EXECUTE / EVOLVE, specialist agents, integration catalogue, project dashboard preview, long-term memory, governed operations, future vision and final CTA.
- Particle cloud morphs through five visual forms based on page scroll: atom/orbits, neural brain, central core, digital globe and robot-like silhouette.
- Pointer parallax and time-based rotation; low-memory/mobile particle budget; reduced-motion static rendering; graceful Canvas fallback if WebGL or the Three.js CDN is unavailable.
- EN/AR switch changes supported copy and flips LTR/RTL. Responsive navigation, skip link, semantic sections and visible focus states remain available.

## Application integration

- Existing workspace stays at `/`; the public site is served at `/about` and `/platform`.
- Existing GitHub OAuth remains the login route. The memory CTA uses the existing per-user `/memory` page.
- Existing cosmic design-system CSS/client is reused on app routes. The `cosmic-landing` class prevents workspace backdrop code from duplicating the landing renderer.
- The page labels integrations as catalogue targets, not proof of connected accounts. Dashboard bars are explicitly illustrative, not live metrics.

## Architecture boundary

This repository currently ships a modular Cloudflare Worker, not a standalone Next.js + React Native monorepo. This slice delivers the requested public experience in the current runtime without introducing an unreviewed second deployment pipeline. Next.js, TypeScript, React Three Fiber, GSAP ScrollTrigger and Expo remain a dedicated frontend/app extraction phase; they are not represented as already implemented by this Worker page.

## Safety and deployment

No secrets, OAuth scopes, GitHub App permissions, D1 schema/data, DNS, Cloudflare bindings, AI external-data policy or APK signing keys were changed. After PR #174 merged as `a107a91ad1c28ee59369cb418ab64c9fc6f1fb38`, Cloudflare Workers Build `f31e4097-9e3f-4e19-9276-9a04b19696b4` succeeded from that exact GitHub commit and deployed Worker `smart-agent` version **182** (Version ID `eb80e65d-1cf4-42f7-892a-03b6e99efebe`, Deployment ID `a3723de5-ddec-452a-b200-9ed4d0556a9d`) to **100%** traffic. The Cloudflare build metadata establishes the source commit; production visual/device review, release-marker verification and rollback rehearsal remain open.

## Acceptance

- Automated tests cover the page route, section structure, native OAuth links, Three.js pin, WebGL creation, scroll morph, fallback markers, reduced motion and cosmic design-system assets.
- Still required after merge: desktop and Android screenshots, real WebGL fallback test on a low-power device, Arabic/English visual review, accessibility audit, performance profiling, production source attestation and rollback rehearsal.


## Final verification addendum — 2026-12-31

- The shared design-system client now detects `body.cosmic-landing`, forces `data-theme=dark` and skips injecting the workspace theme toggle. The landing body overrides inherited tokens with its own near-black, gold and blue palette.
- Arabic switching now preserves the outlined heading markup and covers execution steps, specialist agents, integrations, project labels, memory nodes and operations cards.
- Main CI passed (Worker Validation and Agent Core). Cloudflare Build `a03a048f-92f0-454e-94d6-66ae8553795b` succeeded from exact main commit `71ba3417ebdf63a76be13dedf82d2f7ad75c4e80`; Worker version 184 receives 100% traffic.
- Live page scrape: HTTP 200; dark theme active; no workspace theme toggle; Three.js r180 marker present; requested sections and Arabic labels present.
- Device-level visual, accessibility, performance and rollback acceptance remains open.


## Contact and pricing accuracy note

- The final contact CTA routes to the existing Zmili workspace instead of exposing an unverified email address.
- The navigation currently includes the requested Pricing anchor, but there is no published pricing catalogue or verified plan pricing in the source. Do not invent prices; define plans and entitlements before enabling a commercial pricing table.


### Contact CTA correction — 2026-12-31
- PR #178 merged as `725523be42a6467975e13e1aae10e1f93fc8d01b`; the public contact CTA now opens the existing workspace rather than using an unverified email address.
- Agent Core and Worker Validation both passed on the merge commit.
- Cloudflare Build `bf8bbbcc-8cc5-4796-83dd-39f3c19172ad` succeeded from the exact commit. Worker `smart-agent` version **186** receives **100%** traffic; Version ID `0d10a476-f49a-40f8-ad90-8f69f7766141`, Deployment ID `382c0329-087b-4ea9-9e69-6d43b6a1c558`.
- Live scrape of `/about` returned HTTP 200 and confirmed dark theme, Three.js r180, Arabic labels, all requested section IDs, no workspace theme toggle and no placeholder contact email.
- Pricing anchor exists, but verified plan names/prices/entitlements have not been supplied; a commercial pricing table remains intentionally unpublished.


## Agency-style 3D direction — 2027-01-01

- Applied the supplied short screen-recording as a visual direction: cinematic dark space, metallic gold/electric-blue highlights, oversized outlined typography, depth on cards and orbiting particle forms.
- Extended the Three.js particle morph sequence beyond the original five abstract forms. Scroll-driven scenes now form the ZMILI brand, agency, tools, expertise, team and hello/contact typography using locally sampled canvas glyph points; no image asset or additional font dependency is required.
- Reframed the specialist section as **OUR SMART TEAM** while retaining the existing eight capability categories and Arabic copy. The closing CTA now reads **HELLO. LET'S BUILD** and continues to use the existing GitHub sign-in and workspace routes.
- The six integration catalogue tiles now link to the authenticated /integrations controls. They remain catalogue entries, not claims that provider accounts are connected.
- Extended the shared design system with restrained 3D hover depth for cards and tool surfaces, a focus glow for the workspace composer, and matching button depth. These styles apply to authenticated workspace surfaces without changing route handlers or data behavior.
- Preserved the Canvas 2D fallback, pinned Three.js version, reduced-motion behavior, low-memory/mobile particle budget, EN/AR direction switching, SEO metadata, and native OAuth anchors.
- This is a visual enhancement only: no OAuth/session behavior, tool grants, approval rules, connector credentials, D1 data/schema, AI provider policy, secrets, Cloudflare bindings or production settings were changed.
- Acceptance still requires CI, a Cloudflare build from the merged source commit, live desktop/mobile screenshots, Arabic/English visual review, and an authenticated tool-by-tool smoke test. Do not claim production rollout until those checks are complete.

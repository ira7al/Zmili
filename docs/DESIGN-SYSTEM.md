# Zmili Unified Design System

**Status:** first implementation slice, review required  
**Canonical source:** `ira7al/Zmili` (private GitHub repository, `main`)  
**Implementation branch:** `feat/unified-design-system-2026`  
**Design reference:** owner supplied Pinterest short URL `https://pin.it/2ePK4Ou8H`. It could not be opened by the available inspection service, and no reference screenshots/video are present in the repository or current conversation files. This release therefore formalizes the existing Zmili visual language; it does not claim pixel-match approval against that Pinterest reference.

## Source and asset inventory

- GitHub `ira7al/Zmili` is the canonical source for the current multi-module Worker and its UI.
- The connected GitLab search returned `zmilivn1/zmilivn` (project 28681311), an empty repository created in 2021. It is not a source mirror for this application; no GitLab source files were available to inspect or change.
- Cloudflare Worker source of truth is root `worker.js` with modules such as `command-center.js`, `mission-control.js`, `team-orchestrator.js`, `connectors.js`, `permissions.js`, `upgrade.js`, and `pwa.js`. Do not deploy the archived `zameely-checkpoint-v10.zip` or its legacy `lite/build.py` output.
- Existing neural-network logo artwork is inline SVG in the homepage splash inside `worker.js`; the existing sidebar brandmark is text-based. PWA icon bytes are embedded in the Worker `ICONS` object and served by `pwaRoute`. The only file under the repository `public/` tree is `public/zmili.apk`; there is no standalone source design kit or screenshot set there.
- No logo, image, font binary, or other visual asset was replaced by this change.

## Page and route inventory

The current Worker exposes or routes the following user-facing surfaces:

| Surface | Route | Main capability |
|---|---|---|
| Workspace / chat | `/` | AI chat, attachments, voice input, history, language toggle, theme toggle, PWA install |
| About | `/about` | Public product overview and sign-in CTAs |
| Authentication | `/login/github`, `/callback/github` | GitHub OAuth and session creation |
| Repository workspace | `/repo`, `/repo/*` | Repository list, file read/write, branch and PR flow |
| Memory | `/memory`, `/memory/*` | Private memory routes and search |
| Approvals | `/approvals`, `/approvals/*` | Approval inbox and decisions |
| Administration | `/admin`, `/admin/*` | Owner/admin tools |
| Command Center | `/command-center` | Operations, agents, permissions, audit and task proposals |
| Mission Control | `/mission-control`, `/mission/api/*` | Missions, tasks and agent usage |
| Agent runtime | `/agent/*` | Runs, steps, tools, grants, approvals and audit |
| Team orchestration | `/team/*` | Multi-agent team runs and artifacts |
| Integrations | `/integrations`, `/integrations/api` | Connector status and configuration surfaces |
| Tool permissions | `/permissions` | Tool grants and access controls |
| Upgrade / release audit | `/upgrade`, `/upgrade/health*` | Upgrade information and owner-bound release audit |
| Telegram | `/telegram/*` | Webhook and Telegram integration |
| AI status | `/ai/status` | Authenticated provider status, without credentials |
| PWA | `/manifest.webmanifest`, `/sw.js`, `/offline.html`, `/icon-192.png`, `/icon-512.png` | Install metadata, service worker, offline shell and icons |
| Operations | `/ops/cycles`, `/ops/tasks*` | Owner-only operations history, proposals and approval queue |

This is a route inventory from the Worker source, not a claim that every authenticated route has been exercised in a real browser during this change.

## Tokens and components

The shared token source is `design-system.js`:

- Warm paper background and surfaces, deep brown text, rust accent, semantic success/warning/danger/info colors.
- Shared border, shadow, radius, motion and font tokens.
- Light and dark token sets driven by `data-theme`.
- Shared focus-visible, form-control, button, navigation, card, notice and composer treatments.
- Logical direction-aware rules for RTL and LTR.
- Touch targets of at least 44px on narrow screens, safe-area-aware theme control and reduced-motion support.

The Arabic font stack remains IBM Plex Sans Arabic with system fallbacks; the main workspace already loads IBM Plex Sans Arabic and Amiri. This patch does not introduce a new third-party font dependency.

## Runtime integration

- `applyDesignSystem(response)` decorates HTML responses only, adding one shared stylesheet and one deferred theme client script. JSON, text, image, APK and other non-HTML responses are passed through unchanged.
- `designSystemRoute` serves `/design-system.css` and `/design-system-client.js`.
- The main workspace's existing theme control remains authoritative. Other HTML surfaces receive an accessible floating theme control if they do not already have one.
- The PWA manifest theme/background colors now match the shared light palette.
- The service worker precaches the shared CSS and theme client alongside the offline page. It continues to exclude authenticated API responses, memory, session and user data from cache.

## Safety and non-goals

This change does not alter authentication, sessions, OAuth scopes, GitHub App permissions, D1 schemas, user data, AI data policy, Telegram, secrets, DNS, Cloudflare bindings, Worker routes, or production traffic. It does not replace or remove the neural splash logo. It does not enable live external AI data processing.

## Acceptance status

- [x] Dedicated branch created from reviewed `main` SHA `76591b1aeccd4aa2f86b2a991fc30629a3e644d5`.
- [x] Shared design tokens, CSS route, theme client and HTML response decoration added.
- [x] PWA colors and offline cache updated for the shared design assets.
- [x] Automated unit tests added and wired into Worker Validation.
- [x] CI pass on the final branch head (Worker Validation, Agent Core and AI Router checks succeeded for the branch head before this documentation-only status update).
- [ ] Authenticated visual checks for every private route.
- [ ] Real Android browser/PWA installation, offline, touch and notification tests.
- [ ] Before/after screenshots and visual comparison against the approved Pinterest reference.
- [ ] Owner-supplied Pinterest screenshots/video or an accessible reference URL.
- [x] PR #164 opened and marked ready for review; all three CI workflows passed.
- [ ] Owner review/approval, merge and source-attested production deployment.
- [ ] Post-deployment smoke tests, rollback rehearsal and release provenance proof.

Do not mark the redesign 100% complete until the open acceptance items above have evidence.


## Cosmic neural experience — 2026-12-31

- The public /about surface now presents the ZMILI product story with a deep-space background, gold/blue/white particles, scroll-driven shape transitions and the platform, agent, integration, project, memory and operations sections.
- A pinned Three.js 0.180.0 module creates the WebGL point-cloud experience when WebGL and module loading are available. A Canvas 2D particle animation remains as the fallback.
- The authenticated Worker-rendered workspace and installable PWA receive the matching dark cosmic palette and an optional Three.js neural point-cloud backdrop, with 2D fallback.
- The design is progressively enhanced: responsive particle counts, reduced-motion support, and no change to authenticated APIs, D1 records, OAuth, permissions, Cloudflare bindings or secrets.
- The native iOS/Android Expo app is not part of this implementation slice; the existing installable PWA remains the current mobile app surface.
- Automated checks cover Arabic SEO/sign-in behavior, the landing WebGL fallback contract, the workspace theme routes and reduced-motion support.
- Production deployment is pending review, CI, visual verification and the protected source-attested release process. Do not claim exact 3D parity with a video reference without a side-by-side visual comparison.


## Owner reference alignment — 2027-01-01

The owner supplied an 18-second screen recording of a dark 3D agency experience as the visual reference. The adopted ZMILI direction is a deep-space interface with a near-black navy base, warm metallic gold and electric-blue highlights, luminous particle fields, orbital geometry, and bold editorial typography. This is a visual-language reference, not a request to copy another site's branding or content.

- The public product story at `/about` retains its scroll-driven Three.js point-cloud morphs and 2D fallback.
- The authenticated web workspace uses the same dark palette, particle backdrop and now a dedicated 3D-inspired neural core/orbital treatment in its welcome surface.
- The native Expo app uses a matching animated orbital core built from native React Native primitives; no additional runtime dependency or account/API behavior is introduced.
- Motion remains decorative, pointer-inert and hidden from assistive technology where appropriate; reduced-motion preferences disable the new CSS animation. Existing authentication, data requests, mobile session storage and backend routes are unchanged.
- Production deployment remains a separate protected release gate. A merged PR or green CI does not by itself mean the new design is live.

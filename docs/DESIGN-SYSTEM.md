# Zmili Unified Design System

**Status:** official system implemented in main and verified in staging; protected production rollout pending  
**Canonical source:** `ira7al/Zmili` (GitHub `main`; currently public by owner decision)  
**Implementation:** merged PRs #252, #255 and #256 on `main`  
**Binding design reference:** owner-supplied HTML/RTL landing-page code in the 2027-01-02 project conversation. It defines the official palette, Alexandria font, guest-first flow and four particle forms. The older Pinterest short URL was not accessible and is superseded by this concrete reference.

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

- Official ZMILI palette: purple `#171043`, coral `#ff7a8a`, mint `#6ff2c8`, lilac `#a99bff`, with coordinated light surfaces and semantic success/warning/danger/info colors.
- Shared border, shadow, radius, motion and font tokens.
- Light and dark token sets driven by `data-theme`.
- Shared focus-visible, form-control, button, navigation, card, notice and composer treatments.
- Logical direction-aware rules for RTL and LTR.
- Touch targets of at least 44px on narrow screens, safe-area-aware theme control and reduced-motion support.

Alexandria is the official UI font, injected once into HTML pages that do not already load it. System fallbacks remain available when Google Fonts cannot be reached.

## Runtime integration

- `applyDesignSystem(response)` decorates HTML responses only, adding one shared stylesheet and one deferred theme client script. JSON, text, image, APK and other non-HTML responses are passed through unchanged.
- `designSystemRoute` serves `/design-system.css` and `/design-system-client.js`.
- The main workspace's existing theme control remains authoritative. Other HTML surfaces receive an accessible floating theme control if they do not already have one.
- The PWA manifest and offline fallback use the official purple brand background; the service worker still avoids caching private pages and user data.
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

- The public /about surface presents the ZMILI product story with the official purple background, coral/mint/lilac accents, Alexandria typography, scroll-driven particle transitions and the platform, agent, integration, project, memory and operations sections.
- A pinned Three.js 0.180.0 module creates the WebGL point-cloud experience when WebGL and module loading are available. A Canvas 2D particle animation remains as the fallback.
- The authenticated Worker-rendered workspace and installable PWA receive the matching dark cosmic palette and an optional Three.js neural point-cloud backdrop, with 2D fallback.
- The design is progressively enhanced: responsive particle counts, reduced-motion support, and no change to authenticated APIs, D1 records, OAuth, permissions, Cloudflare bindings or secrets.
- The native iOS/Android Expo app is now included as an early client slice alongside the installable PWA; it supports the official palette, Alexandria, persisted light/dark and Arabic/English preferences, RTL/LTR and reduced-motion behavior.
- Automated checks cover Arabic SEO/sign-in behavior, the landing WebGL fallback contract, the workspace theme routes and reduced-motion support.
- Production deployment is pending review, CI, visual verification and the protected source-attested release process. Do not claim exact 3D parity with a video reference without a side-by-side visual comparison.


## Owner reference alignment — 2027-01-01

Historical note: an earlier 2027-01-01 exploration used a deep-space base with gold/blue highlights. This direction was superseded on 2027-01-02 by the owner-supplied HTML reference and its official purple/coral/mint/lilac palette.

- The public product story at `/about` retains its scroll-driven Three.js point-cloud morphs and 2D fallback.
- The authenticated web workspace uses the same dark palette, particle backdrop and now a dedicated 3D-inspired neural core/orbital treatment in its welcome surface.
- The native Expo app uses a matching animated orbital core built from React Native primitives and the `@expo-google-fonts/alexandria`/`expo-font` packages. Theme and language preferences are stored locally in SecureStore; account/API behavior is unchanged.
- Motion remains decorative, pointer-inert and hidden from assistive technology where appropriate. Web and native experiences respect reduced-motion preferences; the root Three.js scene pauses while hidden, reduces particles on low-memory devices and has a 2D fallback. Existing authentication, data requests, mobile session storage and backend routes are unchanged.
- Production deployment remains a separate protected release gate. A merged PR or green CI does not by itself mean the new design is live.


## Official owner-provided visual system — 2027-01-02 (supersedes earlier gold/blue direction)

The owner supplied a complete Arabic RTL landing-page reference and explicitly designated it as the binding visual identity for ZMILI. This supersedes the earlier temporary gold/blue and warm-paper explorations documented above.

- Brand tokens: background/purple `#171043`, coral `#ff7a8a`, mint `#6ff2c8`, lilac `#a99bff`; Alexandria typography; Arabic RTL and English LTR.
- The root landing page in `landing-page.js` keeps its dedicated `cosmic-landing` surface so the authenticated workspace theme control cannot leak onto the guest landing page.
- The landing page's Three.js point cloud transitions between four supplied forms (chat bubble, open book, interlocked rings and sphere) in response to scroll progress; a reduced-motion path is preserved.
- The shared `design-system.js` now applies the brand across workspace surfaces, navigation, buttons, forms, chat, cards, connector catalogue, welcome core, theme control and HTML pages. It injects Alexandria only when a page has not already loaded it.
- `public-site.js` and the PWA manifest/offline fallback are aligned to the same palette; the service worker remains network-first for navigation and never caches authenticated HTML, API responses, memory or session data.
- Light and dark modes remain available for workspace pages. The public cosmic landing and public product story remain isolated from the workspace theme toggle.
- PR #252 is merged; its Agent Core and Worker Validation checks passed. PR #253, #255 and #256 also merged after their required checks passed.
- Production deployment remains gated by the protected source-attested workflow and its production environment approval. No claim of production rollout is made by this documentation update.


## Native app and root landing follow-up — 2027-01-02

- PR #255 merged as `d293c1530eb97195c6568600b06dfd48d48e0900`: Expo app now uses the official brand palette, bundled Alexandria weights, persisted light/dark and Arabic/English preferences, RTL/LTR layout, and OS reduced-motion support. Mobile Validation passed dependency alignment, TypeScript, Expo Doctor, and Android/iOS JS bundle exports.
- PR #256 merged as `e239414091040b80d30c4f5843847836d26e5b06`: root landing Three.js upgraded from r128 to pinned r180 module; four scroll forms remain, particle count/pixel ratio adapt to low-memory devices, hidden tabs pause, reduced-motion avoids continuous animation, and a 2D fallback is provided. Worker Validation and Agent Core passed on the PR head.
- Staging Worker release run `53299400444` succeeded from staging commit `a7e3bdca0c2ddee56d611f3263c53843ef76a736`; staging app Worker version 18 and release-audit Workflow version 17 each received 100% staging traffic with `AI_ROUTER_MODE=mock`, `AI_DATA_POLICY=deny`, and staging D1 `80a27d02-c786-45fb-a78f-20c2ba312d71`.
- Staging public root and `/about` both returned HTTP 200; the shared stylesheet exposed the official purple/coral/mint/lilac tokens, Alexandria, and reduced-motion rules.
- Production remains on the previously attested Worker source commit `92e8525d207d8541b30267aa81591210a11ce48b`; no production deployment of these changes is claimed. The latest production D1 backup and restore attestation were verified on 2027-01-02; all 21 required tables and 18 required indexes are present.


## Final acceptance snapshot — 2027-01-02

- [x] Owner-provided HTML design reference adopted as binding visual direction.
- [x] Web/shared Design System, public product page and PWA aligned to the official tokens.
- [x] Native Expo first screen aligned; Alexandria, theme/language persistence, RTL/LTR and reduced-motion support added.
- [x] Root Three.js upgraded to pinned r180, with four scroll forms, low-memory tuning, hidden-tab pause, reduced-motion handling and 2D fallback.
- [x] Worker Validation and Agent Core passed for the root landing performance PR; Mobile Validation passed for the Expo PR.
- [x] Source-attested staging deployment verified at 100% traffic with mock/deny AI policy and staging-only D1.
- [ ] Protected production workflow dispatch and environment approval.
- [ ] Physical-device visual/accessibility/performance review and rollback rehearsal.
- [ ] Full authenticated account, provider, Telegram and APK signing/upgrade acceptance.


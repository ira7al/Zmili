# Zmili Cinematic Public Site — First Implementation Slice

**Route:** `/about` and `/platform`  
**Source:** `public-site.js`, routed from `worker.js`  
**Delivery model:** existing Cloudflare Worker HTML route; the signed-in workspace and its existing APIs remain intact.

## Experience delivered in this slice

- Near-black cosmic visual system with gold, electric-blue and white accents, orbital rings, timestamp label and a responsive hero.
- The requested product narrative sections: autonomous AI team, one-command execution flow, THINK/REMEMBER/EXECUTE/EVOLVE, agents, integrations, projects, memory, governed operations, future vision and final CTA.
- Bilingual EN/AR labels and content attributes with RTL/LTR switching.
- Canvas-based pseudo-3D particle field with depth projection, scroll-driven visual stages, pointer parallax and timestamp.
- Particle count scales down for mobile/low-memory devices; reduced-motion disables the animated canvas; CSS background remains as fallback.
- Responsive navigation, keyboard skip link, visible focus states, semantic sections and reduced-motion CSS.
- CTA links to the existing GitHub OAuth login; memory CTA links to the existing per-user memory page.

## Important architecture boundary

The deployed product currently uses a modular Cloudflare Worker and server-rendered HTML. This slice deliberately avoids replacing the live app with an unproven Next.js/React Native monorepo or introducing a new build/deployment pipeline. The background is a lightweight Canvas 2D depth-projected particle system, not Three.js/WebGL. It creates a dimensional, interactive first visual pass and keeps a safe fallback. A later dedicated frontend package can replace the renderer with Three.js / React Three Fiber and GSAP after the product build pipeline, bundle budgets and mobile acceptance tests are established.

The landing page is served at `/about` and `/platform`; the current root workspace, OAuth callback behavior, session cookies, APIs and authenticated routes are unchanged.

## Trust and accuracy

- Integration names are presented as ecosystem targets; a name in the public catalogue does not imply an account is connected or all scopes are enabled.
- Project progress bars are explicitly marked illustrative; live metrics are not fabricated.
- No changes to OAuth scopes, GitHub App permissions, D1 schema, secrets, DNS, external AI data policy or user data.
- No deployment is performed from this branch. Production remains behind the existing source-attested release gate.

## Verification

Automated tests cover HTML response headers, requested section IDs, existing login/memory entry points, bilingual controls, low-power/reduced-motion branches and the fallback marker. CI and production visual checks remain pending until CI runs and the owner validates the page on desktop and Android.

import test from "node:test";
import assert from "node:assert/strict";
import { publicSitePage } from "../public-site.js";

test("public site returns a cacheable, protected HTML landing page", async () => {
  const response = publicSitePage();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  assert.match(response.headers.get("x-frame-options") || "", /DENY/);
  assert.match(response.headers.get("cache-control") || "", /public/);
  const html = await response.text();
  assert.match(html, /YOUR AI\.<br>YOUR TEAM\./);
  assert.match(html, /Start Building/i);
  assert.match(html, /Explore Zmili/i);
});

test("public site includes the requested product sections and app entry points", async () => {
  const html = await (await publicSitePage()).text();
  for (const id of ["home","platform","execution","ecosystem","agents","integrations","projects","memory","operations","capabilities","pricing"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /\/login\/github/);
  assert.match(html, /href="\/memory"/);
  assert.match(html, /href="\/"/);
  assert.match(html, /GitHub/);
  assert.match(html, /GitLab/);
  assert.match(html, /Cloudflare/);
});

test("public site supports Arabic, English, reduced motion and low-power rendering", async () => {
  const html = await (await publicSitePage()).text();
  assert.match(html, /data-ar=/);
  assert.match(html, /data-en=/);
  assert.match(html, /langToggle/);
  assert.match(html, /prefers-reduced-motion:reduce/);
  assert.match(html, /deviceMemory/);
  assert.match(html, /no-webgl/);
  assert.match(html, /aria-label/);
});

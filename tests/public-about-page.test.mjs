import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";
import { publicSitePage } from "../public-site.js";

test("public cinematic about page is indexable and describes the verified product surfaces", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/about"), {}, {});
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  const html = await response.text();
  for (const text of [
    '<html lang="en" dir="ltr">',
    '<title>Zmili — Your AI. Your Team. Your Future.</title>',
    'name="description"',
    'rel="canonical" href="https://zmili.irahal.online/about"',
    'YOUR AI.<br>YOUR TEAM.',
    'AI Agents',
    'GitHub',
    'Cloudflare',
    'MEMORY THAT',
    'AUTONOMOUS',
  ]) assert.ok(html.includes(text), text);
  assert.ok(!html.includes("noindex"));
});

test("sitemap lists the public about page while robots leaves it crawlable", async () => {
  const sitemap = await worker.fetch(new Request("https://zmili.irahal.online/sitemap.xml"), {}, {});
  assert.equal(sitemap.status, 200);
  assert.ok((await sitemap.text()).includes("https://zmili.irahal.online/about"));

  const robots = await worker.fetch(new Request("https://zmili.irahal.online/robots.txt"), {}, {});
  const robotsText = await robots.text();
  assert.ok(robotsText.includes("Sitemap: https://zmili.irahal.online/sitemap.xml"));
  assert.ok(!robotsText.includes("Disallow: /about"));
});

test("workspace splash retains its existing native GitHub sign-in anchor and neural logo", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/"), {}, {});
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<a id="splash" href="\/login\/github"[^>]*aria-label="ابدأ استخدام زميلي"[^>]*>/);
  assert.ok(html.includes("اضغط للبدء</small></a>"));
  assert.ok(html.includes('class="logo neural-logo" aria-hidden="true"'));
  assert.ok(html.includes('aria-label="شبكة خلايا عصبية متصلة"'));
  assert.ok(html.includes("if(d.name){me=d;$(\"splash\").hidden=true;"));
  assert.ok(html.includes('if(!Array.isArray(h))h=[]'));
  assert.ok(html.includes('#splash[hidden]{display:none!important}'));
});

test("public GitHub sign-in CTAs use native links and preserve the existing OAuth path", async () => {
  const html = await (await publicSitePage()).text();
  const ctas = [...html.matchAll(/<a\b[^>]*href="\/login\/github"[^>]*>/g)];
  assert.equal(ctas.length, 3, "header, hero and final CTA must all point to the existing OAuth route");
  assert.ok(ctas.every(([tag]) => !tag.includes("onclick=")), "native anchors must retain keyboard and no-script navigation");
});

test("public site uses progressive particle rendering and safe motion fallbacks", async () => {
  const html = await (await publicSitePage()).text();
  assert.ok(html.includes('id="cosmos"'));
  assert.ok(html.includes("navigator.deviceMemory"));
  assert.ok(html.includes("prefers-reduced-motion:reduce"));
  assert.ok(html.includes("no-webgl"));
  assert.ok(html.includes("Canvas 2D") === false, "implementation details should stay out of public copy");
  assert.ok(html.includes("requestAnimationFrame"));
});

test("shared design system still serves the cosmic-compatible theme and accessibility fallbacks", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/design-system.css"), {}, {});
  assert.equal(response.status, 200);
  const css = await response.text();
  assert.ok(css.includes("--zm-accent"));
  assert.ok(css.includes("prefers-reduced-motion"));
});

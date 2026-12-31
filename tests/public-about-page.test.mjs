import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

test("public Arabic about page is indexable and describes verified product capabilities", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/about"), {}, {});
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  const html = await response.text();
  for (const text of [
    '<html lang="ar" dir="rtl">',
    '<title>عن زميلي',
    'name="description"',
    'rel="canonical" href="https://zmili.irahal.online/about"',
    'application/ld+json',
    'المشروعات وGitHub',
    'ذاكرة مرتبطة بحسابك',
    'موافقة قبل الإجراء',
    'إعداد الإنتاج الحالي يسمح',
  ]) assert.ok(html.includes(text), text);
  assert.ok(!html.includes('noindex'));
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


test("workspace splash sends unauthenticated visitors to GitHub and auto-dismisses for signed-in users", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/"), {}, {});
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<a id="splash" href="\/login\/github"[^>]*aria-label="ابدأ استخدام زميلي"[^>]*>/);
  assert.ok(html.includes("اضغط للبدء</small></a>"));
  const splashStart = html.indexOf('<a id="splash"');
  const splashEnd = html.indexOf(">", splashStart);
  const splashTag = splashStart >= 0 && splashEnd > splashStart ? html.slice(splashStart, splashEnd + 1) : "";
  assert.ok(splashTag, "splash must remain a real anchor");
  assert.ok(splashTag.includes('href="/login/github"'));
  assert.ok(!splashTag.includes("onclick="), "splash must use native anchor navigation");
  assert.ok(!splashTag.includes('role="button"'), "navigation must retain link semantics");
  assert.ok(html.includes('class="logo neural-logo" aria-hidden="true"'));
  assert.ok(html.includes('aria-label="شبكة خلايا عصبية متصلة"'));
  assert.ok(html.includes("@media(prefers-reduced-motion:reduce){#splash .neural-logo,.neural-logo *,#splash small{animation:none!important}}"));
  const logoStart = html.indexOf('<span class="logo neural-logo"');
  const logoEnd = html.indexOf("</svg></span>", logoStart);
  const logoMarkup = logoStart >= 0 && logoEnd > logoStart ? html.slice(logoStart, logoEnd) : "";
  assert.equal((logoMarkup.match(/<circle/g) || []).length, 13, "logo must retain 11 neural nodes and 2 signal particles");
  assert.ok(!html.includes('$("splash").onclick='));
  assert.ok(html.includes('if(d.name){me=d;$("splash").hidden=true;'));
  assert.ok(html.indexOf("<script>fetch('/me'") < html.indexOf("<script>\\nconst $=function"), "session bootstrap must run before the workspace script");
  assert.ok(html.includes("if(!Array.isArray(h))h=[]"), "legacy localStorage history must not break startup");
  assert.ok(html.includes("#splash[hidden]{display:none!important}"), "hidden splash must override the author display:flex rule");
});

test("all public GitHub sign-in CTAs explicitly navigate on click and retain href fallback", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/about"), {}, {});
  assert.equal(response.status, 200);
  const html = await response.text();
  const ctas = [...html.matchAll(/<a class="btn" href="\/login\/github" onclick="window\.location\.assign\('\/login\/github'\);return false">/g)];
  assert.equal(ctas.length, 3, "header, hero, and footer sign-in CTAs must all have the explicit click handler");
  assert.equal((html.match(/href="\/login\/github"/g) || []).length, 3);
});

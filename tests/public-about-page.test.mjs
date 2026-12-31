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

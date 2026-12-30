import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../worker.js', import.meta.url), 'utf8');

test('homepage exposes Arabic SEO metadata and canonical URL', () => {
  assert.ok(source.includes('<meta name=\\\"description\\\"'));
  assert.ok(source.includes('زميلي مساحة عمل عربية تجمع مساعد الذكاء الاصطناعي'));
  assert.ok(source.includes('href=\\\"https://zmili.irahal.online/\\\"'));
  assert.ok(source.includes('زميلي | مساحة عمل عربية للذكاء الاصطناعي وإدارة المهام'));
});

test('public robots and sitemap routes are defined without indexing private areas', () => {
  assert.ok(source.includes('if(path===\\\"/robots.txt\\\")'));
  assert.ok(source.includes('if(path===\\\"/sitemap.xml\\\")'));
  for (const route of ['/repo/', '/memory/', '/approvals/', '/admin/', '/agent/']) {
    assert.ok(source.includes('Disallow: ' + route));
  }
});

test('unpublished APK does not generate a broken request and attachment control name matches', () => {
  assert.equal(source.includes('/zameely.apk'), false);
  assert.ok(source.includes('aria-label=\\\"＋ إرفاق\\\">＋ إرفاق'));
});

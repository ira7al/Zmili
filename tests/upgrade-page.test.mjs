import test from "node:test";
import assert from "node:assert/strict";
import { upgradePage } from "../upgrade.js";

test("development launchpad renders a protected, no-store project page", async () => {
  const response = upgradePage();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  const html = await response.text();
  assert.match(html, /إطلاق وتطوير زميلي/);
  assert.match(html, /\/integrations\/api/);
  assert.match(html, /data-task="foundation"/);
  assert.match(html, /لن يتم إرسال الطلب تلقائيًا/);
  assert.match(html, /D1 لا يدعم PostgreSQL Native RLS/);
  assert.match(html, /id="ai-policy"/);
  assert.match(html, /سياسة السماح باستخدام المزودين الخارجيين مفعّلان/);
  assert.doesNotMatch(html, /البيانات الخارجية تظل ممنوعة افتراضيًا/);
});

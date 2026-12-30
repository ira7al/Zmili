import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

test("robots route allows public homepage and excludes authenticated app areas", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/robots.txt"), {}, {});
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/plain/);
  const body = await response.text();
  assert.ok(body.includes("Allow: /"));
  assert.ok(body.includes("Disallow: /memory"));
  assert.ok(body.includes("Disallow: /approvals"));
  assert.ok(body.includes("Sitemap: https://zmili.irahal.online/sitemap.xml"));
});

test("sitemap exposes only the canonical public homepage", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/sitemap.xml"), {}, {});
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /application\/xml/);
  const body = await response.text();
  assert.ok(body.includes("<loc>https://zmili.irahal.online/</loc>"));
  for (const privatePath of ["/memory", "/approvals", "/admin", "/integrations"]) {
    assert.ok(!body.includes(privatePath));
  }
});

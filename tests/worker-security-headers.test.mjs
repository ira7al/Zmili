import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

const expected = {
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), geolocation=(), microphone=(self)",
  "cross-origin-resource-policy": "same-origin",
  "cross-origin-opener-policy": "same-origin-allow-popups",
  "origin-agent-cluster": "?1",
  "x-permitted-cross-domain-policies": "none",
};

test("security headers are present on public routes", async () => {
  const response = await worker.fetch(new Request("https://zmili.irahal.online/robots.txt"), {}, {});
  assert.equal(response.status, 200);
  for (const [name, value] of Object.entries(expected)) {
    assert.equal(response.headers.get(name), value, name);
  }
});

test("security headers preserve OAuth redirect and state cookie", async () => {
  const response = await worker.fetch(
    new Request("https://zmili.irahal.online/login/github"),
    { GITHUB_CLIENT_ID: "synthetic-test-client", GITHUB_CLIENT_SECRET: "synthetic-test-secret" },
    {},
  );
  assert.equal(response.status, 302);
  assert.match(response.headers.get("location") || "", /^https:\/\/github\.com\/login\/oauth\/authorize/);
  assert.ok((response.headers.get("set-cookie") || "").includes("zo="));
  for (const [name, value] of Object.entries(expected)) {
    assert.equal(response.headers.get(name), value, name);
  }
});

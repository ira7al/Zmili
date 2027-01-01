import test from "node:test";
import assert from "node:assert/strict";
import { parseAllowedAuditBaseUrl } from "../release-audit-policy.js";

test("accepts only the exact HTTPS production and staging origins", () => {
  assert.equal(parseAllowedAuditBaseUrl("https://zmili.irahal.online"), "https://zmili.irahal.online");
  assert.equal(parseAllowedAuditBaseUrl("https://zmili.irahal.online:443/"), "https://zmili.irahal.online");
  assert.equal(parseAllowedAuditBaseUrl("https://smart-agent-staging.ira9al.workers.dev/"), "https://smart-agent-staging.ira9al.workers.dev");
});

test("rejects HTTP, unknown hosts, suffix tricks, and lookalike subdomains", () => {
  for (const value of [
    "http://zmili.irahal.online",
    "https://zmili.irahal.online.attacker.example",
    "https://attacker-zmili.irahal.online",
    "https://evil.zmili.irahal.online",
    "https://zmili.irahal.online.evil",
    "https://example.com",
  ]) assert.equal(parseAllowedAuditBaseUrl(value), null, value);
});

test("rejects credentials, nonstandard ports, paths, queries, and fragments", () => {
  for (const value of [
    "https://user:pass@zmili.irahal.online",
    "https://zmili.irahal.online:8443",
    "https://zmili.irahal.online/private",
    "https://zmili.irahal.online/?token=secret",
    "https://zmili.irahal.online/#fragment",
  ]) assert.equal(parseAllowedAuditBaseUrl(value), null, value);
});

test("rejects missing and malformed values without throwing", () => {
  for (const value of [undefined, null, "", "not a URL", "https://"]) {
    assert.equal(parseAllowedAuditBaseUrl(value), null);
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { commandCenterPage } from "../command-center.js";

test("Command Center serves a private, non-cacheable Arabic dashboard", async () => {
  const response = commandCenterPage();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  const html = await response.text();
  for (const feature of ["Visual Workflow Builder", "Smart Memory Graph", "Multi-Agent Team", "Autonomous Development Studio", "Trust & Security Center", "سجل المراجعة", "/agent/runs", "/agent/approvals", "/agent/tools", "/memory/api", "/agent/audit", "/mission-control"]) {
    assert.ok(html.includes(feature), "missing Command Center feature: " + feature);
  }
  assert.match(html, /localStorage/);
  assert.match(html, /Array\.isArray\(x\.grants\)/, "tool grant rendering must read the actual grants array");
  assert.match(html, /g\.active===true/, "only active scopes should show revoke controls");
  assert.match(html, /لم يتم تشغيلها/);
});

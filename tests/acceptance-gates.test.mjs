import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const workflow = readFileSync(".github/workflows/worker-validation.yml", "utf8");
const ownerLedger = readFileSync("docs/acceptance/real-world-acceptance-2026-12-31.md", "utf8");

const gates = [
  ["GitHub OAuth/session lifecycle", "tests/auth-session-lifecycle.test.mjs"],
  ["GitHub App repository operations", "tests/github-app-repository-e2e.test.mjs"],
  ["memory tenant isolation", "tests/memory-route-isolation.test.mjs"],
  ["agent approval tenant isolation", "tests/agent-approvals-route-e2e.test.mjs"],
  ["Telegram webhook security and replay protection", "tests/telegram-webhook-security.test.mjs"],
  ["PWA offline/cache isolation", "tests/pwa-offline.test.mjs"],
  ["native mobile PKCE/session lifecycle", "mobile-auth.test.mjs"],
];

for (const [name, path] of gates) {
  test(`acceptance gate is backed by a tracked test or protected workflow: ${name}`, () => {
    assert.equal(existsSync(path), true, `missing acceptance evidence source: ${path}`);
    assert.match(workflow, new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/^tests\\//, "tests/").replace(/^mobile-auth/, "mobile-auth")));
  });
}

test("acceptance ledger explicitly distinguishes synthetic CI from owner-run production evidence", () => {
  assert.match(ownerLedger, /Synthetic CI tests and direct GitHub connector actions must not be counted as owner-run production acceptance/i);
  assert.match(ownerLedger, /still requires real production\/device evidence/i);
});

test("owner-only acceptance remains open until real account and device evidence is supplied", () => {
  for (const phrase of [
    "On Android Chrome:",
    "With two independently authenticated GitHub accounts:",
    "Configure Telegram webhook",
    "Install the PWA on Android Chrome",
    "Build and inspect a production APK",
  ]) {
    assert.ok(ownerLedger.includes(phrase), `missing owner-run acceptance item: ${phrase}`);
  }
  assert.match(ownerLedger, /Current verified score: 65\.0% \(26\/40\)/);
});

test("production APK candidate remains a protected, non-publishing workflow", () => {
  const path = ".github/workflows/apk-production-candidate.yml";
  assert.equal(existsSync(path), true);
  const source = readFileSync(path, "utf8");
  assert.match(source, /workflow_dispatch:/);
  assert.match(source, /environment:\s*production/);
});

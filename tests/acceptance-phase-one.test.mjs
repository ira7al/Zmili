import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const matrix = readFileSync("docs/acceptance/PHASE-1-BASELINE.md", "utf8");
const validation = readFileSync(".github/workflows/worker-validation.yml", "utf8");

test("phase 1 defines all required evidence classes", () => {
  for (const label of ["Automated / synthetic", "Live / anonymous", "Owner-run / real account or device"]) {
    assert.ok(matrix.includes(label), `missing evidence class: ${label}`);
  }
  assert.match(matrix, /Never convert class 1 or 2 evidence into class 3 acceptance/);
});

test("phase 1 maps every critical acceptance surface to automated and owner evidence", () => {
  for (const surface of [
    "Authentication/session", "Repository operations", "Memory isolation",
    "Approvals", "Telegram", "PWA/mobile", "Release artifact",
  ]) {
    assert.ok(matrix.includes(surface), `missing acceptance surface: ${surface}`);
  }
  assert.match(matrix, /Two independent accounts|Two independent accounts/i);
  assert.match(matrix, /real private message receives a reply/i);
  assert.match(matrix, /original production key/i);
});

test("phase 1 explicitly prohibits merge, deployment, privacy and secret changes", () => {
  assert.match(matrix, /No merge, deployment, environment change, privacy-policy change, secret read, or secret write/i);
  assert.match(matrix, /separate explicit owner approval/i);
});

test("phase 1 baseline test is part of Worker Validation", () => {
  assert.ok(validation.includes("tests/acceptance-phase-one.test.mjs"));
});

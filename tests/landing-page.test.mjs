import test from "node:test";
import assert from "node:assert/strict";
import { landingPage } from "../landing-page.js";

test("root guest landing uses the official brand and keeps its guest entry point", async () => {
  const response = landingPage();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  const html = await response.text();
  assert.ok(html.includes('<body class="cosmic-landing">'));
  assert.ok(html.includes('name="theme-color" content="#171043"'));
  assert.ok(html.includes('href="/app"'));
  for (const color of ["#171043", "#ff7a8a", "#6ff2c8", "#a99bff"]) {
    assert.ok(html.includes(color), `missing official palette token ${color}`);
  }
});

test("root particle scene uses pinned Three.js and morphs through all four approved forms", async () => {
  const html = await (await landingPage()).text();
  assert.ok(html.includes('three@0.180.0/build/three.module.js'));
  assert.ok(!html.includes("three.js/r128"));
  assert.ok(html.includes("new THREE.WebGLRenderer"));
  assert.ok(html.includes("chat bubble -> open book -> linked rings -> sphere"));
  assert.equal((html.match(/make\(i=>/g) || []).length, 4);
  assert.ok(html.includes("scrollY/Math.max(1,innerHeight)"));
});

test("root particle scene is low-memory, has a 2D fallback and respects reduced motion", async () => {
  const html = await (await landingPage()).text();
  assert.ok(html.includes("function drawFallback()"));
  assert.ok(html.includes("navigator.deviceMemory"));
  assert.ok(html.includes("powerPreference:\"low-power\""));
  assert.ok(html.includes("prefers-reduced-motion: reduce"));
  assert.ok(html.includes("if(still)addEventListener(\"scroll\""));
  assert.ok(html.includes("document.hidden"));
  assert.ok(html.includes("renderer.dispose()"));
});


test("root landing does not promise anonymous guest access while workspace requires sign-in", async () => {
  const html = await (await landingPage()).text();
  assert.ok(html.includes('<a href="/app">افتح مساحة العمل</a>'));
  assert.ok(html.includes("سجّل دخولك بأمان"));
  assert.ok(!html.includes("ابدأ كضيف"));
  assert.ok(!html.includes("جرّبه من غير حساب"));
  assert.ok(!html.includes("ادخل كضيف"));
});
